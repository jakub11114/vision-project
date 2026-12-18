"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface Waypoint {
  x: number; // procent szerokości okna (vw)
  y: number; // procent wysokości okna (vh)
  duration: number;
}

const FLIGHT_PATH: Waypoint[] = [
  { x: 10, y: 18, duration: 7.5 },
  { x: 78, y: 14, duration: 8.5 },
  { x: 84, y: 58, duration: 7.2 },
  { x: 20, y: 74, duration: 9.0 },
  { x: 12, y: 42, duration: 6.8 },
  { x: 64, y: 32, duration: 8.0 },
  { x: 46, y: 80, duration: 7.5 },
  { x: 82, y: 24, duration: 8.2 },
];

function PixelVisionSprite({ capeFrame }: { capeFrame: 0 | 1 }) {
  return (
    <svg
      width="88"
      height="48"
      viewBox="0 0 22 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="drop-shadow-[0_0_12px_rgba(245,158,11,0.35)]"
    >
      {/* Złota peleryna (2 klatki animacji falowania) */}
      {capeFrame === 0 ? (
        <>
          <rect x="11" y="2" width="3" height="1" fill="#F59E0B" />
          <rect x="6" y="3" width="5" height="1" fill="#F59E0B" />
          <rect x="11" y="3" width="2" height="1" fill="#FDE047" />
          <rect x="13" y="3" width="2" height="1" fill="#D97706" />
          <rect x="3" y="4" width="3" height="1" fill="#D97706" />
          <rect x="6" y="4" width="4" height="1" fill="#FCD34D" />
          <rect x="10" y="4" width="4" height="1" fill="#F59E0B" />
          <rect x="1" y="5" width="2" height="1" fill="#B45309" />
          <rect x="3" y="5" width="2" height="1" fill="#F59E0B" />
          <rect x="5" y="5" width="3" height="1" fill="#D97706" />
        </>
      ) : (
        <>
          <rect x="10" y="2" width="4" height="1" fill="#F59E0B" />
          <rect x="5" y="3" width="5" height="1" fill="#FCD34D" />
          <rect x="10" y="3" width="3" height="1" fill="#FDE047" />
          <rect x="13" y="3" width="2" height="1" fill="#D97706" />
          <rect x="2" y="4" width="3" height="1" fill="#F59E0B" />
          <rect x="5" y="4" width="5" height="1" fill="#F59E0B" />
          <rect x="10" y="4" width="4" height="1" fill="#D97706" />
          <rect x="0" y="4" width="2" height="1" fill="#B45309" />
          <rect x="4" y="5" width="3" height="1" fill="#B45309" />
        </>
      )}

      {/* Kołnierz peleryny */}
      <rect x="14" y="5" width="1" height="2" fill="#F59E0B" />

      {/* Głowa Visiona (karmazynowa) */}
      <rect x="16" y="3" width="3" height="1" fill="#DC2626" />
      <rect x="15" y="4" width="3" height="1" fill="#DC2626" />
      <rect x="19" y="4" width="1" height="1" fill="#B91C1C" />
      <rect x="15" y="5" width="3" height="1" fill="#B91C1C" />
      <rect x="19" y="5" width="1" height="1" fill="#DC2626" />
      <rect x="16" y="6" width="3" height="1" fill="#991B1B" />

      {/* Kamień Umysłu (Mind Stone) na czole */}
      <rect x="18" y="4" width="1" height="1" fill="#FEF08A" />

      {/* Świecące oko */}
      <rect x="18" y="5" width="1" height="1" fill="#FDE047" />

      {/* Tułów i zbroja */}
      <rect x="9" y="6" width="2" height="1" fill="#1F2937" />
      <rect x="11" y="6" width="3" height="1" fill="#991B1B" />
      <rect x="15" y="6" width="1" height="1" fill="#991B1B" />

      <rect x="6" y="7" width="4" height="1" fill="#18222F" />
      <rect x="10" y="7" width="2" height="1" fill="#B91C1C" />
      {/* Złoty diament na klatce */}
      <rect x="12" y="7" width="1" height="1" fill="#FBBF24" />
      <rect x="13" y="7" width="2" height="1" fill="#B91C1C" />
      <rect x="15" y="7" width="2" height="1" fill="#1F2937" />

      {/* Nogi i wyciągnięta ręka do przodu */}
      <rect x="5" y="8" width="4" height="1" fill="#18222F" />
      <rect x="10" y="8" width="2" height="1" fill="#1F2937" />
      <rect x="12" y="8" width="2" height="1" fill="#991B1B" />
      <rect x="14" y="8" width="3" height="1" fill="#1F2937" />
      <rect x="17" y="8" width="2" height="1" fill="#DC2626" />
      {/* Złota rękawica */}
      <rect x="19" y="8" width="2" height="1" fill="#F59E0B" />

      {/* Druga noga */}
      <rect x="5" y="9" width="2" height="1" fill="#111827" />
      <rect x="12" y="9" width="2" height="1" fill="#111827" />

      {/* Złote buty */}
      <rect x="3" y="8" width="2" height="1" fill="#F59E0B" />
      <rect x="2" y="9" width="3" height="1" fill="#D97706" />
    </svg>
  );
}

