// The game itself: one canvas, a pretend three-dimensional studio, interface
// cards flying towards the player, and a magnifying lens to catch the broken
// ones with. React (design-review.tsx) only draws the menus and the score.
//
// World units: x and y are measured from the middle of the screen, z is the
// distance from the player. Something at distance z is drawn FOCAL / z as big.

import { frictionBugs, type BugId } from "@/data/frictionBugs";
import { CARD_H, CARD_W, ORB_SIZE, POWERS, paintCard, paintOrb, type PowerKind } from "./design-review-art";
import { LEVELS, type Level } from "./design-review-levels";
import type { Sound } from "./design-review-sound";

export const ROUND_SECONDS = 45;
const MAX_SECONDS = 60;
const LEVEL_BONUS = 14;
const FOCAL = 600;
const FAR = 1550;
const NEAR = 400;
const FLOOR = 330;
const GRAVITY = 1500;
const WRONG_PENALTY = 4;
const STREAK_BONUS_EVERY = 6;
const STREAK_BONUS = 3;
const POWER_SECONDS = 6;
const GREEN = "#00DE51";

export type Hud = {
    score: number;
    time: number;
    streak: number;
    multiplier: number;
    /** 1 to 5, with progress towards the next one (goal is null on the last). */
    level: number;
    levelDone: number;
    levelGoal: number | null;
    power: { kind: PowerKind; left: number } | null;
};

export type Note = { good: boolean; title: string; text: string };

export type Report = {
    score: number;
    level: number;
    fixed: number;
    wrong: number;
    escaped: number;
    shots: number;
    hits: number;
    bestStreak: number;
    found: Partial<Record<BugId, number>>;
};

type Callbacks = {
    onHud: (hud: Hud) => void;
    onNote: (note: Note) => void;
    onOver: (report: Report) => void;
    onPause: () => void;
};

type Target = {
    sprite: HTMLCanvasElement;
    bug: BugId | null;
    good: boolean;
    power: PowerKind | null;
    x: number;
    y: number;
    z: number;
    vx: number;
    vz: number;
    phase: number;
    tilt: number;
    alpha: number;
};

type Point = [number, number];

type Shard = {
    img: HTMLCanvasElement;
    w: number;
    h: number;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    rot: number;
    vr: number;
    flip: number;
    vf: number;
    age: number;
};

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; colour: string };
type Label = { x: number; y: number; text: string; colour: string; size: number; life: number };
type Ring = { x: number; y: number; life: number; colour: string; reach: number };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const between = (a: number, b: number) => a + Math.random() * (b - a);

// Cracks radiating from the point of impact, joined by rings. Neighbouring
// pieces share their corners, so a card breaks apart without gaps.
function crack(ix: number, iy: number, w: number, h: number): Point[][] {
    const spokes = 9 + Math.floor(Math.random() * 4);
    const start = Math.random() * Math.PI * 2;
    const angles = Array.from({ length: spokes }, (_, i) => start + ((i + (Math.random() - 0.5) * 0.6) * Math.PI * 2) / spokes);
    const radii = [between(14, 24)];
    while (radii[radii.length - 1] < Math.hypot(w, h)) radii.push(radii[radii.length - 1] * between(1.7, 2.1));
    const rings = radii.map((r) =>
        angles.map((a): Point => {
            const rr = r * between(0.8, 1.2);
            return [ix + Math.cos(a) * rr, iy + Math.sin(a) * rr];
        }),
    );
    const pieces: Point[][] = angles.map((_, i) => [[ix, iy], rings[0][i], rings[0][(i + 1) % spokes]]);
    for (let k = 0; k < rings.length - 1; k++) {
        for (let i = 0; i < spokes; i++) {
            const j = (i + 1) % spokes;
            const [a, b, c, d] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
            if (Math.random() < 0.35) pieces.push([a, b, c], [a, c, d]);
            else pieces.push([a, b, c, d]);
        }
    }
    return pieces.map((p) => clipToRect(p, w, h)).filter((p) => p.length > 2);
}

// Keeps the part of a polygon that lies inside a w x h rectangle.
function clipToRect(poly: Point[], w: number, h: number): Point[] {
    const edges: ((p: Point) => number)[] = [(p) => p[0], (p) => w - p[0], (p) => p[1], (p) => h - p[1]];
    return edges.reduce<Point[]>((shape, inside) => {
        const out: Point[] = [];
        shape.forEach((a, i) => {
            const b = shape[(i + 1) % shape.length];
            const da = inside(a);
            const db = inside(b);
            if (da >= 0) out.push(a);
            if (da >= 0 !== db >= 0) {
                const t = da / (da - db);
                out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
            }
        });
        return out;
    }, poly);
}

