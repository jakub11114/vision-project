"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface PixelTimeCapsuleProps {
  size?: "sm" | "md";
}

export function PixelTimeCapsule({ size = "md" }: PixelTimeCapsuleProps) {
  const prefersReducedMotion = useReducedMotion();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % 4);
    }, 320);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  const width = size === "sm" ? 36 : 45;
  const height = size === "sm" ? 43 : 54;

  return (
    <motion.div
      animate={prefersReducedMotion === true ? undefined : { y: [-2, 2, -2] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      className="relative flex shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute inset-1 rounded-full bg-emerald-400/20 blur-md" />

      <svg
        width={width}
        height={height}
        viewBox="0 0 15 18"
        shapeRendering="crispEdges"
        className="relative drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]"
      >
        {/* Górna stalowa kopuła kapsuły czasu */}
        <rect x="5" y="0" width="5" height="1" fill="#94A3B8" />
        <rect x="4" y="1" width="7" height="1" fill="#CBD5E1" />
        <rect
          x="7"
          y="1"
          width="1"
          height="1"
          fill={frame % 2 === 0 ? "#4ADE80" : "#065F46"}
        />
        <rect x="3" y="2" width="9" height="1" fill="#64748B" />
        <rect x="2" y="3" width="11" height="1" fill="#475569" />
        <rect x="3" y="3" width="2" height="1" fill="#CBD5E1" />
        <rect x="10" y="3" width="2" height="1" fill="#334155" />

        {/* Szklana komora */}
        <rect x="3" y="4" width="1" height="10" fill="#64748B" />
        <rect x="11" y="4" width="1" height="10" fill="#475569" />
        <rect x="4" y="4" width="7" height="10" fill="#04241B" />

        {/* Odblask szkła */}
        <rect x="5" y="5" width="1" height="4" fill="#065F46" />
        <rect x="5" y="5" width="1" height="2" fill="#34D399" opacity="0.55" />

        {/* Rdzeń energii czasu */}
        <rect x="6" y="5" width="3" height="1" fill="#10B981" />
        <rect x="7" y="6" width="1" height="1" fill="#4ADE80" />

        {frame === 0 && (
          <>
            <rect x="6" y="6" width="3" height="1" fill="#34D399" />
            <rect x="7" y="7" width="1" height="1" fill="#ECFDF5" />
            <rect x="7" y="9" width="1" height="1" fill="#4ADE80" />
            <rect x="6" y="12" width="3" height="1" fill="#10B981" />
            <rect x="5" y="13" width="5" height="1" fill="#059669" />
          </>
        )}
        {frame === 1 && (
          <>
            <rect x="6" y="6" width="3" height="1" fill="#10B981" />
            <rect x="7" y="8" width="1" height="1" fill="#ECFDF5" />
            <rect x="7" y="10" width="1" height="1" fill="#4ADE80" />
            <rect x="6" y="12" width="3" height="1" fill="#34D399" />
            <rect x="5" y="13" width="5" height="1" fill="#10B981" />
          </>
        )}
        {frame === 2 && (
          <>
            <rect x="7" y="6" width="1" height="1" fill="#34D399" />
            <rect x="7" y="9" width="1" height="1" fill="#ECFDF5" />
            <rect x="7" y="11" width="1" height="1" fill="#4ADE80" />
            <rect x="6" y="12" width="3" height="1" fill="#4ADE80" />
            <rect x="5" y="13" width="5" height="1" fill="#10B981" />
          </>
        )}
        {frame === 3 && (
          <>
            <rect x="6" y="5" width="3" height="1" fill="#4ADE80" />
            <rect x="7" y="7" width="1" height="1" fill="#4ADE80" />
            <rect x="7" y="10" width="1" height="1" fill="#ECFDF5" />
            <rect x="6" y="12" width="3" height="1" fill="#34D399" />
            <rect x="5" y="13" width="5" height="1" fill="#059669" />
          </>
        )}

        {/* Dolna stalowa podstawa */}
        <rect x="2" y="14" width="11" height="1" fill="#475569" />
        <rect x="3" y="14" width="2" height="1" fill="#CBD5E1" />
        <rect x="3" y="15" width="9" height="1" fill="#64748B" />
        <rect x="4" y="16" width="7" height="1" fill="#94A3B8" />
        <rect x="5" y="17" width="5" height="1" fill="#475569" />
      </svg>
    </motion.div>
  );
}
