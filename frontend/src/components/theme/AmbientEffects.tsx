"use client";

import { useEffect, useState } from "react";

export function AmbientEffects() {
  const [pos, setPos] = useState({ x: -999, y: -999 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Subtle animated background orbs */}
      <div className="bp-ambient-orb absolute -left-32 -top-32 h-96 w-96 rounded-full bg-bp-blue/10 blur-3xl" />
      <div
        className="bp-ambient-orb absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-bp-violet/10 blur-3xl"
        style={{ animationDelay: "-9s" }}
      />
      {/* Pointer-following radial glow */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(520px circle at ${pos.x}px ${pos.y}px, rgba(59, 130, 246, 0.08), transparent 65%)`,
        }}
      />
    </div>
  );
}

