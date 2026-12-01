"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import Image from "next/image";

/**
 * The flipbook editions as a shelf of 3D books. The chosen book turns to face
 * the reader; opening it swings the front cover aside to show the back cover,
 * and a link underneath leads to the live page-turning version.
 *
 * Adapted from a full-screen "3D book carousel" reference. What had to change
 * to live inside a case study page:
 *
 * 1. Input is scoped to the shelf. The reference listened for wheel, mouse and
 *    touch on the whole window, which here would hijack page scrolling. Drag
 *    is horizontal only, and only a sideways wheel or trackpad swipe moves it.
 * 2. The camera never pushes a book off the shelf. With four books they can
 *    all stay in view, so the whole scene scales to the panel instead of
 *    letting spines get cut off at its edges.
 * 3. Everything is reachable without the 3D: the year chips, the open button,
 *    arrow keys and Escape, and all four captions and links are in the HTML.
 *
 * Styles are .vg-shelf-* in styles.css. Positions are written straight to the
 * DOM from one animation frame loop that stops once the books settle.
 */

export interface ShelfBook {
    cover: string;
    back: string;
    coverAlt: string;
    backAlt: string;
    caption: string;
    /** An optional line of context shown under the caption. */
    note?: string;
    href: string;
    /** Short name printed down the spine and on the chip. */
    spineTitle: string;
    year: string;
    spine: string;
    ink: string;
    /** Spine width and book height in px at full scale. */
    thickness: number;
    height: number;
}

