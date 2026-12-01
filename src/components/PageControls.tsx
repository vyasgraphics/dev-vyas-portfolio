"use client";

// The two controls every page needs for accessibility: a "Skip to content"
// link for keyboard users (WCAG 2.4.1) and a button that pauses the moving
// decoration (WCAG 2.2.2). Rendered first in the body so the link is the
// first thing Tab reaches.

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { isMotionPaused, restoreMotionChoice, setMotionPaused, subscribeMotion } from "@/lib/motion";
import { smoothScrollTo } from "@/lib/smoothScroll";

export function PageControls() {
    const path = usePathname();
    const paused = useSyncExternalStore(subscribeMotion, isMotionPaused, () => false);

    useEffect(() => {
        restoreMotionChoice();
    }, []);

    const skip = (e: React.MouseEvent) => {
        // the homepage's content starts at the hero, below the welcome screen
        const target = document.getElementById("home") ?? document.querySelector<HTMLElement>("main");
        if (!target) return;
        e.preventDefault();
        target.setAttribute("tabindex", "-1");
        smoothScrollTo(target, { immediate: true });
        target.focus({ preventScroll: true });
    };

    return (
        <>
            <a className="vg-skip" href={path === "/" ? "#home" : "#content"} onClick={skip}>
                Skip to content
            </a>
            {/* the game has its own pause button */}
            {path !== "/play" && (
                <button
                    type="button"
                    className="vg-motion vg-tactile"
                    onClick={() => setMotionPaused(!paused)}
                    aria-label={paused ? "Play animations" : "Pause animations"}
                    title={paused ? "Play animations" : "Pause animations"}
                >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
                        {paused ? <path d="M3 1.5v11l9.5-5.5z" /> : <path d="M2.5 1.5h3v11h-3zM8.5 1.5h3v11h-3z" />}
                    </svg>
                </button>
            )}
        </>
    );
}
