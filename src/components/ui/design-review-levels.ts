// The five steps of the game, easiest first. Each one changes how fast and how
// busy the studio is, and how much help the player gets in spotting a fault.

export type Level = {
    name: string;
    /** Shown under the name when the level begins. */
    hint: string;
    /** Bugs to fix before the next level. */
    goal: number;
    /** How fast cards come forward. */
    pace: number;
    /** Most cards in the air at once (two fewer on phones). */
    crowd: number;
    /** Seconds between new cards. */
    every: number;
    /** Share of cards that are sound, and so must be left alone. */
    goodShare: number;
    /** How clearly broken cards are cracked: 1 is bold, 0 is not at all. */
    cracks: number;
    /** Whether the faults themselves are harder to see. */
    subtle: boolean;
    /** Sideways drift and rocking, which make cards harder to track. */
    drift: number;
    tilt: number;
};

export const LEVELS: Level[] = [
    { name: "Warm up", hint: "Clear cracks, slow cards", goal: 5, pace: 0.75, crowd: 4, every: 1.4, goodShare: 0.28, cracks: 1, subtle: false, drift: 16, tilt: 0.04 },
    { name: "Sharper eye", hint: "Finer cracks, more good cards", goal: 6, pace: 0.95, crowd: 5, every: 1.18, goodShare: 0.36, cracks: 0.62, subtle: false, drift: 24, tilt: 0.06 },
    { name: "Fine detail", hint: "Hairline cracks, quieter faults", goal: 7, pace: 1.12, crowd: 5, every: 1.02, goodShare: 0.42, cracks: 0.3, subtle: true, drift: 34, tilt: 0.08 },
    { name: "No cracks", hint: "Read the interface to find the fault", goal: 8, pace: 1.25, crowd: 6, every: 0.92, goodShare: 0.46, cracks: 0, subtle: true, drift: 44, tilt: 0.09 },
    { name: "Expert", hint: "Fast, crowded and moving", goal: Infinity, pace: 1.55, crowd: 7, every: 0.74, goodShare: 0.5, cracks: 0, subtle: true, drift: 62, tilt: 0.13 },
];
