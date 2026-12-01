"use client";

// "Design review": a five level arcade game about spotting usability problems.
// Interface cards fly at the player; the broken ones are caught with a
// magnifying lens, the sound ones are left alone.
//
// This file is the menus and the score. The game itself is drawn on a canvas by
// design-review-engine.ts, with its artwork in design-review-art.ts and its
// sounds in design-review-sound.ts. Styles are the .vg-dr* block at the end of
// styles.css.

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BackLink } from "@/components/BackLink";
import { frictionBugs } from "@/data/frictionBugs";
import { suppressPassiveHashSync } from "@/lib/smoothScroll";
import { POWERS, paintCard, paintOrb, type PowerKind } from "./design-review-art";
import { ROUND_SECONDS, createGame, type Game, type Hud, type Note, type Report } from "./design-review-engine";
import { LEVELS } from "./design-review-levels";
import { createSound, type Sound } from "./design-review-sound";

const BEST_KEY = "vg-review-high-score";
const MUTE_KEY = "vg-review-muted";

// The same two components, broken and sound, shown side by side on the start screen.
const EXAMPLES = [
    { id: "contrast", broken: "A total in barely readable grey text", good: "The same total in clear white text" },
    { id: "vague", broken: "A button that only says Submit", good: "A button that says Save changes" },
] as const;

type Phase = "intro" | "playing" | "paused" | "over";
type Result = Report & { best: number; isBest: boolean };

const START_HUD: Hud = {
    score: 0,
    time: ROUND_SECONDS,
    streak: 0,
    multiplier: 1,
    level: 1,
    levelDone: 0,
    levelGoal: LEVELS[0].goal,
    power: null,
};

function rank(level: number) {
    if (level >= 5) return "Expert reviewer. Ship it.";
    if (level === 4) return "Sharp eye. You can read an interface.";
    if (level === 3) return "Solid review. Look closer next time.";
    if (level === 2) return "Good start. Keep checking the details.";
    return "Worth another pass.";
}

// Storage can be refused in private windows; the game works without it.
function stored(key: string) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}
function store(key: string, value: string) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // see above
    }
}

