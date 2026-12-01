"use client";

import { useRef, useState, useCallback, useEffect } from "react";

// Drag (or tap-and-drag on touch) to reveal how much of the "after" image
// shows through. Pointer Events cover mouse + touch + pen in one listener
// set, so no separate touch handling is needed.
export function BeforeAfterSlider({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  aspectRatio = "900 / 1643",
  maxWidth = "380px",
}: {
  before: string;
  after: string;
  beforeLabel?: string;
  afterLabel?: string;
  aspectRatio?: string;
  maxWidth?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50); // percent
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      updateFromClientX(e.clientX);
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [updateFromClientX]);

  return (
    <div style={{ maxWidth, margin: "0 auto" }}>
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        updateFromClientX(e.clientX);
      }}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio,
        borderRadius: "16px",
        overflow: "hidden",
        cursor: "ew-resize",
        userSelect: "none",
        touchAction: "pan-y",
        background: "#0a0a0a",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt={afterLabel} draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }} />
      {/* Clipped via clip-path rather than a width-resizing wrapper + a
          compensating oversized inner image. The old approach changed
          `width` on every pointermove during an active drag - a layout-
          triggering property, forcing the browser to reflow on every
          frame of the drag. clip-path is GPU-composited: the image
          renders at its natural full size once, and only the visible
          mask updates per frame, no layout recalculation involved. This
          is the single most interactive, drag-heavy element on the page,
          so it's exactly where that cost was most perceptible. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={before}
        alt={beforeLabel}
        draggable={false}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          pointerEvents: "none",
          clipPath: `inset(0 ${100 - position}% 0 0)`,
          willChange: "clip-path",
        }}
      />

      {/* labels */}
      <span style={{
        position: "absolute", top: "10px", left: "10px",
        fontSize: "10px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase",
        padding: "4px 10px", borderRadius: "100px",
        background: "rgba(10,10,10,0.82)", color: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
        opacity: position > 12 ? 1 : 0, transition: "opacity 0.2s ease",
        whiteSpace: "nowrap",
      }}>
        {beforeLabel}
      </span>
      <span style={{
        position: "absolute", top: "10px", right: "10px",
        fontSize: "10px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase",
        padding: "4px 10px", borderRadius: "100px",
        background: "rgba(10,10,10,0.82)", color: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
        opacity: position < 88 ? 1 : 0, transition: "opacity 0.2s ease",
        whiteSpace: "nowrap",
      }}>
        {afterLabel}
      </span>

      {/* drag handle, also a keyboard slider */}
      <div
        className="vg-ba-handle"
        role="slider"
        tabIndex={0}
        aria-label={`Compare ${beforeLabel} with ${afterLabel}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        aria-valuetext={`${Math.round(position)}% ${beforeLabel}`}
        onKeyDown={(e) => {
          const steps: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, Home: -100, End: 100 };
          if (!(e.key in steps)) return;
          e.preventDefault();
          setPosition((p) => Math.min(100, Math.max(0, p + steps[e.key])));
        }}
        style={{
        position: "absolute", top: 0, bottom: 0, left: `${position}%`,
        width: "3px", background: "#00DE51",
        transform: "translateX(-1.5px)", pointerEvents: "none",
        boxShadow: "0 0 12px rgba(0,222,81,0.6)",
      }}>
        <div style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: "36px", height: "36px", borderRadius: "50%",
          background: "#00DE51",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 2px 12px rgba(0,0,0,0.4)",
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M5 3L1 8L5 13M11 3L15 8L11 13" stroke="#0a0a0a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
    </div>
  );
}