// The covers' own proportion, so no artwork is cropped.
const COVER_RATIO = 760 / 1075;
// Space between books on a wide and on a narrow shelf, and the width under
// which the shelf counts as narrow.
const GAP_WIDE = 56;
const GAP_NARROW = 14;
const NARROW = 600;
// Breathing room kept at the shelf's two ends, at full scale.
const END_ROOM = 48;
// How far the front cover swings open, in degrees. Less on a narrow shelf, so
// the opened book can be larger without the cover leaving the panel.
const SWING_WIDE = 140;
const SWING_NARROW = 106;
// A press that travels further than this is a drag, not a tap.
const TAP_SLOP = 8;

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function BookShelf3D({ books, initialIndex }: { books: ShelfBook[]; initialIndex?: number }) {
    const first = clamp(initialIndex ?? books.length - 1, 0, books.length - 1);
    const [active, setActive] = useState(first);
    const [reading, setReading] = useState(false);
    const stageRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const bookRefs = useRef<Array<HTMLDivElement | null>>([]);
    const wakeRef = useRef<() => void>(() => {});
    // The frame loop's own state. React state above only drives the controls.
    const shelf = useRef({ target: first, current: first, open: -1, hover: -1, dragged: false });

    // Every control goes through here, so the loop and the controls agree.
    const go = (index: number, open: boolean) => {
        const next = clamp(index, 0, books.length - 1);
        shelf.current.target = next;
        shelf.current.open = open ? next : -1;
        setActive(next);
        setReading(open);
        wakeRef.current();
    };

    useEffect(() => {
        const stage = stageRef.current;
        const track = trackRef.current;
        if (!stage || !track) return;

        const s = shelf.current;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const parts = books.map((_, i) => {
            const el = bookRefs.current[i]!;
            return {
                el,
                book: el.querySelector<HTMLElement>(".vg-shelf-book")!,
                hinge: el.querySelector<HTMLElement>(".vg-shelf-hinge")!,
                spine: el.querySelector<HTMLElement>(".vg-shelf-spine")!,
            };
        });
        const widths = books.map((b) => Math.round(b.height * COVER_RATIO));
        const opened = books.map(() => 0);
        const lifted = books.map(() => 0);
        const tallest = Math.max(...books.map((b) => b.height));
        const widest = Math.max(...widths);
        const spines = books.reduce((sum, b) => sum + b.thickness, 0);
        const thinnest = Math.min(...books.map((b) => b.thickness));

        let stageWidth = 0;
        let gap = GAP_WIDE;
        let swing = SWING_WIDE;
        let shelfScale = 1;
        let readScale = 1;
        let frame = 0;
        let last = 0;

        const measure = () => {
            stageWidth = stage.clientWidth;
            const narrow = stageWidth < NARROW;
            gap = narrow ? GAP_NARROW : GAP_WIDE;
            swing = narrow ? SWING_NARROW : SWING_WIDE;
            stage.classList.toggle("is-narrow", narrow);
            // Widest the shelf ever is: one book facing out, the rest spine on.
            const needed = widest + spines - thinnest + gap * (books.length - 1) + END_ROOM;
            // Opened: the page plus however much of the swung cover shows.
            const spread = widest * (1 + Math.abs(Math.cos((swing * Math.PI) / 180)));
            shelfScale = Math.min(1, stageWidth / needed);
            // Room to spare for perspective, which draws the near edge of the
            // swung cover larger than its true size.
            // The opened book may grow a little past the shelf's scale on a
            // phone, but not so far that the closed shelf sits under a gap.
            readScale = Math.min(1, stageWidth / (spread * 1.24), shelfScale * 1.12);
            stage.style.height = `${Math.round(tallest * Math.max(shelfScale, readScale) * 1.14 + 44)}px`;
        };

        const paint = (dt: number) => {
            const still = reduceMotion.matches;
            // Frame-rate independent easing towards each target.
            const follow = (rate: number) => (still ? 1 : 1 - Math.pow(1 - rate, dt * 60));
            let moving = false;
            const approach = (value: number, target: number, rate: number) => {
                const next = value + (target - value) * follow(rate);
                if (Math.abs(target - next) < 0.001) return target;
                moving = true;
                return next;
            };

            s.current = approach(s.current, s.target, 0.1);
            let reading = 0;
            for (let i = 0; i < books.length; i++) {
                opened[i] = approach(opened[i], s.open === i ? 1 : 0, 0.085);
                lifted[i] = approach(lifted[i], s.hover === i && s.open === -1 ? 1 : 0, 0.18);
                reading = Math.max(reading, smoothstep(opened[i]));
            }

            // How far each book has turned to face out, and where its slot is.
            const facing = books.map((_, i) => smoothstep(Math.max(0, 1 - Math.abs(i - s.current))));
            const slots: number[] = [];
            const spans: number[] = [];
            let total = 0;
            for (let i = 0; i < books.length; i++) {
                slots[i] = total;
                spans[i] = mix(books[i].thickness, widths[i], facing[i]);
                total += spans[i] + (i < books.length - 1 ? gap : 0);
            }

            const scale = mix(shelfScale, readScale, reading);
            track.style.transform = `scale3d(${scale}, ${scale}, ${scale})`;

            // Follow the chosen book, but never so far that another one leaves
            // the shelf.
            const lower = Math.floor(s.current);
            const upper = Math.min(lower + 1, books.length - 1);
            const centreOf = (i: number) => slots[i] + spans[i] / 2;
            const wanted = mix(centreOf(lower), centreOf(upper), s.current - lower);
            const half = Math.max(stageWidth / shelfScale - END_ROOM, 0) / 2;
            const camera = clamp(wanted, Math.min(total - half, half), Math.max(total - half, half));

            parts.forEach(({ el, book, hinge, spine }, i) => {
                const out = facing[i];
                const thickness = books[i].thickness;
                const rise = smoothstep(Math.min(1, opened[i] / 0.6));
                const open = smoothstep(clamp((opened[i] - 0.35) / 0.65, 0, 1));
                // The others step back while one is being read.
                const aside = reading * (1 - rise);
                const openAt = -(widths[i] * (1 + Math.cos((swing * Math.PI) / 180))) / 2;

                const x = mix(slots[i] - camera + (1 - out) * (thickness / 2), openAt, open);
                const y = rise * -22 + lifted[i] * (1 - out) * -14;
                const z = out * 50 + rise * 110 - aside * 260;

                el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) scale(${1 + out * 0.03})`;
                book.style.transform = `rotateY(${(1 - out) * 90}deg)`;
                hinge.style.transform = `translateZ(${thickness / 2}px) rotateY(${open * -swing}deg)`;
                spine.style.filter = `brightness(${0.84 + 0.16 * Math.max(out, lifted[i])})`;
                el.style.setProperty("--vg-shelf-dim", (aside * 0.68).toFixed(3));
            });

            return moving;
        };

        const tick = (time: number) => {
            const dt = Math.min((time - last) / 1000, 1 / 30);
            last = time;
            frame = paint(dt) ? requestAnimationFrame(tick) : 0;
        };
        const wake = () => {
            if (frame) return;
            last = performance.now();
            frame = requestAnimationFrame(tick);
        };
        wakeRef.current = wake;

        // Drag sideways to leaf along the shelf. touch-action: pan-y in the CSS
        // leaves vertical swipes to the page.
        let drag: { id: number; x: number; from: number; moving: boolean } | null = null;
        const settle = () => {
            const next = clamp(Math.round(s.target), 0, books.length - 1);
            s.target = next;
            setActive(next);
            wake();
        };
        const down = (e: PointerEvent) => {
            s.dragged = false;
            if (e.button > 0 || s.open !== -1) return;
            drag = { id: e.pointerId, x: e.clientX, from: s.target, moving: false };
        };
        const move = (e: PointerEvent) => {
            if (!drag || e.pointerId !== drag.id) return;
            const dx = e.clientX - drag.x;
            if (!drag.moving) {
                if (Math.abs(dx) < TAP_SLOP) return;
                drag.moving = true;
                s.dragged = true;
                s.hover = -1;
                // Captured only once it is clearly a drag: capturing on press
                // would swallow the click on the book itself.
                stage.setPointerCapture(e.pointerId);
                stage.classList.add("is-dragging");
            }
            s.target = clamp(drag.from - dx / (60 + 60 * shelfScale), 0, books.length - 1);
            setActive(Math.round(s.target));
            wake();
        };
        const release = () => {
            if (drag?.moving) settle();
            drag = null;
            stage.classList.remove("is-dragging");
        };

        // Sideways wheel and trackpad swipes only: vertical scrolling belongs
        // to the page.
        let wheelRest = 0;
        const wheel = (e: WheelEvent) => {
            if (s.open !== -1 || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
            e.preventDefault();
            e.stopPropagation();
            s.target = clamp(s.target + e.deltaX / 220, 0, books.length - 1);
            setActive(Math.round(s.target));
            wake();
            window.clearTimeout(wheelRest);
            wheelRest = window.setTimeout(settle, 140);
        };

        measure();
        paint(1);
        stage.classList.add("is-ready");
        const resize = new ResizeObserver(() => {
            if (stage.clientWidth === stageWidth) return;
            measure();
            paint(0);
            wake();
        });
        resize.observe(stage);
        stage.addEventListener("pointerdown", down);
        stage.addEventListener("pointermove", move);
        stage.addEventListener("pointerup", release);
        stage.addEventListener("pointercancel", release);
        stage.addEventListener("wheel", wheel, { passive: false });
        reduceMotion.addEventListener("change", wake);

        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(wheelRest);
            resize.disconnect();
            stage.removeEventListener("pointerdown", down);
            stage.removeEventListener("pointermove", move);
            stage.removeEventListener("pointerup", release);
            stage.removeEventListener("pointercancel", release);
            stage.removeEventListener("wheel", wheel);
            reduceMotion.removeEventListener("change", wake);
            stage.classList.remove("is-ready", "is-dragging", "is-narrow");
            wakeRef.current = () => {};
        };
    }, [books]);

    const hover = (index: number) => {
        shelf.current.hover = index;
        wakeRef.current();
    };

    const pick = (index: number) => (e: MouseEvent) => {
        e.stopPropagation();
        if (shelf.current.dragged) return;
        // The facing book opens and closes; any other one is brought forward.
        if (index === active) go(index, !reading);
        else go(index, false);
    };

    const keys = (e: KeyboardEvent) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            go(active + (e.key === "ArrowRight" ? 1 : -1), false);
        } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            go(active, !reading);
        } else if (e.key === "Escape" && reading) {
            go(active, false);
        }
    };

    return (
        <div className="vg-shelf" onKeyDown={(e) => e.key === "Escape" && reading && go(active, false)}>
            <div
                ref={stageRef}
                className="vg-shelf-stage"
                data-reading={reading}
                role="group"
                aria-roledescription="carousel"
                aria-label="Portfolio flipbooks. Use the arrow keys to choose a book and Enter to open it."
                tabIndex={0}
                onKeyDown={(e) => {
                    keys(e);
                    e.stopPropagation();
                }}
                // A click on the empty shelf puts an open book back.
                onClick={() => reading && go(active, false)}
            >
                <div ref={trackRef} className="vg-shelf-track">
                    {books.map((b, i) => {
                        const width = Math.round(b.height * COVER_RATIO);
                        const t = b.thickness;
                        return (
                            <div
                                key={b.href}
                                ref={(el) => {
                                    bookRefs.current[i] = el;
                                }}
                                className="vg-shelf-slot"
                                onClick={pick(i)}
                                onPointerEnter={(e) => e.pointerType === "mouse" && hover(i)}
                                onPointerLeave={() => hover(-1)}
                            >
                                <div className="vg-shelf-book" style={{ width, height: b.height }}>
                                    <div className="vg-shelf-hinge" style={{ transform: `translateZ(${t / 2}px)` }}>
                                        <div className="vg-shelf-face vg-shelf-front">
                                            <Image src={b.cover} alt={b.coverAlt} width={760} height={1075} sizes="260px" draggable={false} />
                                        </div>
                                        {/* Endpaper: repeats the caption below, so
                                            it is hidden from screen readers. */}
                                        <div className="vg-shelf-face vg-shelf-inside" style={{ borderTopColor: b.spine }} aria-hidden="true">
                                            <span className="vg-shelf-edition">{b.caption.split(" - ")[0]}</span>
                                            <span className="vg-shelf-edition-name">{b.caption.split(" - ").slice(1).join(" - ")}</span>
                                            <span className="vg-shelf-rule" />
                                        </div>
                                    </div>
                                    <div className="vg-shelf-face vg-shelf-page" style={{ transform: `translateZ(${t / 2 - 1}px)` }}>
                                        <Image src={b.back} alt={b.backAlt} width={760} height={1075} sizes="260px" draggable={false} />
                                    </div>
                                    <div className="vg-shelf-face vg-shelf-rear" style={{ background: b.spine, transform: `rotateY(180deg) translate3d(0, 0, ${t / 2}px)` }} />
                                    <div className="vg-shelf-face vg-shelf-spine" style={{ width: t, left: -t / 2, background: b.spine, color: b.ink }}>
                                        <span>{b.spineTitle}</span>
                                    </div>
                                    <div className="vg-shelf-face vg-shelf-edge vg-shelf-edge-side" style={{ width: t, left: width - t / 2 }} />
                                    <div className="vg-shelf-face vg-shelf-edge vg-shelf-edge-top" style={{ height: t, top: -t / 2 }} />
                                    <div className="vg-shelf-face vg-shelf-edge vg-shelf-edge-foot" style={{ height: t, bottom: -t / 2 }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="vg-shelf-chips" role="group" aria-label="Choose an edition">
                {books.map((b, i) => (
                    <button
                        key={b.href}
                        type="button"
                        className="vg-shelf-chip vg-glass"
                        aria-pressed={i === active}
                        onClick={() => go(i, false)}
                    >
                        <span className="vg-shelf-swatch" style={{ background: b.spine }} aria-hidden="true" />
                        {b.year}
                    </button>
                ))}
            </div>

            {/* All four stacked in one cell: the text is in the HTML for every
                edition and the block never changes height. */}
            <div className="vg-shelf-info" aria-live="polite">
                {books.map((b, i) => (
                    <div key={b.href} className={`vg-shelf-entry${i === active ? " is-active" : ""}`}>
                        <p className="vg-flip-caption">{b.caption}</p>
                        {b.note && <p className="vg-shelf-note">{b.note}</p>}
                        <a href={b.href} target="_blank" rel="noopener noreferrer" className="vg-flip-link vg-tactile">
                            Flip through it ↗
                        </a>
                    </div>
                ))}
            </div>

            <button type="button" className="vg-shelf-toggle vg-glass" onClick={() => go(active, !reading)}>
                {reading ? "Close the book" : "Open the book"}
            </button>
        </div>
    );
}
