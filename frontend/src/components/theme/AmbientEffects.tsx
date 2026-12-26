"use client";

import { useEffect, useRef, useState } from "react";

const PARTICLES = [
  { left: "12%", top: "22%", size: 4, delay: "0s", duration: "13s" },
  { left: "28%", top: "68%", size: 3, delay: "-4s", duration: "15s" },
  { left: "48%", top: "18%", size: 5, delay: "-7s", duration: "17s" },
  { left: "66%", top: "54%", size: 3, delay: "-2s", duration: "14s" },
  { left: "82%", top: "28%", size: 4, delay: "-9s", duration: "16s" },
  { left: "90%", top: "76%", size: 3, delay: "-5s", duration: "12s" },
];

export function AmbientEffects() {
  const [enableCursor, setEnableCursor] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    setEnableCursor(true);
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
      setVisible(true);

      const el = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        el?.closest("a, button, [role='button'], input, select, textarea, article")
      );
      setHovering(isInteractive);
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      ring.current.x += (target.current.x - ring.current.x) * 0.18;
      ring.current.y += (target.current.y - ring.current.y) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.current.x}px, ${target.current.y}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.current.x}px, ${ring.current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        {/* Subtle ambient gradient orbs */}
        <div className="bp-ambient-orb absolute -left-32 -top-32 h-96 w-96 rounded-full bg-bp-blue/15 blur-3xl" />
        <div
          className="bp-ambient-orb absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-bp-violet/15 blur-3xl"
          style={{ animationDelay: "-9s" }}
        />

        {/* Flowing background waves */}
        <svg
          className="bp-wave absolute bottom-0 left-0 h-64 w-[110%] opacity-45 dark:opacity-35"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="bpWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          fill="url(#bpWaveGrad)"
          d="M0,224L60,213.3C120,203,240,181,360,186.7C480,192,600,224,720,229.3C840,235,960,213,1080,192C1200,171,1320,149,1380,138.7L1440,128L1440,320L0,320Z"
        />
      </svg>

      {/* Soft floating particles */}
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="bp-particle absolute rounded-full bg-bp-blue/60"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
      </div>

      {/* Custom smooth-follow cursor (desktop fine-pointer only, above all content) */}
      {enableCursor && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]">
          <div
            ref={ringRef}
            className={`fixed left-0 top-0 -ml-4 -mt-4 rounded-full border transition-[width,height,margin,border-color,opacity] duration-200 ${
              visible ? "opacity-100" : "opacity-0"
            } ${
              hovering
                ? "h-10 w-10 -ml-5 -mt-5 border-bp-blue/80 bg-bp-blue/15"
                : "h-8 w-8 border-bp-blue/50"
            }`}
          />
          <div
            ref={dotRef}
            className={`fixed left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-bp-blue transition-opacity duration-150 ${
              visible ? "opacity-95" : "opacity-0"
            }`}
          />
        </div>
      )}
    </>
  );
}