export function DesignReview() {
    const router = useRouter();
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const gameRef = useRef<Game | null>(null);
    const soundRef = useRef<Sound | null>(null);
    const primaryRef = useRef<HTMLButtonElement>(null);
    const [phase, setPhase] = useState<Phase>("intro");
    const [hud, setHud] = useState<Hud>(START_HUD);
    const [note, setNote] = useState<(Note & { key: number }) | null>(null);
    const [result, setResult] = useState<Result | null>(null);
    const [muted, setMuted] = useState(false);
    /** Pictures for the start screen, painted by the game's own art. */
    const [examples, setExamples] = useState<{ broken: string[]; good: string[]; powers: Record<PowerKind, string> } | null>(null);

    useEffect(() => {
        const root = rootRef.current;
        const canvas = canvasRef.current;
        if (!root || !canvas) return;
        let cancelled = false;
        const sound = createSound();
        soundRef.current = sound;
        const wasMuted = stored(MUTE_KEY) === "1";
        sound.setMuted(wasMuted);

        // wait for the web fonts, so the cards are not painted in a fallback
        void document.fonts.ready.then(() => {
            if (cancelled) return;
            let notes = 0;
            gameRef.current = createGame(root, canvas, sound, {
                onHud: setHud,
                onNote: (n) => setNote({ ...n, key: ++notes }),
                onOver: (report) => {
                    const previous = Number(stored(BEST_KEY)) || 0;
                    const isBest = report.score > previous;
                    const best = Math.max(previous, report.score);
                    store(BEST_KEY, String(best));
                    setResult({ ...report, best, isBest });
                    setPhase("over");
                },
                onPause: () => {
                    gameRef.current?.pause();
                    setPhase("paused");
                },
            });
            setMuted(wasMuted);
            setExamples({
                broken: EXAMPLES.map((e) => paintCard(e.id, false).toDataURL()),
                good: EXAMPLES.map((e) => paintCard(e.id, true).toDataURL()),
                powers: {
                    research: paintOrb("research").toDataURL(),
                    craft: paintOrb("craft").toDataURL(),
                    code: paintOrb("code").toDataURL(),
                },
            });
        });

        return () => {
            cancelled = true;
            gameRef.current?.destroy();
            gameRef.current = null;
            sound.destroy();
            soundRef.current = null;
        };
    }, []);

    // each new menu hands the keyboard its main button
    useEffect(() => {
        if (phase !== "playing") primaryRef.current?.focus({ preventScroll: true });
    }, [phase, examples]);

    const start = () => {
        if (!gameRef.current) return;
        soundRef.current?.unlock();
        setNote(null);
        setResult(null);
        setPhase("playing");
        rootRef.current?.focus({ preventScroll: true });
        gameRef.current.start();
    };
    const pause = () => {
        gameRef.current?.pause();
        setPhase("paused");
    };
    const resume = () => {
        soundRef.current?.unlock();
        setPhase("playing");
        rootRef.current?.focus({ preventScroll: true });
        gameRef.current?.resume();
    };
    const toggleSound = () => {
        const next = !muted;
        setMuted(next);
        store(MUTE_KEY, next ? "1" : "0");
        soundRef.current?.setMuted(next);
        if (!next) soundRef.current?.unlock();
    };
    const goHome = () => {
        sessionStorage.setItem("lastActiveSection", "#home");
        suppressPassiveHashSync(2500);
        router.push("/");
    };

    const playing = phase === "playing";
    const seconds = Math.ceil(hud.time);
    const accuracy = result?.shots ? Math.min(100, Math.round((result.hits / result.shots) * 100)) : 0;

    return (
        <div className={`vg-dr${playing ? " is-playing" : ""}`} ref={rootRef} tabIndex={-1} data-lenis-prevent>
            <h1 className="visually-hidden">Design review, an interactive game</h1>
            <canvas
                className="vg-dr-canvas"
                ref={canvasRef}
                role="img"
                aria-label="Interface cards flying through a studio. Aim with the pointer or arrow keys and press Space to catch the broken ones."
            />

            <div className="vg-dr-top">
                <dl className="vg-dr-stats" hidden={phase === "intro"}>
                    <div>
                        <dt>Score</dt>
                        <dd>{hud.score}</dd>
                    </div>
                    <div>
                        <dt>Level</dt>
                        <dd>
                            {hud.level} <small>{hud.levelGoal ? `${hud.levelDone}/${hud.levelGoal}` : "max"}</small>
                        </dd>
                    </div>
                    <div className={hud.multiplier > 1 ? "is-hot" : ""}>
                        <dt>Streak</dt>
                        <dd>
                            {hud.streak} <small>x{hud.multiplier}</small>
                        </dd>
                    </div>
                </dl>
                <div className={`vg-dr-clock${seconds <= 10 ? " is-low" : ""}`} hidden={phase === "intro"}>
                    <span>{seconds}</span>
                    <i style={{ transform: `scaleX(${Math.min(1, hud.time / ROUND_SECONDS)})` }} />
                </div>
                <div className="vg-dr-controls">
                    <button type="button" className="vg-dr-chip" onClick={toggleSound} aria-pressed={!muted}>
                        Sound {muted ? "off" : "on"}
                    </button>
                    {playing && (
                        <button type="button" className="vg-dr-chip" onClick={pause}>
                            Pause
                        </button>
                    )}
                    <button type="button" className="vg-dr-chip" onClick={goHome}>
                        Home
                    </button>
                </div>
            </div>

            <div className="vg-dr-bottom">
                {hud.power && (
                    <p className="vg-dr-power">
                        <b>{POWERS[hud.power.kind].name}</b>
                        {POWERS[hud.power.kind].effect}
                        <i style={{ transform: `scaleX(${Math.max(0, hud.power.left / 6)})` }} />
                    </p>
                )}
                <div role="status">
                    {playing && note && (
                        <p key={note.key} className={`vg-dr-note${note.good ? "" : " is-wrong"}`}>
                            <b>{note.title}</b>
                            {note.text}
                        </p>
                    )}
                </div>
            </div>

            {phase === "intro" && (
                <div className="vg-dr-screen">
                    <section className="vg-dr-panel" aria-labelledby="vg-dr-intro">
                        <p className="vg-dr-eyebrow">A five level game by Dev Vyas</p>
                        <h2 id="vg-dr-intro">Design review</h2>
                        <p className="vg-dr-lead">
                            Interface cards fly towards you. <b>Shoot the broken ones</b> and{" "}
                            <b>leave the good ones</b>. Fix enough to reach the next level, where it gets
                            faster and harder to tell them apart.
                        </p>

                        <div className="vg-dr-compare">
                            {(["broken", "good"] as const).map((side) => (
                                <div key={side} className={`vg-dr-side is-${side}`}>
                                    <h3>{side === "broken" ? "Cracked and faulty: shoot it" : "Smooth and working: leave it"}</h3>
                                    <div className="vg-dr-samples">
                                        {EXAMPLES.map((e, i) =>
                                            examples ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img key={e.id} src={examples[side][i]} width={150} height={100} alt={e[side]} />
                                            ) : (
                                                <span key={e.id} />
                                            ),
                                        )}
                                    </div>
                                    <p>
                                        {side === "broken"
                                            ? "Something is hard to read, hit or understand. Cracks help, until level 4."
                                            : "It works as it should. Shooting it costs 4 seconds and one step of progress."}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <ol className="vg-dr-levels" aria-label="The five levels">
                            {LEVELS.map((l, i) => (
                                <li key={l.name}>
                                    <span>{i + 1}</span>
                                    <b>{l.name}</b>
                                    {l.hint}
                                </li>
                            ))}
                        </ol>

                        <p className="vg-dr-bonus">
                            Each new level adds time. Six catches in a row add 3 seconds. Shoot a glowing orb for a
                            power-up.
                        </p>
                        <ul className="vg-dr-powers" aria-label="Power-ups">
                            {(Object.keys(POWERS) as PowerKind[]).map((k) => (
                                <li key={k}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    {examples && <img src={examples.powers[k]} width={40} height={40} alt="" />}
                                    <span>
                                        <b>{POWERS[k].name}</b>
                                        {POWERS[k].effect}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        <p className="vg-dr-keys vg-dr-mouse">
                            <span>
                                <kbd>Mouse</kbd> aim
                            </span>
                            <span>
                                <kbd>Click</kbd> shoot
                            </span>
                            <span>
                                <kbd>Scroll</kbd> zoom
                            </span>
                            <span>
                                <kbd>Arrows</kbd> <kbd>Space</kbd> keyboard
                            </span>
                            <span>
                                <kbd>P</kbd> pause
                            </span>
                        </p>
                        <p className="vg-dr-keys vg-dr-touch">
                            <span>
                                <kbd>Tap</kbd> shoot a card
                            </span>
                        </p>
                        <div className="vg-dr-actions">
                            <button type="button" className="vg-dr-primary" ref={primaryRef} onClick={start} disabled={!examples}>
                                {examples ? "Start the review" : "Loading"}
                            </button>
                            <BackLink href="/#footer" label="Back to portfolio" />
                        </div>
                    </section>
                </div>
            )}

            {phase === "paused" && (
                <div className="vg-dr-screen">
                    <section className="vg-dr-panel is-small" aria-labelledby="vg-dr-paused">
                        <h2 id="vg-dr-paused">Paused</h2>
                        <p className="vg-dr-lead">Shoot the broken cards. Leave the ones that work.</p>
                        <div className="vg-dr-actions">
                            <button type="button" className="vg-dr-primary" ref={primaryRef} onClick={resume}>
                                Resume
                            </button>
                            <button type="button" className="vg-dr-secondary" onClick={start}>
                                Restart
                            </button>
                        </div>
                    </section>
                </div>
            )}

            {phase === "over" && result && (
                <div className="vg-dr-screen">
                    <section className="vg-dr-panel" aria-labelledby="vg-dr-over">
                        <p className="vg-dr-eyebrow">
                            Level {result.level} of {LEVELS.length} · {result.isBest ? "New best score" : `Best score ${result.best}`}
                        </p>
                        <h2 id="vg-dr-over">{rank(result.level)}</h2>
                        <p className="vg-dr-score">{result.score}</p>
                        <dl className="vg-dr-report">
                            <div>
                                <dt>Fixed</dt>
                                <dd>{result.fixed}</dd>
                            </div>
                            <div>
                                <dt>Best streak</dt>
                                <dd>{result.bestStreak}</dd>
                            </div>
                            <div>
                                <dt>Accuracy</dt>
                                <dd>{accuracy}%</dd>
                            </div>
                            <div>
                                <dt>Slipped</dt>
                                <dd>{result.escaped}</dd>
                            </div>
                            <div>
                                <dt>False alarms</dt>
                                <dd>{result.wrong}</dd>
                            </div>
                        </dl>
                        {result.fixed > 0 && (
                            <>
                                <h3>What you fixed</h3>
                                <ul className="vg-dr-fixes">
                                    {frictionBugs
                                        .filter((b) => result.found[b.id])
                                        .map((b) => (
                                            <li key={b.id}>
                                                <b>
                                                    {b.name} <small>x{result.found[b.id]}</small>
                                                </b>
                                                {b.fix}
                                            </li>
                                        ))}
                                </ul>
                            </>
                        )}
                        <div className="vg-dr-actions">
                            <button type="button" className="vg-dr-primary" ref={primaryRef} onClick={start}>
                                Play again
                            </button>
                            <BackLink href="/#contact" label="Get in touch" />
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
