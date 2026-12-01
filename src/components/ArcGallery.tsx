"use client";

import { isMotionPaused } from "@/lib/motion";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";

/**
 * The work gallery as an endless fanned wheel of images. It never stops
 * turning: drag it, swipe it, click a card or use the arrow keys and it
 * answers, then carries on. Each card follows the wheel on its own spring,
 * softer the further it sits from the centre, so every movement ripples
 * outwards like a plucked string.
 *
 * Adapted from a full-screen "chained spring arc carousel" reference. What had
 * to change:
 *
 * 1. The reference stopped at its first and last card. Here the wheel is a
 *    ring: the images are laid round it twice, so the join is always far off
 *    screen. One spring per card replaces the reference's chain, which could
 *    not be closed into a loop.
 * 2. It turned from any scroll on the whole window, so reading the page also
 *    spun it. Input is now scoped to the gallery.
 * 3. The physics runs on a fixed 60Hz step, so a 120Hz screen does not play it
 *    at double speed, and the loop only runs while the gallery is on screen.
 *
 * Styles are .vg-arc-* in styles.css. Card size is set there; RADIUS_RATIO and
 * the --vg-arc-gap angle must agree with it.
 */

export interface ArcImage {
    src: string;
    alt: string;
    /** The artwork's own size, so each card takes its shape and crops nothing. */
    width: number;
    height: number;
}

// Wheel radius as a multiple of card height. Mirrored in styles.css.
const RADIUS_RATIO = 3.8;
const GAP = 14.5;
// Cards per 60Hz step while turning on its own: one card about every 3.5s.
const DRIFT = 1 / 210;
// How quickly a flick eases back to that pace.
const EASE_TO_DRIFT = 0.035;
// How quickly a clicked card travels to the centre.
const SEEK = 0.1;
const STIFFNESS = 0.28;
const DAMPING = 0.48;
// The soft fan-out on first sight.
const FAN_STIFFNESS = 0.01;
const FAN_DAMPING = 0.88;
// Cards turned further than this, in degrees, are well below the strip.
const HIDDEN_BEYOND = 84;
const STEP = 1000 / 60;
// A press that travels further than this is a drag, not a click.
const TAP_SLOP = 8;

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
// Shortest signed distance round a ring of `count` places.
const wrap = (v: number, count: number) => ((((v + count / 2) % count) + count) % count) - count / 2;

