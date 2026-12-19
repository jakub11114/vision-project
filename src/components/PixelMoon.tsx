"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export function PixelMoon() {
  const prefersReducedMotion = useReducedMotion();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % 4);
    }, 450);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  return (
    <motion.div
      animate={prefersReducedMotion === true ? undefined : { y: [-1.5, 1.5, -1.5] }}
      transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      className="relative flex shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      {/* Delikatna srebrno-szmaragdowa poświata księżyca */}
      <div className="pointer-events-none absolute inset-0 rounded-full bg-emerald-400/20 blur-md" />

      <svg
        width="48"
        height="48"
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="relative drop-shadow-[0_0_12px_rgba(52,211,153,0.5)]"
      >
        {/* Półksiężyc pikselowy (srebro + szmaragdowy blask na wewnętrznej krawędzi) */}
        <rect x="6" y="1" width="4" height="1" fill="#E2E8F0" />
        <rect x="4" y="2" width="4" height="1" fill="#F1F5F9" />
        <rect x="8" y="2" width="1" height="1" fill="#6EE7B7" />

        <rect x="3" y="3" width="3" height="1" fill="#E2E8F0" />
        <rect x="6" y="3" width="1" height="1" fill="#34D399" />

        <rect x="2" y="4" width="3" height="1" fill="#CBD5E1" />
        <rect x="5" y="4" width="1" height="1" fill="#6EE7B7" />

        <rect x="2" y="5" width="3" height="1" fill="#E2E8F0" />
        <rect x="3" y="5" width="1" height="1" fill="#94A3B8" />

        <rect x="1" y="6" width="3" height="4" fill="#CBD5E1" />
        <rect x="2" y="6" width="1" height="1" fill="#E2E8F0" />
        <rect x="4" y="6" width="1" height="4" fill="#34D399" />
        {/* Subtelne pikselowe kratery */}
        <rect x="2" y="8" width="1" height="1" fill="#64748B" />
        <rect x="3" y="9" width="1" height="1" fill="#94A3B8" />

        <rect x="2" y="10" width="3" height="1" fill="#CBD5E1" />
        <rect x="5" y="10" width="1" height="1" fill="#6EE7B7" />

        <rect x="2" y="11" width="3" height="1" fill="#94A3B8" />
        <rect x="5" y="11" width="1" height="1" fill="#34D399" />

        <rect x="3" y="12" width="4" height="1" fill="#CBD5E1" />
        <rect x="7" y="12" width="1" height="1" fill="#6EE7B7" />

        <rect x="4" y="13" width="5" height="1" fill="#E2E8F0" />
        <rect x="9" y="13" width="2" height="1" fill="#34D399" />

        <rect x="6" y="14" width="5" height="1" fill="#94A3B8" />
        <rect x="11" y="13" width="1" height="1" fill="#A7F3D0" />

        {/* Mrugające gwiazdki obok półksiężyca (4 klatki) */}
        <rect
          x="11"
          y="4"
          width="1"
          height="1"
          fill={frame % 2 === 0 ? "#ECFDF5" : "#34D399"}
        />
        {frame === 0 && (
          <>
            <rect x="11" y="3" width="1" height="1" fill="#6EE7B7" />
            <rect x="11" y="5" width="1" height="1" fill="#6EE7B7" />
            <rect x="10" y="4" width="1" height="1" fill="#6EE7B7" />
            <rect x="12" y="4" width="1" height="1" fill="#6EE7B7" />
          </>
        )}
        <rect
          x="13"
          y="8"
          width="1"
          height="1"
          fill={frame === 2 ? "#FFFFFF" : "#6EE7B7"}
          opacity={frame === 1 ? 0.35 : 0.95}
        />
        <rect
          x="9"
          y="8"
          width="1"
          height="1"
          fill="#CBD5E1"
          opacity={frame === 3 ? 0.95 : 0.3}
        />
      </svg>
    </motion.div>
  );
}