export function createGame(root: HTMLElement, canvas: HTMLCanvasElement, sound: Sound, calls: Callbacks) {
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sprites = new Map<string, HTMLCanvasElement>();
    const card = (id: BugId, good: boolean, step: Level) => {
        const key = `${id}-${good}-${step.cracks}-${step.subtle}`;
        let sprite = sprites.get(key);
        if (!sprite) sprites.set(key, (sprite = paintCard(id, good, step.cracks, step.subtle)));
        return sprite;
    };
    const orbs: Record<PowerKind, HTMLCanvasElement> = {
        research: paintOrb("research"),
        craft: paintOrb("craft"),
        code: paintOrb("code"),
    };
    const dust = Array.from({ length: reduce ? 40 : 110 }, () => ({
        x: between(-900, 900),
        y: between(-520, FLOOR),
        z: between(NEAR, FAR),
    }));

    let width = 0;
    let height = 0;
    let dpr = 1;
    /** Shrinks the whole world on small screens. */
    let unit = 1;

    let state: "idle" | "playing" | "paused" | "over" = "idle";
    let targets: Target[] = [];
    let shards: Shard[] = [];
    let sparks: Spark[] = [];
    let labels: Label[] = [];
    let rings: Ring[] = [];
    let queued: { at: number; target: Target }[] = [];

    const aim = { x: 0, y: 0 };
    const aimTo = { x: 0, y: 0 };
    const held = new Set<string>();
    let lensZoom = 1.35;
    let clock = 0;
    let spawnIn = 0.4;
    let spawned = 0;
    let powerIn = 9;
    let cooldown = 0;
    let shake = 0;
    let kick = 0;
    let flash = 0;
    let flashedAt = -1;
    let travel = 0;
    let hudIn = 0;
    let lastTick = 0;

    let time = ROUND_SECONDS;
    let score = 0;
    let streak = 0;
    /** Index into LEVELS, and bugs fixed since it began. */
    let level = 0;
    let levelDone = 0;
    let power: Hud["power"] = null;
    let report: Report = emptyReport();

    function emptyReport(): Report {
        return { score: 0, level: 1, fixed: 0, wrong: 0, escaped: 0, shots: 0, hits: 0, bestStreak: 0, found: {} };
    }

    const multiplier = () => Math.min(5, 1 + Math.floor(streak / 3));
    const scaleAt = (z: number) => (unit * FOCAL) / z;

    function project(x: number, y: number, z: number) {
        const s = scaleAt(z);
        // the view leans a little towards wherever the lens is
        const lean = reduce ? 0 : (1 - z / FAR) * 0.07;
        return {
            x: width / 2 + x * s - (aim.x - width / 2) * lean,
            y: height / 2 + y * s - (aim.y - height / 2) * lean,
            s,
        };
    }

    const hud = () =>
        calls.onHud({
            score,
            time,
            streak,
            multiplier: multiplier(),
            level: level + 1,
            levelDone,
            levelGoal: Number.isFinite(LEVELS[level].goal) ? LEVELS[level].goal : null,
            power: power && { ...power },
        });

    function resize() {
        const w = root.clientWidth;
        const h = root.clientHeight;
        const d = Math.min(1.75, window.devicePixelRatio || 1);
        if (w === width && h === height && d === dpr) return;
        const first = width === 0;
        width = w;
        height = h;
        dpr = d;
        unit = clamp(Math.min(w / 900, h / 760), 0.7, 1.3);
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
        if (first) {
            aim.x = aimTo.x = w / 2;
            aim.y = aimTo.y = h / 2;
        }
        if (!raf) render();
    }

    /* ---------- spawning ---------- */

    function spawn(z = FAR) {
        // choose where it will be on screen at middle distance, then work back
        const mid = scaleAt(750);
        const spreadX = Math.max(40, width * 0.3 - (CARD_W * mid) / 3);
        const x = between(-spreadX, spreadX) / mid;
        // phones keep a tighter band, clear of the score at the top
        const y = (width < 600 ? between(-height * 0.13, height * 0.14) : between(-height * 0.2, height * 0.18)) / mid;
        const step = LEVELS[state === "playing" ? level : 0];
        // open with problems, so the first seconds teach what to catch
        const good = spawned >= 2 && Math.random() < step.goodShare;
        const bug = frictionBugs[Math.floor(Math.random() * frictionBugs.length)].id;
        const pace = state === "playing" ? step.pace : 0.5;
        spawned++;
        targets.push({
            sprite: card(bug, good, step),
            bug,
            good,
            power: null,
            x,
            y,
            z,
            vx: between(-step.drift, step.drift),
            tilt: step.tilt,
            vz: between(150, 215) * pace * (reduce ? 0.7 : 1),
            phase: between(0, Math.PI * 2),
            alpha: 0,
        });
    }

    function spawnPower() {
        const kinds: PowerKind[] = ["research", "craft", "code"];
        const kind = kinds[Math.floor(Math.random() * kinds.length)];
        const fromLeft = Math.random() < 0.5;
        const s = scaleAt(650);
        targets.push({
            sprite: orbs[kind],
            bug: null,
            good: false,
            power: kind,
            x: ((fromLeft ? -1 : 1) * width * 0.46) / s,
            y: between(-height * 0.24, height * 0.14) / s,
            z: 650,
            vx: ((fromLeft ? 1 : -1) * width * 0.17) / s,
            vz: 0,
            phase: between(0, Math.PI * 2),
            tilt: 0,
            alpha: 0,
        });
    }

    function levelUp() {
        level++;
        levelDone = 0;
        report.level = level + 1;
        time = Math.min(MAX_SECONDS, time + LEVEL_BONUS);
        const step = LEVELS[level];
        sound.power();
        pulse(1);
        labels = labels.filter((l) => l.size < 30);
        labels.push({ x: width / 2, y: height * 0.22, text: `Level ${level + 1}: ${step.name}`, colour: "#fff", size: 44, life: 2.2 });
        labels.push({ x: width / 2, y: height * 0.29, text: step.hint, colour: GREEN, size: 20, life: 2.2 });
        labels.push({ x: width / 2, y: height * 0.35, text: `+${LEVEL_BONUS} seconds`, colour: "#fff", size: 18, life: 2.2 });
        calls.onNote({ good: true, title: `Level ${level + 1}: ${step.name}`, text: `${step.hint}.` });
    }

    /* ---------- hitting things ---------- */

    function shatter(t: Target, impactX: number, impactY: number) {
        const p = project(t.x, t.y, t.z);
        const w = t.power ? ORB_SIZE : CARD_W;
        const h = t.power ? ORB_SIZE : CARD_H;
        // where the hit landed, in card units
        const ix = clamp((impactX - p.x) / p.s + w / 2, 4, w - 4);
        const iy = clamp((impactY - p.y) / p.s + h / 2, 4, h - 4);
        const res = t.sprite.width / w;
        for (const poly of crack(ix, iy, w, h)) {
            const xs = poly.map((q) => q[0]);
            const ys = poly.map((q) => q[1]);
            const x0 = Math.min(...xs);
            const y0 = Math.min(...ys);
            const sw = Math.max(...xs) - x0;
            const sh = Math.max(...ys) - y0;
            if (sw < 6 || sh < 6) continue;
            const img = document.createElement("canvas");
            img.width = Math.ceil(sw * res * 0.7);
            img.height = Math.ceil(sh * res * 0.7);
            const c = img.getContext("2d")!;
            c.scale(res * 0.7, res * 0.7);
            c.translate(-x0, -y0);
            c.beginPath();
            poly.forEach((q) => c.lineTo(q[0], q[1]));
            c.closePath();
            c.save();
            c.clip();
            c.drawImage(t.sprite, 0, 0, w, h);
            c.restore();
            c.fillStyle = `rgba(190,255,215,${between(0.02, 0.14)})`;
            c.fill();
            c.strokeStyle = "rgba(205,255,225,0.9)";
            c.lineWidth = 1.8;
            c.stroke();

            const cx = x0 + sw / 2;
            const cy = y0 + sh / 2;
            const d = Math.hypot(cx - ix, cy - iy) || 1;
            const push = 560 / (1 + d / 55);
            shards.push({
                img,
                w: sw,
                h: sh,
                x: t.x + cx - w / 2,
                y: t.y + cy - h / 2,
                z: t.z,
                vx: ((cx - ix) / d) * push + between(-80, 80),
                vy: ((cy - iy) / d) * push - between(0, 320),
                vz: between(-300, 260),
                rot: 0,
                vr: between(-9, 9),
                flip: 0,
                vf: between(-11, 11),
                age: between(0, 0.6),
            });
        }
        if (shards.length > 420) shards.splice(0, shards.length - 420);
        const count = reduce ? 14 : 48;
        for (let i = 0; i < count; i++) {
            const a = between(0, Math.PI * 2);
            const speed = between(140, 760) * unit;
            const life = between(0.25, 0.75);
            sparks.push({
                x: impactX,
                y: impactY,
                vx: Math.cos(a) * speed,
                vy: Math.sin(a) * speed - 130,
                life,
                max: life,
                colour: Math.random() < 0.7 ? "150,255,190" : "255,255,255",
            });
        }
        rings.push({ x: impactX, y: impactY, life: 1, colour: "0,222,81", reach: 90 * unit });
    }

    function remove(t: Target) {
        targets = targets.filter((o) => o !== t);
    }

    // A full-screen tint, spaced out so it can never flash more than twice a
    // second however fast the player shoots.
    function pulse(direction: 1 | -1) {
        if (clock - flashedAt < 0.5) return;
        flashedAt = clock;
        flash = direction;
    }

    function catchBug(t: Target, x: number, y: number) {
        const bug = frictionBugs.find((b) => b.id === t.bug)!;
        const depth = Math.round(clamp(t.z - NEAR, 0, FAR) / 10);
        streak++;
        const gained = (100 + level * 25) * multiplier() + depth;
        score += gained;
        report.fixed++;
        report.found[bug.id] = (report.found[bug.id] ?? 0) + 1;
        report.bestStreak = Math.max(report.bestStreak, streak);
        shatter(t, x, y);
        remove(t);
        sound.shatter(streak);
        shake = Math.max(shake, 0.55);
        labels.push({ x, y: y - 24, text: `+${gained}`, colour: GREEN, size: 28, life: 1 });
        if (streak % 3 === 0 && multiplier() > 1) {
            labels.push({ x: width / 2, y: height * 0.46, text: `Streak x${multiplier()}`, colour: "#fff", size: 40, life: 1.2 });
        }
        if (streak % STREAK_BONUS_EVERY === 0) {
            time = Math.min(MAX_SECONDS, time + STREAK_BONUS);
            labels.push({ x: width / 2, y: height * 0.53, text: `+${STREAK_BONUS} seconds`, colour: GREEN, size: 22, life: 1.2 });
        }
        calls.onNote({ good: true, title: `Fixed: ${bug.name}`, text: bug.fix });
        levelDone++;
        if (levelDone >= LEVELS[level].goal && level < LEVELS.length - 1) levelUp();
    }

    function hitGood(t: Target, x: number, y: number) {
        const bug = frictionBugs.find((b) => b.id === t.bug)!;
        report.wrong++;
        streak = 0;
        // a false alarm also costs a step towards the next level
        levelDone = Math.max(0, levelDone - 1);
        time = Math.max(0, time - WRONG_PENALTY);
        shatter(t, x, y);
        remove(t);
        sound.wrong();
        shake = 1;
        pulse(-1);
        labels.push({ x, y: y - 24, text: `-${WRONG_PENALTY} seconds`, colour: "#ff7b7b", size: 28, life: 1.2 });
        calls.onNote({ good: false, title: "That one was fine", text: `It already handled "${bug.name.toLowerCase()}" well.` });
    }

    function takePower(t: Target, x: number, y: number) {
        const kind = t.power!;
        shatter(t, x, y);
        remove(t);
        sound.power();
        pulse(1);
        labels.push({ x: width / 2, y: height * 0.24, text: POWERS[kind].name, colour: GREEN, size: 46, life: 1.4 });
        labels.push({ x: width / 2, y: height * 0.31, text: POWERS[kind].effect, colour: "#fff", size: 18, life: 1.4 });
        calls.onNote({ good: true, title: `${POWERS[kind].name} power`, text: `${POWERS[kind].effect}.` });
        if (kind === "code") {
            targets
                .filter((o) => !o.good && !o.power && o.alpha > 0.3)
                .forEach((target, i) => queued.push({ at: clock + 0.2 + i * 0.13, target }));
            rings.push({ x, y, life: 1.4, colour: "255,255,255", reach: Math.max(width, height) });
        } else {
            power = { kind, left: POWER_SECONDS };
        }
    }

    // The nearest thing under a point on screen.
    function targetAt(x: number, y: number) {
        return [...targets]
            .sort((a, b) => a.z - b.z)
            .find((t) => {
                if (t.alpha < 0.35) return false;
                const p = project(t.x, t.y, t.z);
                const slack = 8;
                if (t.power) return Math.hypot(x - p.x, y - p.y) < 40 * p.s + slack + 8;
                const wobble = Math.sin(clock * 1.4 + t.phase) * t.tilt;
                const dx = x - p.x;
                const dy = y - p.y;
                const lx = dx * Math.cos(-wobble) - dy * Math.sin(-wobble);
                const ly = dx * Math.sin(-wobble) + dy * Math.cos(-wobble);
                return Math.abs(lx) < (CARD_W / 2) * p.s + slack && Math.abs(ly) < (CARD_H / 2) * p.s + slack;
            });
    }

    function fire() {
        if (state !== "playing" || cooldown > 0) return;
        cooldown = 0.16;
        report.shots++;
        sound.shot();
        kick = 1;
        shake = Math.max(shake, 0.25);
        const { x, y } = aim;
        const t = targetAt(x, y);
        const blast = power?.kind === "craft" ? 190 * unit : 0;
        const near = blast
            ? targets.filter((o) => {
                  if (o === t || o.good || o.power || o.alpha < 0.35) return false;
                  const p = project(o.x, o.y, o.z);
                  return Math.hypot(p.x - x, p.y - y) < blast;
              })
            : [];
        if (blast) rings.push({ x, y, life: 1, colour: "0,222,81", reach: blast });
        if (t || near.length) report.hits++;
        if (t?.power) takePower(t, x, y);
        else if (t?.good) hitGood(t, x, y);
        else if (t) catchBug(t, x, y);
        else rings.push({ x, y, life: 0.7, colour: "255,255,255", reach: 36 });
        near.forEach((o) => {
            const p = project(o.x, o.y, o.z);
            catchBug(o, p.x, p.y);
        });
        hud();
    }

    /* ---------- time passing ---------- */

    function update(dt: number) {
        clock += dt;
        const slow = power?.kind === "research" ? 0.4 : 1;
        const world = dt * slow;

        const speed = 760 * dt;
        if (held.has("ArrowLeft")) aimTo.x -= speed;
        if (held.has("ArrowRight")) aimTo.x += speed;
        if (held.has("ArrowUp")) aimTo.y -= speed;
        if (held.has("ArrowDown")) aimTo.y += speed;
        aimTo.x = clamp(aimTo.x, 0, width);
        aimTo.y = clamp(aimTo.y, 0, height);
        const follow = 1 - Math.exp(-dt * 24);
        aim.x += (aimTo.x - aim.x) * follow;
        aim.y += (aimTo.y - aim.y) * follow;

        cooldown = Math.max(0, cooldown - dt);
        shake = Math.max(0, shake - dt * 3.2);
        kick = Math.max(0, kick - dt * 6);
        flash = Math.sign(flash) * Math.max(0, Math.abs(flash) - dt * 3.5);
        travel += reduce ? 0 : world * 170;

        for (const d of dust) {
            if (!reduce) d.z -= world * 110;
            if (d.z < NEAR * 0.7) {
                d.z = FAR;
                d.x = between(-900, 900);
            }
        }

        spawnIn -= world;
        const step = LEVELS[state === "playing" ? level : 0];
        const crowd = step.crowd - (width < 600 ? 2 : 0);
        if (spawnIn <= 0 && targets.length < crowd) {
            spawn();
            spawnIn = state === "playing" ? step.every : 2.1;
        }

        if (state === "playing") {
            powerIn -= dt;
            if (powerIn <= 0) {
                spawnPower();
                powerIn = between(10, 15);
            }
            if (power) {
                power.left -= dt;
                if (power.left <= 0) power = null;
            }
        }

        for (const t of [...targets]) {
            t.z -= t.vz * world;
            t.x += t.vx * world;
            const leaving = t.z < NEAR + 90 || (t.power !== null && Math.abs(project(t.x, t.y, t.z).x - width / 2) > width * 0.56);
            t.alpha = clamp(t.alpha + (leaving ? -dt * 3.5 : dt * 2.6), 0, 1);
            if (leaving && t.alpha === 0) {
                remove(t);
                if (state === "playing" && !t.good && !t.power) {
                    report.escaped++;
                    streak = 0;
                    const p = project(t.x, t.y, t.z);
                    labels.push({
                        x: clamp(p.x, 70, width - 70),
                        y: clamp(p.y, 130, height - 130),
                        text: "Slipped through",
                        colour: "#ffb3b3",
                        size: 18,
                        life: 1,
                    });
                }
            }
        }

        for (const q of [...queued]) {
            if (clock < q.at) continue;
            queued = queued.filter((o) => o !== q);
            if (!targets.includes(q.target)) continue;
            const p = project(q.target.x, q.target.y, q.target.z);
            catchBug(q.target, p.x, p.y);
        }

        for (const s of shards) {
            s.age += world;
            s.vy += GRAVITY * world;
            s.x += s.vx * world;
            s.y += s.vy * world;
            s.z = Math.max(NEAR * 0.7, s.z + s.vz * world);
            s.rot += s.vr * world;
            s.flip += s.vf * world;
            if (s.y > FLOOR) {
                s.y = FLOOR;
                s.vy = s.vy > 200 ? -s.vy * 0.3 : 0;
                s.vx *= 0.72;
                s.vz *= 0.7;
                s.vr *= 0.6;
                s.vf = s.vy ? s.vf * 0.6 : 0;
            }
        }
        shards = shards.filter((s) => s.age < 3.4);
        for (const p of sparks) {
            p.life -= world;
            p.vy += 1100 * world;
            p.x += p.vx * world;
            p.y += p.vy * world;
        }
        sparks = sparks.filter((p) => p.life > 0);
        for (const l of labels) {
            l.life -= dt;
            l.y -= dt * 34;
        }
        labels = labels.filter((l) => l.life > 0);
        for (const r of rings) r.life -= dt * 2.4;
        rings = rings.filter((r) => r.life > 0);

        if (state !== "playing") return;
        time = Math.max(0, time - dt);
        const second = Math.ceil(time);
        if (second <= 5 && second > 0 && second !== lastTick) {
            lastTick = second;
            sound.tick();
        }
        hudIn -= dt;
        if (hudIn <= 0) {
            hudIn = 0.1;
            hud();
        }
        if (time <= 0) {
            state = "over";
            power = null;
            queued = [];
            report.score = score;
            sound.over();
            hud();
            calls.onOver({ ...report });
        }
    }

    /* ---------- drawing ---------- */

    function drawRoom() {
        ctx.fillStyle = "#070908";
        ctx.fillRect(-40, -40, width + 80, height + 80);
        const horizon = project(0, 0, FAR * 3).y;
        const glow = ctx.createRadialGradient(width / 2, horizon, 0, width / 2, horizon, Math.max(width, height) * 0.62);
        glow.addColorStop(0, power?.kind === "research" ? "rgba(70,140,255,0.28)" : "rgba(0,222,81,0.22)");
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(-40, -40, width + 80, height + 80);

        // floor and ceiling grids, rushing towards the player
        ctx.lineWidth = 1;
        for (const [level, strength] of [[FLOOR, 0.34], [-560, 0.12]] as const) {
            for (let x = -1500; x <= 1500; x += 150) {
                const a = project(x, level, NEAR * 0.6);
                const b = project(x, level, FAR * 1.6);
                const line = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
                line.addColorStop(0, `rgba(0,222,81,${strength})`);
                line.addColorStop(1, "rgba(0,222,81,0)");
                ctx.strokeStyle = line;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }
            for (let i = 0; i < 12; i++) {
                const z = NEAR * 0.6 + ((((i * 190 - travel) % 2280) + 2280) % 2280);
                const a = project(-1500, level, z);
                const b = project(1500, level, z);
                ctx.strokeStyle = `rgba(0,222,81,${strength * Math.max(0, 1 - z / 2400)})`;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }
        }
        for (const d of dust) {
            const p = project(d.x, d.y, d.z);
            ctx.fillStyle = `rgba(190,255,215,${0.5 * (1 - d.z / FAR) + 0.08})`;
            ctx.fillRect(p.x, p.y, 1.6 * p.s + 0.5, 1.6 * p.s + 0.5);
        }
    }

    function drawThings() {
        const list: { z: number; draw: () => void }[] = [];
        for (const t of targets) {
            list.push({
                z: t.z,
                draw: () => {
                    const p = project(t.x, t.y, t.z);
                    const bob = Math.sin(clock * 2 + t.phase) * 5 * p.s;
                    const w = (t.power ? ORB_SIZE : CARD_W) * p.s;
                    const h = (t.power ? ORB_SIZE : CARD_H) * p.s;
                    // contact shadow on the floor
                    const f = project(t.x, FLOOR, t.z);
                    ctx.globalAlpha = t.alpha * 0.16;
                    ctx.fillStyle = "#00DE51";
                    ctx.beginPath();
                    ctx.ellipse(f.x, f.y, w * 0.42, w * 0.05, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.save();
                    ctx.globalAlpha = t.alpha * clamp(1.6 - t.z / FAR, 0.7, 1);
                    ctx.translate(p.x, p.y + (t.power ? bob : 0));
                    if (t.power) {
                        const pulse = 1 + Math.sin(clock * 7) * 0.07;
                        ctx.scale(pulse, pulse);
                    } else {
                        ctx.rotate(Math.sin(clock * 1.4 + t.phase) * t.tilt);
                        ctx.scale(1 - Math.abs(Math.sin(clock * 0.9 + t.phase)) * 0.05, 1);
                    }
                    ctx.drawImage(t.sprite, -w / 2, -h / 2, w, h);
                    ctx.restore();
                },
            });
        }
        for (const s of shards) {
            list.push({
                z: s.z,
                draw: () => {
                    const p = project(s.x, s.y, s.z);
                    ctx.save();
                    ctx.globalAlpha = clamp(3.4 - s.age, 0, 1);
                    ctx.translate(p.x, p.y);
                    ctx.rotate(s.rot);
                    const turn = Math.cos(s.flip);
                    ctx.scale(Math.abs(turn) < 0.08 ? 0.08 : turn, s.y >= FLOOR && !s.vy ? 0.4 : 1);
                    ctx.drawImage(s.img, (-s.w / 2) * p.s, (-s.h / 2) * p.s, s.w * p.s, s.h * p.s);
                    ctx.restore();
                },
            });
        }
        list.sort((a, b) => b.z - a.z).forEach((item) => item.draw());
        ctx.globalAlpha = 1;
    }

    // Redraws what is under the lens, larger. The middle does not move, so a
    // click always lands exactly where the crosshair shows.
    function drawLens() {
        const { x, y } = aim;
        const base = (power?.kind === "craft" ? 158 : 104) * clamp(unit, 0.75, 1.15);
        const r = base * (1 - kick * 0.1);
        const source = (r * 2) / lensZoom;
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(
            canvas,
            (x - source / 2) * dpr,
            (y - source / 2) * dpr,
            source * dpr,
            source * dpr,
            x - r,
            y - r,
            r * 2,
            r * 2,
        );
        const rim = ctx.createRadialGradient(x, y, r * 0.6, x, y, r);
        rim.addColorStop(0, "rgba(0,0,0,0)");
        rim.addColorStop(1, "rgba(0,20,8,0.62)");
        ctx.fillStyle = rim;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
        ctx.restore();

        const over = targetAt(x, y);
        ctx.save();
        ctx.translate(x, y);
        ctx.shadowColor = "rgba(0,222,81,0.85)";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = GREEN;
        ctx.fillStyle = GREEN;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        // four brackets that close in over something that can be hit
        const grip = r * (over ? 0.3 : 0.45);
        ctx.rotate(over ? clock * 1.8 : 0);
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.arc(0, 0, grip, -0.38, 0.38);
            ctx.stroke();
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(x, y);
        ctx.lineWidth = 1.3;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            ctx.beginPath();
            ctx.moveTo(dx * 6, dy * 6);
            ctx.lineTo(dx * 16, dy * 16);
            ctx.moveTo(dx * (r - 13), dy * (r - 13));
            ctx.lineTo(dx * (r + 8), dy * (r + 8));
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.font = '600 11px "Inter", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${lensZoom.toFixed(1)}×`, 0, r - 20);
        ctx.restore();
    }

    function render() {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.save();
        if (!reduce && shake > 0) ctx.translate(between(-9, 9) * shake, between(-9, 9) * shake);
        drawRoom();
        drawThings();
        ctx.restore();
        if (state === "playing" || state === "paused") drawLens();
        for (const r of rings) {
            ctx.strokeStyle = `rgba(${r.colour},${Math.min(1, r.life) * 0.75})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(r.x, r.y, 8 + (1 - Math.min(1, r.life)) * r.reach, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.lineCap = "round";
        for (const p of sparks) {
            ctx.strokeStyle = `rgba(${p.colour},${p.life / p.max})`;
            ctx.lineWidth = 1.7;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 0.018, p.y - p.vy * 0.018);
            ctx.stroke();
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (const l of labels) {
            ctx.globalAlpha = Math.min(1, l.life * 1.6);
            ctx.font = `700 ${l.size * clamp(unit, 0.72, 1.1)}px "Apfel Grotezk", "Inter", sans-serif`;
            ctx.lineWidth = 4;
            ctx.strokeStyle = "rgba(0,0,0,0.7)";
            ctx.strokeText(l.text, l.x, l.y);
            ctx.fillStyle = l.colour;
            ctx.fillText(l.text, l.x, l.y);
        }
        ctx.globalAlpha = 1;
        if (!reduce && flash !== 0) {
            ctx.fillStyle = flash > 0 ? `rgba(120,255,170,${flash * 0.14})` : `rgba(150,70,70,${-flash * 0.2})`;
            ctx.fillRect(0, 0, width, height);
        }
    }

    /* ---------- loop and input ---------- */

    let raf = 0;
    let last = 0;
    function frame(now: number) {
        const dt = last ? Math.min(0.033, (now - last) / 1000) : 1 / 60;
        last = now;
        update(dt);
        render();
        raf = state === "paused" ? 0 : requestAnimationFrame(frame);
    }
    function run() {
        last = 0;
        if (!raf) raf = requestAnimationFrame(frame);
    }

    const local = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
        if (state !== "playing" || (e.pointerType !== "mouse" && e.buttons === 0)) return;
        const p = local(e);
        aimTo.x = p.x;
        aimTo.y = p.y;
    };
    const onDown = (e: PointerEvent) => {
        if (state !== "playing" || e.button !== 0) return;
        e.preventDefault();
        const p = local(e);
        // a click or tap shoots exactly where it lands, with no catching up
        aim.x = aimTo.x = p.x;
        aim.y = aimTo.y = p.y;
        fire();
    };
    const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        lensZoom = clamp(lensZoom * Math.exp(-e.deltaY * 0.0012), 1, 2.2);
    };
    const onKey = (e: KeyboardEvent) => {
        if (e.type === "keyup") {
            held.delete(e.key);
            return;
        }
        if (state !== "playing") return;
        if (e.key.startsWith("Arrow")) held.add(e.key);
        else if (e.key === "Escape" || e.key.toLowerCase() === "p") calls.onPause();
        else if (e.key === " " || e.key === "Enter") {
            // a focused HUD button keeps its own Enter and Space
            if ((e.target as HTMLElement).closest("button, a")) return;
            if (!e.repeat) fire();
        } else return;
        e.preventDefault();
    };
    const onAway = () => {
        if (state === "playing" && document.hidden) calls.onPause();
    };

    window.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    root.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    document.addEventListener("visibilitychange", onAway);
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();
    // something to look at behind the introduction
    for (const z of [620, 900, 1180, 1420]) spawn(z);
    run();

    return {
        start() {
            state = "playing";
            targets = [];
            shards = [];
            sparks = [];
            labels = [];
            rings = [];
            queued = [];
            flashedAt = -1;
            held.clear();
            time = ROUND_SECONDS;
            score = 0;
            streak = 0;
            level = 0;
            levelDone = 0;
            power = null;
            report = emptyReport();
            spawned = 0;
            spawnIn = 0.55;
            powerIn = 8;
            lastTick = 0;
            aim.x = aimTo.x = width / 2;
            aim.y = aimTo.y = height / 2;
            // two to aim at straight away
            spawn(900);
            spawn(1250);
            hud();
            run();
        },
        pause() {
            if (state !== "playing") return;
            state = "paused";
            held.clear();
        },
        resume() {
            if (state !== "paused") return;
            state = "playing";
            run();
        },
        destroy() {
            cancelAnimationFrame(raf);
            raf = 0;
            observer.disconnect();
            window.removeEventListener("pointermove", onMove);
            canvas.removeEventListener("pointerdown", onDown);
            root.removeEventListener("wheel", onWheel);
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("keyup", onKey);
            document.removeEventListener("visibilitychange", onAway);
        },
    };
}

export type Game = ReturnType<typeof createGame>;
