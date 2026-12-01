// One site-wide switch for movement that starts by itself and keeps going, so
// a reader can stop it (WCAG 2.2.2, Pause, Stop, Hide). CSS animations are
// stopped by the html[data-motion="paused"] rules in styles.css; scripted ones
// read isMotionPaused() or subscribe.

const KEY = "vg-motion-paused";
const EVENT = "vg-motion";

export function isMotionPaused() {
    return typeof document !== "undefined" && document.documentElement.dataset.motion === "paused";
}

export function setMotionPaused(paused: boolean) {
    if (paused) document.documentElement.dataset.motion = "paused";
    else delete document.documentElement.dataset.motion;
    try {
        localStorage.setItem(KEY, paused ? "1" : "0");
    } catch {
        // private windows can refuse storage; the switch still works
    }
    window.dispatchEvent(new Event(EVENT));
}

export function restoreMotionChoice() {
    try {
        if (localStorage.getItem(KEY) === "1") setMotionPaused(true);
    } catch {
        // as above
    }
}

export function subscribeMotion(onChange: () => void) {
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
}
