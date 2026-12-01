export type BugId = "contrast" | "target" | "icon" | "label" | "colour" | "vague" | "silent" | "error" | "zoom";

export type FrictionBug = {
    id: BugId;
    /** The problem, named once the player has caught it. */
    name: string;
    /** The usual repair, in one short sentence. */
    fix: string;
};

// Common usability and accessibility problems, each with its usual repair.
// The drawings for both versions live in components/ui/design-review-art.ts.
export const frictionBugs: FrictionBug[] = [
    { id: "contrast", name: "Faint text", fix: "Text needs 4.5:1 contrast." },
    { id: "target", name: "Tiny target", fix: "Give taps at least 44px." },
    { id: "icon", name: "Mystery icon", fix: "Put a label beside the icon." },
    { id: "label", name: "Vanishing label", fix: "Keep the label visible." },
    { id: "colour", name: "Colour-only error", fix: "Say what is wrong in words." },
    { id: "vague", name: "Vague button", fix: "Name the action on the button." },
    { id: "silent", name: "Silent button", fix: "Show progress straight away." },
    { id: "error", name: "Cryptic error", fix: "Explain it and offer a next step." },
    { id: "zoom", name: "Locked zoom", fix: "Never block pinch to zoom." },
];
