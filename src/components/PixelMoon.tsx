"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface PixelMoonBodyProps {
  isActive?: boolean;
  children?: React.ReactNode;
}

export function PixelMoonBody({ isActive = false, children }: PixelMoonBodyProps) {
  const prefersReducedMotion = useReducedMotion();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % 4);
    }, 520);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  return (
    <motion.div
      animate={prefersReducedMotion === true ? undefined : { y: [-2, 2, -2] }}
      transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
      className="relative flex h-32 w-32 items-center justify-center sm:h-36 sm:w-36"
    >
      {/* Poświata księżyca */}
      <div
        className={`pointer-events-none absolute inset-2 rounded-full blur-xl transition-all duration-300 ${
          isActive ? "bg-emerald-400/35 scale-110" : "bg-emerald-400/18"
        }`}
      />

      {/* Pikselowy księżyc (tarcza z jasnym srebrno-szmaragdowym sierpem i kraterami) */}
      <svg
        viewBox="0 0 28 28"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={`h-full w-full transition-all duration-300 ${
          isActive
            ? "drop-shadow-[0_0_20px_rgba(52,211,153,0.7)]"
            : "drop-shadow-[0_0_14px_rgba(148,163,184,0.35)] group-hover:drop-shadow-[0_0_18px_rgba(52,211,153,0.55)]"
        }`}
      >
        {/* Ciemna pikselowa tarcza księżyca (idealne tło dla napisu TERMINY) */}
        <rect x="10" y="2" width="8" height="1" fill="#1E2B26" />
        <rect x="7" y="3" width="14" height="1" fill="#182420" />
        <rect x="6" y="4" width="16" height="1" fill="#131E1A" />
        <rect x="5" y="5" width="18" height="1" fill="#111B17" />
        <rect x="4" y="6" width="20" height="2" fill="#0F1815" />
        <rect x="3" y="8" width="22" height="2" fill="#0D1512" />
        <rect x="2" y="10" width="24" height="8" fill="#0C1411" />
        <rect x="3" y="18" width="22" height="2" fill="#0D1512" />
        <rect x="4" y="20" width="20" height="2" fill="#0F1815" />
        <rect x="5" y="22" width="18" height="1" fill="#111B17" />
        <rect x="6" y="23" width="16" height="1" fill="#14201C" />
        <rect x="7" y="24" width="14" height="1" fill="#192822" />
        <rect x="10" y="25" width="8" height="1" fill="#20332C" />

        {/* Jasny srebrno-szmaragdowy sierp księżyca (lewa i górno-dolna krawędź) */}
        <rect x="10" y="2" width="6" height="1" fill="#CBD5E1" />
        <rect x="16" y="2" width="2" height="1" fill="#34D399" />

        <rect x="7" y="3" width="6" height="1" fill="#E2E8F0" />
        <rect x="13" y="3" width="2" height="1" fill="#6EE7B7" />

        <rect x="6" y="4" width="4" height="1" fill="#F1F5F9" />
        <rect x="10" y="4" width="2" height="1" fill="#34D399" />

        <rect x="5" y="5" width="3" height="1" fill="#E2E8F0" />
        <rect x="8" y="5" width="1" height="1" fill="#6EE7B7" />

        <rect x="4" y="6" width="3" height="2" fill="#CBD5E1" />
        <rect x="7" y="6" width="1" height="1" fill="#34D399" />

        <rect x="3" y="8" width="3" height="2" fill="#E2E8F0" />
        <rect x="6" y="8" width="1" height="2" fill="#10B981" />

        <rect x="2" y="10" width="3" height="8" fill="#CBD5E1" />
        <rect x="3" y="10" width="1" height="5" fill="#F1F5F9" />
        <rect x="5" y="10" width="1" height="8" fill="#34D399" />

        <rect x="3" y="18" width="3" height="2" fill="#CBD5E1" />
        <rect x="6" y="18" width="1" height="2" fill="#10B981" />

        <rect x="4" y="20" width="3" height="2" fill="#94A3B8" />
        <rect x="7" y="21" width="1" height="1" fill="#34D399" />

        <rect x="5" y="22" width="4" height="1" fill="#CBD5E1" />
        <rect x="9" y="22" width="1" height="1" fill="#34D399" />

        <rect x="6" y="23" width="5" height="1" fill="#E2E8F0" />
        <rect x="11" y="23" width="2" height="1" fill="#6EE7B7" />

        <rect x="7" y="24" width="7" height="1" fill="#CBD5E1" />
        <rect x="14" y="24" width="3" height="1" fill="#34D399" />

        <rect x="10" y="25" width="8" height="1" fill="#94A3B8" />

        {/* Subtelna krawędź ciemnej strony księżyca (prawa strona) */}
        <rect x="18" y="3" width="3" height="1" fill="#2A4038" />
        <rect x="21" y="4" width="1" height="1" fill="#2A4038" />
        <rect x="22" y="5" width="1" height="1" fill="#2A4038" />
        <rect x="23" y="6" width="1" height="2" fill="#263A32" />
        <rect x="24" y="8" width="1" height="2" fill="#263A32" />
        <rect x="25" y="10" width="1" height="8" fill="#263A32" />
        <rect x="24" y="18" width="1" height="2" fill="#263A32" />
        <rect x="23" y="20" width="1" height="2" fill="#263A32" />
        <rect x="22" y="22" width="1" height="1" fill="#2A4038" />
        <rect x="20" y="23" width="2" height="1" fill="#2A4038" />
        <rect x="18" y="24" width="3" height="1" fill="#2A4038" />

        {/* Pikselowe kratery na tarczy księżyca */}
        <rect x="17" y="6" width="3" height="2" fill="#182621" />
        <rect x="18" y="6" width="2" height="1" fill="#243830" />

        <rect x="20" y="10" width="2" height="2" fill="#1A2923" />
        <rect x="21" y="10" width="1" height="1" fill="#294037" />

        <rect x="19" y="19" width="3" height="2" fill="#17241F" />
        <rect x="20" y="19" width="2" height="1" fill="#23372F" />

        <rect x="11" y="20" width="2" height="2" fill="#17241F" />
        <rect x="12" y="20" width="1" height="1" fill="#23372F" />

        <rect x="4" y="13" width="1" height="2" fill="#94A3B8" />

        {/* Drobne mrugające gwiazdki obok księżyca */}
        <rect
          x="25"
          y="3"
          width="1"
          height="1"
          fill={frame % 2 === 0 ? "#ECFDF5" : "#34D399"}
        />
        <rect
          x="2"
          y="4"
          width="1"
          height="1"
          fill="#6EE7B7"
          opacity={frame === 1 ? 0.95 : 0.3}
        />
        <rect
          x="26"
          y="23"
          width="1"
          height="1"
          fill="#CBD5E1"
          opacity={frame === 3 ? 0.95 : 0.3}
        />
      </svg>

      {/* Napis TERMINY bezpośrednio na tarczy księżyca */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pl-2 text-center">
        {children}
      </div>
    </motion.div>
  );
}
