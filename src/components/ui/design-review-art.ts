// Everything the game draws once and reuses: the glass interface cards, in a
// broken and a repaired version, and the three power-up orbs.
//
// Both versions of a card are the same glass in the same colours. A broken one
// has fine cracks in its corners and a fault in the interface it shows; there
// is no colour or label to give it away, so the player has to look.

import type { BugId } from "@/data/frictionBugs";

export const CARD_W = 240;
export const CARD_H = 160;
/** Sprite pixels per card unit, so cards stay crisp when they fly close. */
export const CARD_RES = 2.5;

export type PowerKind = "research" | "craft" | "code";

const GREEN = "#00DE51";
const INK = "#0A0A0A";
const RED = "#ff7b7b";
const BODY = '"Inter", system-ui, sans-serif';

type Ctx = CanvasRenderingContext2D;

function text(ctx: Ctx, value: string, x: number, y: number, size: number, colour = "#fff", weight = 600) {
    ctx.font = `${weight} ${size}px ${BODY}`;
    ctx.fillStyle = colour;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y);
}

function box(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string, width = 1.5) {
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, r);
    if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
    }
    if (stroke) {
        ctx.lineWidth = width;
        ctx.strokeStyle = stroke;
        ctx.stroke();
    }
}

function button(ctx: Ctx, label: string, x: number, y: number, w: number) {
    box(ctx, x, y, w, 40, 20, GREEN);
    text(ctx, label, x, y + 1, 17, INK);
}

function field(ctx: Ctx, x: number, y: number, value: string, colour: string, edge = "rgba(255,255,255,0.4)") {
    box(ctx, x, y, 170, 40, 9, "rgba(0,0,0,0.38)", edge);
    ctx.font = `500 16px ${BODY}`;
    ctx.fillStyle = colour;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(value, x - 72, y + 1);
}

// Drawn about the middle of the card.
// `subtle` makes a fault quieter on the later levels. It stays a real fault:
// the faded text still fails contrast and the small target is still too small.
const MOCKS: Record<BugId, (ctx: Ctx, good: boolean, subtle: boolean) => void> = {
    contrast(ctx, good, subtle) {
        text(ctx, "Total due", 0, -24, 17, good ? "rgba(255,255,255,0.85)" : `rgba(255,255,255,${subtle ? 0.31 : 0.17})`, 500);
        text(ctx, "£24.00", 0, 16, 38, good ? "#fff" : `rgba(255,255,255,${subtle ? 0.34 : 0.2})`, 700);
    },
    target(ctx, good, subtle) {
        text(ctx, "Close", 0, -38, 16, "rgba(255,255,255,0.75)", 500);
        const r = good ? 31 : subtle ? 14 : 8;
        box(ctx, 0, 16, r * 2, r * 2, r, GREEN);
        text(ctx, "×", 0, 17, good ? 36 : subtle ? 20 : 13, INK);
    },
    icon(ctx, good) {
        button(ctx, good ? "❖  Share" : "❖", 0, 0, good ? 132 : 60);
    },
    label(ctx, good) {
        if (good) text(ctx, "Email", -62, -30, 15, "rgba(255,255,255,0.85)", 600);
        field(ctx, 0, good ? 8 : 0, good ? "sam@mail.com" : "Email", good ? "#fff" : "rgba(255,255,255,0.35)");
    },
    colour(ctx, good) {
        field(ctx, 0, good ? -14 : 0, "31/02/2026", "#fff", RED);
        if (good) text(ctx, "! That date does not exist", 0, 28, 14, RED);
    },
    vague(ctx, good) {
        text(ctx, "Your edits", 0, -32, 16, "rgba(255,255,255,0.75)", 500);
        button(ctx, good ? "Save changes" : "Submit", 0, 14, good ? 158 : 118);
    },
    silent(ctx, good) {
        button(ctx, good ? "Paying..." : "Pay now", 0, -14, 128);
        if (good) {
            box(ctx, 0, 30, 128, 8, 4, "rgba(255,255,255,0.16)");
            box(ctx, -24, 30, 80, 8, 4, GREEN);
        } else {
            text(ctx, "tapped 3 times...", 0, 30, 15, "rgba(255,255,255,0.65)", 500);
        }
    },
    error(ctx, good) {
        if (good) {
            text(ctx, "You are offline", 0, -24, 19, "#fff", 700);
            button(ctx, "Retry", 0, 22, 100);
        } else {
            text(ctx, "ERR_0x80F1", 0, -10, 24, RED, 700);
            text(ctx, "Operation failed", 0, 24, 14, "rgba(255,255,255,0.55)", 500);
        }
    },
    zoom(ctx, good) {
        text(ctx, "Aa", 0, good ? -14 : -8, good ? 52 : 17, "#fff", 700);
        text(ctx, good ? "Pinch to zoom" : "Zoom disabled", 0, good ? 36 : 24, 15, "rgba(255,255,255,0.75)", 500);
    },
};