export function ArcGallery({ images }: { images: ArcImage[] }) {
    // Twice round, so there are always cards beyond both edges of the screen.
    const ring = [...images, ...images];
    const [playing, setPlaying] = useState(true);
    const playingRef = useRef(true);
    const stageRef = useRef<HTMLDivElement>(null);
    const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
    // Set by the effect, so the keys can drive the wheel.
    const stepRef = useRef<(by: number) => void>(() => {});
    const wakeRef = useRef<() => void>(() => {});

    useEffect(() => {
        playingRef.current = playing;
        wakeRef.current();
    }, [playing]);

    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return;

        const count = images.length * 2;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        // The wheel's position, in cards, and each card's own lagging copy.
        let position = 0;
        let velocity = 0;
        let goal: number | null = null;
        const cards = Array.from({ length: count }, () => ({ at: 0, speed: 0 }));
        let spread = reduceMotion.matches ? 1 : 0;
        let spreadSpeed = 0;
        let fanning = false;
        let gap = GAP;
        let spacing = 300;
        let inView = false;
        let arrived = false;
        let frame = 0;
        let last = 0;
        let owed = 0;
        let fanTimer = 0;
        let drag: { id: number; x: number; from: number; lastX: number; lastTime: number; speed: number; moving: boolean } | null = null;
        let dragged = false;

        const measure = () => {
            gap = parseFloat(getComputedStyle(stage).getPropertyValue("--vg-arc-gap")) || GAP;
            const cardHeight = cardRefs.current[0]?.offsetHeight || 320;
            spacing = cardHeight * RADIUS_RATIO * Math.sin((gap * Math.PI) / 180);
        };

        const write = () => {
            cards.forEach((card, i) => {
                const el = cardRefs.current[i];
                if (!el) return;
                const offset = wrap(i - card.at, count);
                const turned = Math.abs(offset * gap);
                el.style.visibility = turned > HIDDEN_BEYOND ? "hidden" : "visible";
                el.style.transform = `rotate(${(offset * gap * spread).toFixed(3)}deg)`;
                el.style.zIndex = String(200 - Math.round(turned));
                // 1 at the centre, fading to 0 one card away: drives the light.
                el.style.setProperty("--vg-near", Math.max(0, 1 - Math.abs(offset)).toFixed(3));
            });
        };

        const advance = () => {
            const still = reduceMotion.matches;
            if (goal !== null) {
                position += (goal - position) * (still ? 1 : SEEK);
                if (Math.abs(goal - position) < 0.01) {
                    position = goal;
                    goal = null;
                    velocity = 0;
                }
            } else if (!drag?.moving) {
                const pace = still || !playingRef.current || fanning || isMotionPaused() ? 0 : DRIFT;
                velocity = still ? 0 : velocity + (pace - velocity) * EASE_TO_DRIFT;
                position += velocity;
            }
            cards.forEach((card, i) => {
                if (still) {
                    card.at = position;
                    card.speed = 0;
                    return;
                }
                const away = Math.min(Math.abs(wrap(i - position, count)), 5);
                const stiffness = STIFFNESS / (1 + 0.3 * away);
                card.speed = (card.speed + (position - card.at) * stiffness) * DAMPING;
                // Never so far behind that cards could cross one another.
                card.at = clamp(card.at + card.speed, position - 0.9, position + 0.9);
            });
            if (fanning) {
                spreadSpeed = (spreadSpeed + (1 - spread) * FAN_STIFFNESS) * FAN_DAMPING;
                spread += spreadSpeed;
                if (Math.abs(1 - spread) < 0.002 && Math.abs(spreadSpeed) < 0.002) {
                    spread = 1;
                    fanning = false;
                }
            }
        };

        const tick = (time: number) => {
            owed += Math.min(time - last, 100);
            last = time;
            while (owed >= STEP) {
                advance();
                owed -= STEP;
            }
            write();
            // With reduced motion there is nothing to animate once it has
            // arrived where it was sent.
            const resting = reduceMotion.matches && goal === null && !drag;
            frame = resting ? 0 : requestAnimationFrame(tick);
        };
        const sync = () => {
            const shouldRun = inView && !document.hidden;
            if (shouldRun && !frame) {
                last = performance.now();
                owed = STEP;
                frame = requestAnimationFrame(tick);
            } else if (!shouldRun && frame) {
                cancelAnimationFrame(frame);
                frame = 0;
            }
        };
        wakeRef.current = sync;

        stepRef.current = (by: number) => {
            goal = Math.round(goal ?? position) + by;
            sync();
        };

        // First sight: the stack rises, then fans out.
        const arrive = () => {
            if (arrived) return;
            arrived = true;
            stage.classList.add("is-in");
            if (reduceMotion.matches) return;
            fanTimer = window.setTimeout(() => {
                fanning = true;
            }, 400);
        };

        const down = (e: PointerEvent) => {
            dragged = false;
            if (e.button > 0) return;
            drag = { id: e.pointerId, x: e.clientX, from: position, lastX: e.clientX, lastTime: e.timeStamp, speed: 0, moving: false };
        };
        const move = (e: PointerEvent) => {
            if (!drag || e.pointerId !== drag.id) return;
            const dx = e.clientX - drag.x;
            if (!drag.moving) {
                if (Math.abs(dx) < TAP_SLOP) return;
                drag.moving = true;
                dragged = true;
                goal = null;
                // Captured only once it is clearly a drag, so a plain click
                // still reaches the card.
                stage.setPointerCapture(e.pointerId);
                stage.classList.add("is-dragging");
            }
            position = drag.from - dx / spacing;
            const elapsed = Math.max(e.timeStamp - drag.lastTime, 1);
            drag.speed = -((e.clientX - drag.lastX) / spacing) * (STEP / elapsed);
            drag.lastX = e.clientX;
            drag.lastTime = e.timeStamp;
            sync();
        };
        const release = (e: PointerEvent) => {
            if (!drag) return;
            // A flick carries on; a drag that paused before letting go does not.
            if (drag.moving) velocity = e.timeStamp - drag.lastTime > 80 ? 0 : clamp(drag.speed, -0.2, 0.2);
            drag = null;
            stage.classList.remove("is-dragging");
            sync();
        };
        const click = (e: MouseEvent) => {
            const card = (e.target as HTMLElement).closest<HTMLElement>("[data-arc]");
            if (!card || dragged) return;
            goal = position + wrap(Number(card.dataset.arc) - position, count);
            sync();
        };
        // Sideways swipes only: vertical scrolling belongs to the page.
        const wheel = (e: WheelEvent) => {
            if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
            e.preventDefault();
            e.stopPropagation();
            goal = null;
            velocity = 0;
            position += e.deltaX / spacing;
            sync();
        };

        measure();
        write();
        stage.classList.add("is-ready");
        const seen = new IntersectionObserver(
            ([entry]) => {
                inView = entry.isIntersecting;
                if (entry.intersectionRatio >= 0.3) arrive();
                sync();
            },
            { threshold: [0, 0.3] },
        );
        seen.observe(stage);
        const resize = new ResizeObserver(() => {
            measure();
            write();
        });
        resize.observe(stage);
        document.addEventListener("visibilitychange", sync);
        stage.addEventListener("pointerdown", down);
        stage.addEventListener("pointermove", move);
        stage.addEventListener("pointerup", release);
        stage.addEventListener("pointercancel", release);
        stage.addEventListener("click", click);
        stage.addEventListener("wheel", wheel, { passive: false });

        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(fanTimer);
            seen.disconnect();
            resize.disconnect();
            document.removeEventListener("visibilitychange", sync);
            stage.removeEventListener("pointerdown", down);
            stage.removeEventListener("pointermove", move);
            stage.removeEventListener("pointerup", release);
            stage.removeEventListener("pointercancel", release);
            stage.removeEventListener("click", click);
            stage.removeEventListener("wheel", wheel);
            stage.classList.remove("is-ready", "is-in", "is-dragging");
            stepRef.current = () => {};
            wakeRef.current = () => {};
        };
    }, [images]);

    const keys = (e: KeyboardEvent) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        stepRef.current(e.key === "ArrowRight" ? 1 : -1);
    };

    return (
        <div className="vg-arc" role="group" aria-roledescription="carousel" aria-label="Selected design work" onKeyDown={keys}>
            {/* Not seen until a keyboard reaches it: moving content needs a
                way to stop it, without adding a control to the design. */}
            <button type="button" className="vg-arc-pause vg-glass visually-hidden-focusable" onClick={() => setPlaying((v) => !v)}>
                {playing ? "Pause the gallery" : "Play the gallery"}
            </button>

            <div ref={stageRef} className="vg-arc-stage" role="group" tabIndex={0} aria-label="Gallery. Use the left and right arrow keys to move through it.">
                <div className="vg-arc-disc" aria-hidden="true" />
                <div className="vg-arc-pivot">
                    {ring.map((img, i) => {
                        const copy = i >= images.length;
                        const offset = wrap(i, ring.length);
                        return (
                            <div
                                key={`${img.src}-${i}`}
                                ref={(el) => {
                                    cardRefs.current[i] = el;
                                }}
                                data-arc={i}
                                className="vg-arc-card"
                                aria-hidden={copy || undefined}
                                style={
                                    {
                                        "--vg-ratio": img.width / img.height,
                                        "--vg-near": offset === 0 ? 1 : 0,
                                        transform: `rotate(${offset * GAP}deg)`,
                                        visibility: Math.abs(offset * GAP) > HIDDEN_BEYOND ? "hidden" : "visible",
                                    } as CSSProperties
                                }
                            >
                                <span className="vg-arc-face">
                                    <Image src={img.src} alt={copy ? "" : img.alt} fill sizes="(max-width: 599px) 60vw, 320px" loading="eager" draggable={false} />
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
