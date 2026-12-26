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
        {/* Ambient radial depth glows so glass cards refract rich color across the entire viewport */}
        <div className="bp-ambient-orb absolute -left-32 -top-32 h-[30rem] w-[30rem] rounded-full bg-blue-500/25 blur-[110px]" />
        <div
          className="bp-ambient-orb absolute right-[10%] top-[18%] h-[26rem] w-[26rem] rounded-full bg-cyan-400/18 blur-[110px]"
          style={{ animationDelay: "-6s" }}
        />
        <div
          className="bp-ambient-orb absolute -bottom-32 -right-24 h-[32rem] w-[32rem] rounded-full bg-violet-500/25 blur-[120px]"
          style={{ animationDelay: "-12s" }}
        />
        <div
          className="bp-ambient-orb absolute bottom-[22%] left-[24%] h-[22rem] w-[22rem] rounded-full bg-indigo-500/20 blur-[100px]"
          style={{ animationDelay: "-9s" }}
        />

        {/* Layer 1: Back wave (Indigo -> Violet -> Blue) */}
        <div className="bp-wave-layer-1 absolute bottom-0 left-0 h-[52vh] min-h-[280px] w-[200%] opacity-65 dark:opacity-55">
          <svg
            className="h-full w-full"
            viewBox="0 0 2880 320"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="bpWaveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.45" />
                <stop offset="25%" stopColor="#7c3aed" stopOpacity="0.38" />
                <stop offset="50%" stopColor="#2563eb" stopOpacity="0.45" />
                <stop offset="75%" stopColor="#7c3aed" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.45" />
              </linearGradient>
            </defs>
            <path
              fill="url(#bpWaveGrad1)"
              d="M0,160C180,90,360,230,540,160C720,90,900,230,1080,160C1260,90,1440,230,1440,160C1620,90,1800,230,1980,160C2160,90,2340,230,2520,160C2700,90,2880,230,2880,160L2880,320L0,320Z"
            />
          </svg>
        </div>

        {/* Layer 2: Mid wave (Blue -> Cyan -> Indigo) */}
        <div className="bp-wave-layer-2 absolute bottom-0 left-0 h-[40vh] min-h-[220px] w-[200%] opacity-75 dark:opacity-65">
          <svg
            className="h-full w-full"
            viewBox="0 0 2880 320"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="bpWaveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.42" />
                <stop offset="25%" stopColor="#06b6d4" stopOpacity="0.36" />
                <stop offset="50%" stopColor="#6366f1" stopOpacity="0.42" />
                <stop offset="75%" stopColor="#06b6d4" stopOpacity="0.36" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.42" />
              </linearGradient>
            </defs>
            <path
              fill="url(#bpWaveGrad2)"
              d="M0,192C240,128,480,256,720,192C960,128,1200,256,1440,192C1680,128,1920,256,2160,192C2400,128,2640,256,2880,192L2880,320L0,320Z"
            />
          </svg>
        </div>

        {/* Layer 3: Front glowing wave (Cyan -> Blue -> Violet) */}
        <div className="bp-wave-layer-3 absolute bottom-0 left-0 h-[28vh] min-h-[160px] w-[200%] opacity-85 dark:opacity-75">
          <svg
            className="h-full w-full drop-shadow-[0_-10px_28px_rgba(34,211,238,0.22)]"
            viewBox="0 0 2880 320"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="bpWaveGrad3" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.45" />
                <stop offset="25%" stopColor="#3b82f6" stopOpacity="0.48" />
                <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.42" />
                <stop offset="75%" stopColor="#3b82f6" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.45" />
              </linearGradient>
            </defs>
            <path
              fill="url(#bpWaveGrad3)"
              d="M0,224C160,170,320,268,480,218C640,168,800,264,960,216C1120,168,1280,264,1440,224C1600,170,1760,268,1920,218C2080,168,2240,264,2400,216C2560,168,2720,264,2880,224L2880,320L0,320Z"
            />
          </svg>
        </div>

        {/* Soft floating particles */}
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="bp-particle absolute rounded-full bg-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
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