// Fine lines running in from two corners. They stay near the edges, so the
// interface in the middle can still be read.
function cracks(ctx: Ctx, w: number, h: number) {
    const runs: [number, number][][] = [
        [[-w / 2, -h / 2 + 28], [-w / 2 + 20, -h / 2 + 36], [-w / 2 + 17, -h / 2 + 52], [-w / 2 + 34, -h / 2 + 68]],
        [[-w / 2 + 20, -h / 2 + 36], [-w / 2 + 42, -h / 2 + 28], [-w / 2 + 50, -h / 2]],
        [[w / 2, h / 2 - 34], [w / 2 - 24, h / 2 - 37], [w / 2 - 28, h / 2 - 17], [w / 2 - 54, h / 2 - 11], [w / 2 - 62, h / 2]],
        [[w / 2 - 24, h / 2 - 37], [w / 2 - 31, h / 2 - 58], [w / 2 - 20, h / 2 - 72]],
        [[w / 2 - 54, h / 2 - 11], [w / 2 - 76, h / 2 - 22]],
    ];
    ctx.lineJoin = "round";
    for (const [width, colour] of [[2.6, "rgba(0,0,0,0.6)"], [1.1, "rgba(226,244,234,0.68)"]] as const) {
        ctx.lineWidth = width;
        ctx.strokeStyle = colour;
        for (const run of runs) {
            ctx.beginPath();
            run.forEach(([x, y]) => ctx.lineTo(x, y));
            ctx.stroke();
        }
    }
}

export function paintCard(id: BugId, good: boolean, crackStrength = 1, subtle = false): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = CARD_W * CARD_RES;
    canvas.height = CARD_H * CARD_RES;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(CARD_RES, CARD_RES);

    const w = CARD_W - 4;
    const h = CARD_H - 4;
    ctx.translate(CARD_W / 2, CARD_H / 2);
    const glass = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    glass.addColorStop(0, "#2f3a35");
    glass.addColorStop(0.45, "#171d1a");
    glass.addColorStop(1, "#101512");
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 20);
    ctx.fillStyle = glass;
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(-w / 10, -h / 2);
    ctx.lineTo(-w / 2, h / 6);
    ctx.fill();
    if (!good && crackStrength > 0) {
        ctx.globalAlpha = crackStrength;
        cracks(ctx, w, h);
        ctx.globalAlpha = 1;
    }
    ctx.restore();

    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 20);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(200,255,224,0.5)";
    ctx.stroke();
    // window dots, so each card reads as a piece of an interface
    for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-w / 2 + 16 + i * 11, -h / 2 + 14, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fill();
    }
    ctx.translate(0, 7);
    MOCKS[id](ctx, good, subtle);
    return canvas;
}

export const ORB_SIZE = 120;

export const POWERS: Record<PowerKind, { glyph: string; name: string; effect: string }> = {
    research: { glyph: "R", name: "Research", effect: "Time slows down" },
    craft: { glyph: "C", name: "Craft", effect: "Wider lens fixes neighbours" },
    code: { glyph: "</>", name: "Code", effect: "Every bug on screen fixed" },
};

export function paintOrb(kind: PowerKind): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = ORB_SIZE * CARD_RES;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(CARD_RES, CARD_RES);
    ctx.translate(ORB_SIZE / 2, ORB_SIZE / 2);
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, ORB_SIZE / 2);
    glow.addColorStop(0, "rgba(0,222,81,0.95)");
    glow.addColorStop(0.55, "rgba(0,222,81,0.55)");
    glow.addColorStop(1, "rgba(0,222,81,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, ORB_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
    box(ctx, 0, 0, 62, 62, 31, INK, "#d8ffe7", 3);
    text(ctx, POWERS[kind].glyph, 0, 2, kind === "code" ? 22 : 32, GREEN, 800);
    return canvas;
}
