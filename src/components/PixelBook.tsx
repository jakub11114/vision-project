"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface PixelBookProps {
  size?: "sm" | "md";
}

export function PixelBook({ size = "md" }: PixelBookProps) {
  const prefersReducedMotion = useReducedMotion();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % 4);
    }, 320);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  const width = size === "sm" ? 45 : 51;
  const height = size === "sm" ? 42 : 48;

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
        viewBox="0 0 17 16"
        shapeRendering="crispEdges"
        className="relative drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]"
      >
        {/* Unoszące się pikselowe iskierki wiedzy nad otwartą księgą (4 klatki) */}
        {frame === 0 && (
          <>
            <rect x="8" y="2" width="1" height="1" fill="#4ADE80" />
            <rect x="5" y="3" width="1" height="1" fill="#A7F3D0" />
            <rect x="12" y="1" width="1" height="1" fill="#34D399" />
          </>
        )}
        {frame === 1 && (
          <>
            <rect x="8" y="1" width="1" height="1" fill="#ECFDF5" />
            <rect x="5" y="2" width="1" height="1" fill="#4ADE80" />
            <rect x="11" y="3" width="1" height="1" fill="#34D399" />
          </>
        )}
        {frame === 2 && (
          <>
            <rect x="8" y="0" width="1" height="1" fill="#34D399" />
            <rect x="6" y="1" width="1" height="1" fill="#A7F3D0" />
            <rect x="11" y="2" width="1" height="1" fill="#ECFDF5" />
          </>
        )}
        {frame === 3 && (
          <>
            <rect x="7" y="2" width="1" height="1" fill="#4ADE80" />
            <rect x="10" y="1" width="1" height="1" fill="#A7F3D0" />
            <rect x="12" y="3" width="1" height="1" fill="#10B981" />
          </>
        )}

        {/* Górne krawędzie otwartych stron */}
        <rect x="3" y="4" width="4" height="1" fill="#E2E8F0" />
        <rect x="10" y="4" width="4" height="1" fill="#E2E8F0" />

        {/* Szmaragdowa okładka (lewa i prawa strona) */}
        <rect x="1" y="5" width="1" height="7" fill="#059669" />
        <rect x="15" y="5" width="1" height="7" fill="#059669" />
        <rect x="2" y="5" width="1" height="6" fill="#94A3B8" />
        <rect x="14" y="5" width="1" height="6" fill="#94A3B8" />

        {/* Otwarte strony księgi */}
        <rect x="3" y="5" width="4" height="5" fill="#CBD5E1" />
        <rect x="7" y="5" width="1" height="5" fill="#94A3B8" />
        <rect x="9" y="5" width="1" height="5" fill="#94A3B8" />
        <rect x="10" y="5" width="4" height="5" fill="#CBD5E1" />
        <rect x="3" y="5" width="3" height="1" fill="#F1F5F9" />
        <rect x="11" y="5" width="3" height="1" fill="#F1F5F9" />

        {/* Świecące szmaragdowe runy / wersy tekstu na stronach */}
        <rect
          x="4"
          y="6"
          width="2"
          height="1"
          fill={frame % 2 === 0 ? "#10B981" : "#34D399"}
        />
        <rect
          x="11"
          y="6"
          width="2"
          height="1"
          fill={frame % 2 === 1 ? "#10B981" : "#34D399"}
        />
        <rect x="4" y="8" width="3" height="1" fill="#047857" />
        <rect x="10" y="8" width="3" height="1" fill="#047857" />
        <rect
          x="5"
          y="7"
          width="1"
          height="1"
          fill={frame === 1 ? "#4ADE80" : "#059669"}
        />
        <rect
          x="11"
          y="7"
          width="1"
          height="1"
          fill={frame === 3 ? "#4ADE80" : "#059669"}
        />

        {/* Środkowe zgięcie / grzbiet stron */}
        <rect x="8" y="6" width="1" height="5" fill="#475569" />

        {/* Dolne krawędzie stron */}
        <rect x="3" y="10" width="5" height="1" fill="#94A3B8" />
        <rect x="9" y="10" width="5" height="1" fill="#94A3B8" />

        {/* Dolna szmaragdowo-stalowa oprawa i klejnot grzbietu */}
        <rect x="2" y="11" width="5" height="1" fill="#047857" />
        <rect x="10" y="11" width="5" height="1" fill="#047857" />
        <rect x="7" y="11" width="1" height="1" fill="#CBD5E1" />
        <rect
          x="8"
          y="11"
          width="1"
          height="1"
          fill={frame % 2 === 0 ? "#4ADE80" : "#FBBF24"}
        />
        <rect x="9" y="11" width="1" height="1" fill="#CBD5E1" />

        {/* Stalowe narożniki i podstawa księgi */}
        <rect x="2" y="11" width="1" height="1" fill="#CBD5E1" />
        <rect x="14" y="11" width="1" height="1" fill="#CBD5E1" />
        <rect x="3" y="12" width="4" height="1" fill="#064E3B" />
        <rect x="10" y="12" width="4" height="1" fill="#064E3B" />
        <rect x="7" y="12" width="3" height="1" fill="#64748B" />
        <rect x="6" y="13" width="5" height="1" fill="#475569" />
      </svg>
    </motion.div>
  );
}
