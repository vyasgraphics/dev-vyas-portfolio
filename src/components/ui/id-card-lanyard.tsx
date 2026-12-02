"use client";

// Profile card as an ID card on a lanyard: drag to swing, click to flip.
// Adapted from a supplied reference component. The physics, canvas ribbon,
// flip, hover tilt and foil strip are the reference's; the content, colours,
// fonts and images are this site's. Self-contained: its styles live in the
// CSS string below, so there is nothing to mirror in styles.css or the SCSS.
//
// Desktop (992px+): a fixed, click-through overlay hanging in the left slot
// the old profile card used. Below 992px: a block in normal page flow.

import React, { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";
import { smoothScrollTo } from "@/lib/smoothScroll";

const SITE_URL = "https://dev-vyas-portfolio.vercel.app";
const SITE_LABEL = "dev-vyas-portfolio.vercel.app";
const PILLARS = ["Research", "Craft", "Code"];

const SOCIALS = [
    { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/dev-vyas6/" },
    { label: "Instagram", icon: "instagram", href: "https://www.instagram.com/vyas.graphics/?hl=en" },
    { label: "Behance", icon: "behance", href: "https://www.behance.net/devvyas_graphics" },
    { label: "Email", icon: "gmail", href: `mailto:${profile.email}` },
];

const CSS = `
.idcl-root{
  --idcl-w:min(340px, calc(100vw - 40px));
  --idcl-h:clamp(540px, calc(100svh - 112px), 620px);
  --idcl-rope:56px;
  --idcl-ax:50%;
  position:relative;
  height:calc(var(--idcl-rope) + var(--idcl-h) + 64px);
  max-width:430px;
  margin:0 auto 24px;
  /* a swung card must never give a phone a sideways scroll */
  overflow-x:clip;
}
.idcl-root *{ box-sizing:border-box; }
.idcl-stage{ position:absolute; inset:0; pointer-events:none; }

@media (min-width: 992px){
  .idcl-root{
    --idcl-w:332px;
    --idcl-rope:clamp(56px, 10vh, 110px);
    --idcl-h:min(740px, calc(100vh - var(--idcl-rope) - 62px));
    --idcl-ax:192px;
    position:static; height:auto; max-width:none; margin:0; overflow:visible;
  }
  .idcl-stage{ position:fixed; }
}
@media (min-width: 1440px){
  .idcl-root{ --idcl-w:348px; --idcl-ax:200px; }
}
@media (min-width: 1600px){
  .idcl-root{ --idcl-ax:232px; }
}

.idcl-rope{ position:absolute; top:0; left:0; width:100%; height:100%; pointer-events:none; }

.idcl-rail{
  position:absolute; top:0; left:var(--idcl-ax); width:64px; height:6px;
  transform:translateX(-50%);
  background:linear-gradient(180deg, #3a3a3a, #1c1c1c);
  border-radius:0 0 4px 4px;
  box-shadow:0 2px 6px rgba(0,0,0,.5);
}

.idcl-card{
  position:absolute;
  left:calc(var(--idcl-ax) - var(--idcl-w) / 2);
  top:calc(var(--idcl-rope) + 6px);
  width:var(--idcl-w);
  height:var(--idcl-h);
  container-type:size;
  perspective:1400px;
  transform-origin:top center;
  cursor:grab; user-select:none; -webkit-user-select:none;
  /* vertical swipes still scroll the page on touch screens */
  touch-action:pan-y;
  /* the welcome screen switches the desktop chrome off with this property */
  pointer-events:var(--vg-chrome-pe, auto);
}
.idcl-card:active{ cursor:grabbing; }

.idcl-flipper{ position:relative; width:100%; height:100%; transform-style:preserve-3d; }

.idcl-face{
  position:absolute; inset:0; border-radius:24px;
  padding:14px 18px 14px;
  display:flex; flex-direction:column;
  backface-visibility:hidden; -webkit-backface-visibility:hidden;
  background:linear-gradient(165deg, #1d1d1d 0%, #0F0F0F 55%, #0c140f 100%);
  box-shadow:
    0 32px 60px -16px rgba(0,0,0,.7),
    0 10px 20px -8px rgba(0,0,0,.5),
    inset 0 1px 0 rgba(255,255,255,.12),
    inset 0 0 0 1px rgba(255,255,255,.1);
}
.idcl-face::before{
  content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none;
  background:
    linear-gradient(180deg, rgba(255,255,255,.06) 0%, transparent 24%),
    radial-gradient(rgba(255,255,255,.05) 1px, transparent 1.3px) 0 0/3px 3px;
  opacity:.7;
}
.idcl-face::after{
  content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none;
  background:radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,.35), transparent 45%);
  mix-blend-mode:overlay; opacity:0; transition:opacity .3s ease;
}
.idcl-card.idcl-hovering .idcl-face::after{ opacity:1; }
.idcl-back{ transform:rotateY(180deg); opacity:0; }
/* iOS Safari ignores backface-visibility on children with their own layer
   (the availability pill, the tick), so they showed through, mirrored.
   render() also fades out whichever face is turned away. */

.idcl-holo{
  position:absolute; top:18px; bottom:18px; right:6px; width:5px; border-radius:5px;
  background:repeating-linear-gradient(125deg, #00DE51 0%, #0b6b31 10%, #b8ffd1 20%, #00a83e 30%, #00DE51 40%);
  background-size:220% 220%;
  animation:idcl-foil 7s linear infinite;
  box-shadow:0 0 8px rgba(0,222,81,.35);
}
@keyframes idcl-foil{ to{ background-position:220% 0%; } }

.idcl-hole{ width:34px; height:9px; background:#000; border-radius:5px; margin:0 auto 10px; flex-shrink:0; box-shadow:inset 0 1px 2px rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.14); }

.idcl-header{ display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:12px; flex-shrink:0; }
.idcl-brand{ display:flex; align-items:center; gap:10px; min-width:0; }
.idcl-brand img{ width:34px; height:34px; object-fit:contain; }
.idcl-brand-text{ display:flex; flex-direction:column; }
.idcl-brand-text b{ font-family:"Apfel Grotezk","Inter",sans-serif; font-weight:500; font-size:15px; line-height:1.2; color:#fff; }
.idcl-brand-text span{ font-size:11px; line-height:1.35; color:rgba(255,255,255,.62); }
.idcl-pillars{ display:flex; flex-direction:column; align-items:flex-end; }
.idcl-pillars span{ font-size:9px; line-height:1.5; letter-spacing:.12em; text-transform:uppercase; color:rgba(255,255,255,.62); }
.idcl-pillars i{ width:18px; height:2px; background:#00DE51; margin-top:3px; }

.idcl-photo-wrap{ position:relative; flex:1 1 0; min-height:110px; margin-bottom:12px; }
.idcl-photo{
  position:absolute; inset:0; border-radius:14px; overflow:hidden;
  background:radial-gradient(circle at 50% 45%, rgba(0,222,81,.22), transparent 62%), #0F0F0F;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);
}
.idcl-photo img{ width:100%; height:100%; object-fit:cover; object-position:50% 14%; display:block; pointer-events:none; }
.idcl-photo::after{ content:""; position:absolute; left:0; right:0; bottom:0; height:34%; background:linear-gradient(to top, rgba(15,15,15,.9), transparent); }
.idcl-available{
  position:absolute; left:10px; bottom:10px; z-index:1;
  display:inline-flex; align-items:center; gap:8px; margin:0;
  padding:5px 11px; border-radius:999px;
  background:rgba(15,15,15,.78); border:1px solid rgba(255,255,255,.12);
  font-size:11.5px; font-weight:500; line-height:1.3; color:rgba(255,255,255,.9);
}
.idcl-verified{
  position:absolute; right:10px; bottom:10px; z-index:1; width:26px; height:26px; border-radius:50%;
  background:#00DE51; color:#0F0F0F;
  display:flex; align-items:center; justify-content:center;
  box-shadow:0 2px 6px rgba(0,0,0,.5), 0 0 0 3px #0F0F0F;
}
.idcl-verified svg{ width:13px; height:13px; }

/* one nowrap line, so "I'm " eats into the width left for the longest title */
.idcl-root .idcl-greeting{
  display:block; white-space:nowrap; margin:0 0 6px; flex-shrink:0;
  font-size:24px; font-weight:500; line-height:1.35; letter-spacing:-.02em;
  color:rgba(255,255,255,.88);
}
.idcl-root .idcl-greeting .cd-words-wrapper{ display:inline-block; vertical-align:top; margin-bottom:0; padding-bottom:0; }

.idcl-bio{ margin:0 0 12px; font-size:12.5px; line-height:1.55; color:rgba(255,255,255,.6); flex-shrink:0; }
.idcl-divider{ height:1px; background:rgba(255,255,255,.1); margin-bottom:12px; flex-shrink:0; }

.idcl-actions{ display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; flex-shrink:0; }
.idcl-actions .tf-btn-action{ flex-shrink:0; white-space:nowrap; }
.idcl-socials{ display:flex; gap:6px; margin:0; padding:0; list-style:none; }
.idcl-socials li{ display:flex; margin:0; }
.idcl-socials a{
  width:32px; height:32px; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.12);
  transition:border-color .15s ease, transform .15s ease;
}
.idcl-socials a:hover{ border-color:#00DE51; transform:translateY(-2px); }
.idcl-socials img{ width:16px; height:16px; }

.idcl-cvs{ display:flex; flex-wrap:wrap; justify-content:space-between; column-gap:8px; flex-shrink:0; }
.idcl-cvs a{ display:flex; align-items:center; gap:6px; padding:5px 0; font-size:12px; white-space:nowrap; color:rgba(255,255,255,.72); }
.idcl-cvs a:hover{ color:#00DE51; }

.idcl-footer{
  margin-top:10px; padding-top:10px; border-top:1px solid rgba(255,255,255,.1); flex-shrink:0;
  text-align:center; font-size:9.5px; line-height:1.4; letter-spacing:.14em; text-transform:uppercase;
  color:rgba(255,255,255,.6);
}
.idcl-footer i{ color:#00DE51; font-style:normal; margin:0 6px; }

.idcl-stripe{ height:38px; flex-shrink:0; background:repeating-linear-gradient(45deg, #000, #000 6px, #1f1f1f 6px, #1f1f1f 12px); border-radius:4px; margin-bottom:16px; }
.idcl-idnum{ display:flex; justify-content:space-between; gap:8px; margin:0 0 10px; font-size:12px; font-weight:600; color:rgba(255,255,255,.88); }
.idcl-idnum em{ font-style:normal; color:#00DE51; }
.idcl-barcode{ display:flex; align-items:flex-end; justify-content:space-between; height:40px; flex-shrink:0; background:#fff; border-radius:4px; padding:5px 10px 0; overflow:hidden; }
.idcl-barcode span{ background:#0F0F0F; }

.idcl-qr-block{ flex:1 1 0; min-height:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; padding:14px 0; }
.idcl-qr-block img{ width:min(168px, 100%); height:auto; aspect-ratio:1; min-height:0; flex-shrink:1; border-radius:8px; object-fit:contain; pointer-events:none; }
.idcl-scan{ margin:0; text-align:center; font-size:11px; line-height:1.5; color:rgba(255,255,255,.6); }
.idcl-scan b{ display:block; font-size:13px; color:rgba(255,255,255,.9); }
.idcl-scan a{ display:inline-block; padding:5px 0; color:#00DE51; }

.idcl-connect{ display:flex; align-items:center; justify-content:space-between; padding-top:12px; border-top:1px solid rgba(255,255,255,.1); flex-shrink:0; }
.idcl-connect > span{ font-size:10px; letter-spacing:.14em; text-transform:uppercase; color:rgba(255,255,255,.6); }

.idcl-sig{ margin-top:14px; flex-shrink:0; }
.idcl-script{ font-family:"EB Garamond", Georgia, serif; font-style:italic; font-size:30px; line-height:1.1; color:#fff; }
.idcl-sig small{ display:block; margin-top:4px; padding-top:6px; border-top:1px solid rgba(255,255,255,.1); font-size:9.5px; letter-spacing:.14em; text-transform:uppercase; color:rgba(255,255,255,.6); }

/* short screens: give the height back to the photo */
@container (max-height: 600px){
  .idcl-bio, .idcl-footer{ display:none; }
  .idcl-sig{ display:none; }
}

.idcl-root .idcl-flip{
  position:absolute; left:var(--idcl-ax); bottom:12px; transform:translateX(-50%);
  display:inline-flex; align-items:center; justify-content:center; gap:7px;
  min-height:32px; padding:6px 14px; border-radius:999px;
  background:rgba(15,15,15,.82); border:1px solid rgba(255,255,255,.14);
  color:rgba(255,255,255,.82); font-size:11.5px; line-height:1.3; white-space:nowrap;
  pointer-events:var(--vg-chrome-pe, auto);
}
.idcl-root .idcl-flip:hover{ border-color:#00DE51; color:#fff; }
.idcl-flip svg{ width:13px; height:13px; color:#00DE51; flex-shrink:0; }
.idcl-touch{ display:none; }
@media (hover: none){
  .idcl-mouse{ display:none; }
  .idcl-touch{ display:inline; }
}

@media (max-width: 359px){
  .idcl-face{ padding-left:14px; padding-right:14px; }
  .idcl-root .idcl-greeting{ font-size:20px; }
  .idcl-pillars{ display:none; }
  .idcl-actions .tf-btn-action .ic-wrap{ display:none; }
  .idcl-socials{ gap:4px; }
  .idcl-socials a{ width:29px; height:29px; }
  .idcl-cvs{ column-gap:4px; }
  .idcl-cvs a{ gap:4px; font-size:10.5px; }
}
@media (min-width: 992px) and (max-height: 760px){
  .idcl-root .idcl-greeting{ font-size:22px; }
}

@media (prefers-reduced-motion: reduce){
  .idcl-holo{ animation:none; }
  .idcl-face::after{ display:none; }
}
`;

function SocialLinks() {
    return (
        <ul className="idcl-socials">
            {SOCIALS.map((s) => (
                <li key={s.label}>
                    <a
                        href={s.href}
                        aria-label={s.label}
                        draggable={false}
                        {...(s.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/assets/images/social/${s.icon}.svg`} width={16} height={16} alt="" />
                    </a>
                </li>
            ))}
        </ul>
    );
}

export function IDCardLanyard() {
    const stageRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const railRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const flipperRef = useRef<HTMLDivElement>(null);
    const flippedRef = useRef(false);
    const wakeRef = useRef<() => void>(() => {});
    const [flipped, setFlipped] = useState(false);
    const [interacted, setInteracted] = useState(false);

    const flip = () => {
        flippedRef.current = !flippedRef.current;
        setFlipped(flippedRef.current);
        setInteracted(true);
        wakeRef.current();
    };
    // The physics effect runs once, so it reaches the current flip() by ref.
    const flipRef = useRef(flip);
    useEffect(() => {
        flipRef.current = flip;
    });

    useEffect(() => {
        const stage = stageRef.current;
        const canvas = canvasRef.current;
        const rail = railRef.current;
        const card = cardRef.current;
        const flipper = flipperRef.current;
        if (!stage || !canvas || !rail || !card || !flipper) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const NUM_POINTS = 13;
        const GRAVITY = 0.55;
        const FRICTION = 0.98;
        const CONSTRAINT_ITERATIONS = 24;
        const TAP_THRESHOLD = 6;
        const MAX_TILT = 6;
        const MAX_SWING = 0.7; // radians
        const STEP_MS = 1000 / 60;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const desktop = window.matchMedia("(min-width: 992px)");

        type Pt = { x: number; y: number; oldx: number; oldy: number };
        const anchor = { x: 0, y: 6 };
        const size = { w: 0, h: 0, dpr: 0 };
        let segment = 0;
        let points: Pt[] = [];

        let dragId: number | null = null;
        const grab = { x: 0, y: 0 }; // pointer position relative to the rope end
        let downPos = { x: 0, y: 0 };
        let pointer = { x: 0, y: 0 };
        const velocity = { x: 0, y: 0 };
        let mouse: { x: number; y: number } | null = null;

        let angle = 0;
        let flipCurrent = flippedRef.current ? 180 : 0;
        const tilt = { x: 0, y: 0 };

        let raf = 0;
        let lastTime = 0;
        let acc = 0;
        let stillSteps = 0;

        // Desktop rope length follows the viewport height; must match the
        // --idcl-rope clamp in the CSS above.
        const ropeLength = () =>
            desktop.matches ? Math.max(56, Math.min(110, window.innerHeight * 0.1)) : 56;

        function hang() {
            points = Array.from({ length: NUM_POINTS }, (_, i) => {
                const y = anchor.y + i * segment;
                return { x: anchor.x, y, oldx: anchor.x, oldy: y };
            });
            angle = 0;
        }

        // Re-measures the stage. Same-size resizes are ignored: phones fire
        // them every time the address bar slides in or out.
        function resize() {
            const w = stage!.clientWidth;
            const h = stage!.clientHeight;
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const x = rail!.offsetLeft;
            const seg = ropeLength() / (NUM_POINTS - 1);
            if (w === size.w && h === size.h && dpr === size.dpr && x === anchor.x && seg === segment) return;
            size.w = w;
            size.h = h;
            size.dpr = dpr;
            anchor.x = x;
            segment = seg;
            canvas!.width = Math.round(w * dpr);
            canvas!.height = Math.round(h * dpr);
            ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
            hang();
            dragId = null;
            wake();
        }

        function scenePos(e: PointerEvent) {
            const rect = stage!.getBoundingClientRect();
            return { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }

        function clampToScene(p: { x: number; y: number }) {
            const margin = 18;
            p.x = Math.max(margin, Math.min(size.w - margin, p.x));
            p.y = Math.max(anchor.y + 20, Math.min(size.h - 30, p.y));
            return p;
        }

        function stepPhysics() {
            const end = points.length - 1;
            for (let i = 1; i <= end; i++) {
                if (dragId !== null && i === end) continue;
                const p = points[i];
                const vx = (p.x - p.oldx) * FRICTION;
                const vy = (p.y - p.oldy) * FRICTION;
                p.oldx = p.x;
                p.oldy = p.y;
                p.x += vx;
                p.y += vy + GRAVITY;
            }
            if (dragId !== null) {
                points[end].x = pointer.x;
                points[end].y = pointer.y;
            }
            for (let iter = 0; iter < CONSTRAINT_ITERATIONS; iter++) {
                for (let i = 0; i < end; i++) {
                    const p1 = points[i];
                    const p2 = points[i + 1];
                    const dx = p2.x - p1.x;
                    const dy = p2.y - p1.y;
                    const dist = Math.hypot(dx, dy) || 0.0001;
                    const diff = (segment - dist) / dist;
                    const offX = dx * diff * 0.5;
                    const offY = dy * diff * 0.5;
                    if (i !== 0) {
                        p1.x -= offX;
                        p1.y -= offY;
                    }
                    if (!(dragId !== null && i + 1 === end)) {
                        p2.x += offX;
                        p2.y += offY;
                    }
                }
            }
            // Only the card end is kept on screen. Clamping the points near the
            // clip as well squashes them together and the ribbon collapses.
            clampToScene(points[end]);
        }

        function drawRope() {
            ctx!.clearRect(0, 0, size.w, size.h);

            function ribbon(style: string, width: number) {
                ctx!.beginPath();
                ctx!.moveTo(points[0].x, points[0].y);
                for (let i = 1; i < points.length - 1; i++) {
                    const midX = (points[i].x + points[i + 1].x) / 2;
                    const midY = (points[i].y + points[i + 1].y) / 2;
                    ctx!.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
                }
                const last = points[points.length - 1];
                ctx!.lineTo(last.x, last.y);
                ctx!.strokeStyle = style;
                ctx!.lineWidth = width;
                ctx!.lineCap = "round";
                ctx!.lineJoin = "round";
                ctx!.stroke();
            }

            ctx!.save();
            ctx!.translate(2, 4);
            ctx!.globalAlpha = 0.35;
            ribbon("#000000", 18);
            ctx!.restore();

            ribbon("#007a2d", 18);
            ribbon("#00DE51", 14.5);
            ribbon("rgba(255,255,255,0.28)", 2);

            const i = Math.floor(points.length * 0.5);
            const m = points[i];
            const prev = points[i - 1];
            const next = points[i + 1];
            ctx!.save();
            ctx!.translate(m.x, m.y);
            ctx!.rotate(Math.atan2(next.y - prev.y, next.x - prev.x) - Math.PI / 2);
            ctx!.fillStyle = "#0F0F0F";
            ctx!.font = "700 9px Inter, sans-serif";
            ctx!.textAlign = "center";
            ctx!.textBaseline = "middle";
            ctx!.fillText("DV", 0, 0);
            ctx!.restore();
        }

        function drawClip() {
            ctx!.save();
            ctx!.translate(anchor.x, anchor.y - 2);
            const g = ctx!.createLinearGradient(-11, -9, 11, 9);
            g.addColorStop(0, "#e7e9ec");
            g.addColorStop(0.35, "#aeb2b8");
            g.addColorStop(0.65, "#7c8087");
            g.addColorStop(1, "#4d5157");
            ctx!.fillStyle = g;
            ctx!.beginPath();
            ctx!.roundRect(-12, -9, 24, 16, 4);
            ctx!.fill();
            ctx!.strokeStyle = "rgba(0,0,0,.25)";
            ctx!.lineWidth = 1;
            ctx!.stroke();
            ctx!.fillStyle = "#3a3d42";
            ctx!.beginPath();
            ctx!.arc(0, 0, 2.2, 0, Math.PI * 2);
            ctx!.fill();
            ctx!.restore();
        }

        // Advances the swing angle, flip and tilt by one step. Returns true
        // while any of them is still visibly moving.
        function stepCard() {
            const last = points[points.length - 1];
            const prev = points[points.length - 2];
            const raw = Math.atan2(last.y - prev.y, last.x - prev.x) - Math.PI / 2;
            const wrapped = Math.atan2(Math.sin(raw), Math.cos(raw));
            const targetAngle = Math.max(-MAX_SWING, Math.min(MAX_SWING, wrapped));
            angle += (targetAngle - angle) * 0.3;

            const flipTarget = flippedRef.current ? 180 : 0;
            flipCurrent = reduceMotion.matches ? flipTarget : flipCurrent + (flipTarget - flipCurrent) * 0.16;

            const tiltTarget = { x: 0, y: 0 };
            const hovering = dragId === null && mouse !== null && !reduceMotion.matches;
            if (hovering && mouse) {
                const left = card!.offsetLeft;
                const top = card!.offsetTop;
                const halfW = card!.offsetWidth / 2;
                const halfH = card!.offsetHeight / 2;
                const dx = Math.max(-1, Math.min(1, (mouse.x - left - halfW) / halfW));
                const dy = Math.max(-1, Math.min(1, (mouse.y - top - halfH) / halfH));
                tiltTarget.x = -dy * MAX_TILT;
                tiltTarget.y = dx * MAX_TILT;
                card!.style.setProperty("--mx", ((dx + 1) / 2) * 100 + "%");
                card!.style.setProperty("--my", ((dy + 1) / 2) * 100 + "%");
            }
            card!.classList.toggle("idcl-hovering", hovering);
            tilt.x += (tiltTarget.x - tilt.x) * 0.12;
            tilt.y += (tiltTarget.y - tilt.y) * 0.12;

            return (
                Math.abs(targetAngle - angle) > 0.0005 ||
                Math.abs(flipTarget - flipCurrent) > 0.05 ||
                Math.abs(tiltTarget.x - tilt.x) > 0.02 ||
                Math.abs(tiltTarget.y - tilt.y) > 0.02
            );
        }

        const front = flipper.querySelector<HTMLElement>(".idcl-front");
        const back = flipper.querySelector<HTMLElement>(".idcl-back");

        function render() {
            drawRope();
            drawClip();
            const last = points[points.length - 1];
            card!.style.left = last.x - card!.offsetWidth / 2 + "px";
            card!.style.top = last.y + "px";
            card!.style.transform = `rotate(${angle}rad)`;
            flipper!.style.transform = `rotateY(${flipCurrent + tilt.y}deg) rotateX(${tilt.x}deg)`;
            // swap faces as the card passes edge-on
            const showBack = Math.cos(((flipCurrent + tilt.y) * Math.PI) / 180) < 0;
            if (front) front.style.opacity = showBack ? "0" : "1";
            if (back) back.style.opacity = showBack ? "1" : "0";
        }

        // The loop sleeps once everything has settled, so an untouched card
        // costs nothing. Fixed 60Hz steps keep the swing the same speed on
        // 120Hz screens.
        function loop(time: number) {
            acc += lastTime ? Math.min(64, time - lastTime) : STEP_MS;
            lastTime = time;
            while (acc >= STEP_MS) {
                acc -= STEP_MS;
                const before = points.map((p) => ({ x: p.x, y: p.y }));
                stepPhysics();
                const cardMoving = stepCard();
                const ropeMoving = points.some(
                    (p, i) => Math.abs(p.x - before[i].x) > 0.02 || Math.abs(p.y - before[i].y) > 0.02,
                );
                stillSteps = dragId === null && !cardMoving && !ropeMoving ? stillSteps + 1 : 0;
            }
            render();
            if (stillSteps > 20) {
                raf = 0;
                lastTime = 0;
                acc = 0;
                return;
            }
            raf = requestAnimationFrame(loop);
        }

        function wake() {
            stillSteps = 0;
            if (!raf) raf = requestAnimationFrame(loop);
        }
        wakeRef.current = wake;

        const onCardDown = (e: PointerEvent) => {
            // links and buttons on the card keep behaving as links and buttons
            if ((e.target as HTMLElement).closest("a, button")) return;
            if (e.button !== 0 || dragId !== null) return;
            e.preventDefault();
            dragId = e.pointerId;
            card.setPointerCapture(e.pointerId);
            const pos = scenePos(e);
            const end = points[points.length - 1];
            grab.x = pos.x - end.x;
            grab.y = pos.y - end.y;
            pointer = { x: end.x, y: end.y };
            downPos = pos;
            velocity.x = 0;
            velocity.y = 0;
            wake();
        };

        const onMove = (e: PointerEvent) => {
            const pos = scenePos(e);
            if (e.pointerType === "mouse") mouse = pos;
            if (e.pointerId === dragId) {
                // a tap must not nudge the card, so wait for real movement
                if (Math.hypot(pos.x - downPos.x, pos.y - downPos.y) < TAP_THRESHOLD) return;
                setInteracted(true);
                const next = clampToScene({ x: pos.x - grab.x, y: pos.y - grab.y });
                velocity.x = next.x - pointer.x;
                velocity.y = next.y - pointer.y;
                pointer = next;
                wake();
            } else if (e.pointerType === "mouse") {
                wake();
            }
        };

        const release = (throwIt: boolean) => {
            dragId = null;
            if (reduceMotion.matches) {
                hang();
            } else {
                const end = points[points.length - 1];
                const limit = (v: number) => Math.max(-40, Math.min(40, v));
                end.oldx = end.x - (throwIt ? limit(velocity.x) : 0);
                end.oldy = end.y - (throwIt ? limit(velocity.y) : 0);
                // A ribbon pushed dead straight up would stay folded on itself,
                // so lean it very slightly and let gravity open it out.
                if (Math.abs(end.x - anchor.x) < 4) {
                    points.forEach((p, i) => (p.x += i * 0.4));
                }
            }
            wake();
        };

        const onUp = (e: PointerEvent) => {
            if (e.pointerId !== dragId) return;
            const pos = scenePos(e);
            const tap = Math.hypot(pos.x - downPos.x, pos.y - downPos.y) < TAP_THRESHOLD;
            release(!tap);
            if (tap) flipRef.current();
        };

        // the browser took the gesture over to scroll the page
        const onCancel = (e: PointerEvent) => {
            if (e.pointerId === dragId) release(false);
        };

        const onPointerOut = (e: PointerEvent) => {
            // relatedTarget is null when the pointer leaves the window
            if (e.relatedTarget !== null) return;
            mouse = null;
            wake();
        };

        card.addEventListener("pointerdown", onCardDown);
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onCancel);
        window.addEventListener("resize", resize);
        document.addEventListener("pointerout", onPointerOut);
        const observer = new ResizeObserver(resize);
        observer.observe(stage);

        resize();

        return () => {
            cancelAnimationFrame(raf);
            raf = 0;
            wakeRef.current = () => {};
            observer.disconnect();
            card.removeEventListener("pointerdown", onCardDown);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("pointercancel", onCancel);
            window.removeEventListener("resize", resize);
            document.removeEventListener("pointerout", onPointerOut);
        };
    }, []);

    return (
        <div className="idcl-root">
            <style>{CSS}</style>

            <div className="idcl-stage" ref={stageRef}>
                <canvas className="idcl-rope" ref={canvasRef} aria-hidden="true" />
                <div className="idcl-rail" ref={railRef} aria-hidden="true" />

                <div className="idcl-card" ref={cardRef}>
                    <div className="idcl-flipper" ref={flipperRef}>
                        <div className="idcl-face idcl-front" inert={flipped}>
                            <div className="idcl-hole" aria-hidden="true" />
                            <div className="idcl-holo" aria-hidden="true" />

                            <div className="idcl-header">
                                <div className="idcl-brand">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src="/assets/images/logo/dv-logo-source.png" width={34} height={34} alt="" draggable={false} />
                                    <div className="idcl-brand-text">
                                        <b>{profile.fullName}</b>
                                        <span>{profile.duty}</span>
                                    </div>
                                </div>
                                <div className="idcl-pillars">
                                    {PILLARS.map((p) => (
                                        <span key={p}>{p}</span>
                                    ))}
                                    <i />
                                </div>
                            </div>

                            <div className="idcl-photo-wrap">
                                <div className="idcl-photo">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src="/assets/images/avatar/avatar.webp"
                                        width={468}
                                        height={856}
                                        alt={profile.fullName}
                                        fetchPriority="high"
                                        decoding="async"
                                        draggable={false}
                                    />
                                </div>
                                <p className="idcl-available avaiable-dot">
                                    <span className="dot" />
                                    <span>{profile.availability}</span>
                                </p>
                                <span className="idcl-verified" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 12l5 5L20 6" />
                                    </svg>
                                </span>
                            </div>

                            {/* A <p>, not a heading: it rewrites itself every few
                                seconds. useHeadlineRotate drives the words. */}
                            <p className="idcl-greeting animationtext clip">
                                I&apos;m{" "}
                                <span className="cd-words-wrapper">
                                    {profile.rotatingNames.map((name, i) => (
                                        <span key={name} className={`item-text ${i === 0 ? "is-visible" : "is-hidden"}`}>
                                            {name}
                                        </span>
                                    ))}
                                </span>
                            </p>
                            <p className="idcl-bio">{profile.introBio}</p>
                            <div className="idcl-divider" />

                            <div className="idcl-actions">
                                <a
                                    href="#contact"
                                    className="tf-btn-action"
                                    draggable={false}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        smoothScrollTo("#contact", { pushHistory: "#contact" });
                                    }}
                                >
                                    <span className="ic-wrap"><i className="icon icon-arrow-right-top" /></span>
                                    <span className="text text-body-3 letter-space--05 fw-medium">Let&apos;s talk</span>
                                    <span className="ic-wrap"><i className="icon icon-arrow-right-top" /></span>
                                </a>
                                <SocialLinks />
                            </div>

                            <div className="idcl-cvs">
                                {profile.cvs.map((cv) => (
                                    <a key={cv.href} href={cv.href} title={cv.title} type="application/pdf" target="_blank" rel="noopener noreferrer" className="action-down" draggable={false}>
                                        <i className="icon icon-download" />
                                        <span>{cv.short}</span>
                                    </a>
                                ))}
                            </div>

                            <div className="idcl-footer">
                                {profile.location}<i>·</i>UK &amp; remote roles
                            </div>
                        </div>

                        <div className="idcl-face idcl-back" inert={!flipped}>
                            <div className="idcl-hole" aria-hidden="true" />
                            <div className="idcl-holo" aria-hidden="true" />
                            <div className="idcl-stripe" aria-hidden="true" />

                            <p className="idcl-idnum">
                                <span>{profile.location}</span>
                                <em>{profile.availability}</em>
                            </p>
                            <div className="idcl-barcode" aria-hidden="true">
                                {Array.from({ length: 44 }, (_, i) => (
                                    <span key={i} style={{ width: 1 + ((i * 7) % 3), height: (i * 37) % 100 > 40 ? "100%" : "78%" }} />
                                ))}
                            </div>

                            <div className="idcl-qr-block">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src="/assets/images/item/qr-portfolio.svg" width={168} height={168} alt="QR code linking to this portfolio" draggable={false} />
                                <p className="idcl-scan">
                                    <b>Scan for portfolio</b>
                                    <a href={SITE_URL} draggable={false}>{SITE_LABEL}</a>
                                </p>
                            </div>

                            <div className="idcl-connect">
                                <span>Connect</span>
                                <SocialLinks />
                            </div>

                            <div className="idcl-sig">
                                <div className="idcl-script">{profile.fullName}</div>
                                <small>Signature</small>
                            </div>
                        </div>
                    </div>
                </div>

                <button type="button" className="idcl-flip" onClick={flip} aria-pressed={flipped}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 3v18M7 8l-4 4 4 4M17 8l4 4-4 4" />
                    </svg>
                    {interacted ? (
                        "Flip card"
                    ) : (
                        <span>
                            Drag to swing · <span className="idcl-mouse">Click</span>
                            <span className="idcl-touch">Tap</span> to flip
                        </span>
                    )}
                </button>
            </div>
        </div>
    );
}

export default IDCardLanyard;