export function FlyingVision() {
  const prefersReducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(1);
  const [facingLeft, setFacingLeft] = useState(false);
  const [capeFrame, setCapeFrame] = useState<0 | 1>(0);

  // Dwuklatkowa pikselowa animacja peleryny
  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setCapeFrame((prev) => (prev === 0 ? 1 : 0));
    }, 240);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  // Kolejne punkty trasy lotu po całym ekranie
  useEffect(() => {
    if (prefersReducedMotion) return;

    const current = FLIGHT_PATH[stepIndex];
    const nextIndex = (stepIndex + 1) % FLIGHT_PATH.length;
    const next = FLIGHT_PATH[nextIndex];

    const timer = window.setTimeout(() => {
      setFacingLeft(next.x < current.x);
      setStepIndex(nextIndex);
    }, current.duration * 1000);

    return () => window.clearTimeout(timer);
  }, [stepIndex, prefersReducedMotion]);

  const target = FLIGHT_PATH[stepIndex];

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <div className="absolute right-8 top-24 opacity-45">
          <PixelVisionSprite capeFrame={0} />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      <motion.div
        initial={{ left: "10vw", top: "18vh", opacity: 0 }}
        animate={{
          left: `${target.x}vw`,
          top: `${target.y}vh`,
          opacity: 0.62,
        }}
        transition={{
          left: { duration: target.duration, ease: "easeInOut" },
          top: { duration: target.duration, ease: "easeInOut" },
          opacity: { duration: 1.2 },
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 will-change-transform"
      >
        {/* Delikatne unoszenie góra-dół w locie */}
        <motion.div
          animate={{ y: [-5, 5, -5] }}
          transition={{
            duration: 2.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {/* Obrót w stronę kierunku lotu */}
          <div
            className="relative flex items-center transition-transform duration-300"
            style={{
              transform: facingLeft ? "scaleX(-1)" : "scaleX(1)",
            }}
          >
            {/* Subtelna złota poświata Kamienia Umysłu */}
            <div className="pointer-events-none absolute right-2 top-3 h-7 w-7 rounded-full bg-amber-400/25 blur-md" />

            {/* Pikselowy ślad energii za peleryną */}
            <div className="mr-1 flex flex-col gap-1.5">
              <motion.span
                animate={{ opacity: [0.15, 0.75, 0.15], x: [0, -6, -12] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                className="block h-1 w-1 bg-amber-300"
              />
              <motion.span
                animate={{ opacity: [0.6, 0.1, 0.6], x: [2, -5, -10] }}
                transition={{
                  duration: 1.1,
                  repeat: Infinity,
                  ease: "linear",
                  delay: 0.3,
                }}
                className="block h-1 w-1 bg-red-500"
              />
              <motion.span
                animate={{ opacity: [0.2, 0.65, 0.2], x: [0, -4, -8] }}
                transition={{
                  duration: 0.85,
                  repeat: Infinity,
                  ease: "linear",
                  delay: 0.55,
                }}
                className="block h-1 w-1 bg-amber-400"
              />
            </div>

            <PixelVisionSprite capeFrame={capeFrame} />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
