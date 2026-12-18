"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

type VisionMode = "patrol" | "charging" | "firing";

interface PixelStar {
  id: number;
  x: number;
  y: number;
  bornAt: number;
  hit: boolean;
}

interface PixelSpark {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number; // 0 -> 1
}

interface SceneSnapshot {
  x: number;
  y: number;
  bobY: number;
  facingLeft: boolean;
  capeFrame: 0 | 1;
  twinkleFrame: 0 | 1;
  mode: VisionMode;
  star: PixelStar | null;
  sparks: PixelSpark[];
  beamProgress: number; // 0 -> 1
}

const SPRITE_WIDTH = 132;
const SPRITE_HEIGHT = 72;
const PIXEL_STEP = 6;

const SPARK_COLORS = ["#FEF08A", "#FDE047", "#F59E0B", "#DC2626", "#FFFFFF"];

function snap(value: number, grid = PIXEL_STEP): number {
  return Math.round(value / grid) * grid;
}

function getMindStonePosition(
  x: number,
  y: number,
  bobY: number,
  facingLeft: boolean
) {
  // W viewBox 22x12 (skala 6x = 132x72) Kamień Umysłu leży w (18.5, 4.5)
  const dx = facingLeft ? -45 : 45;
  const dy = -9;
  return {
    x: x + dx,
    y: y + bobY + dy,
  };
}

function buildPixelBeamBlocks(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  progress: number
): Array<{ x: number; y: number }> {
  const clamped = Math.max(0.15, Math.min(1, progress));
  const endX = x1 + (x2 - x1) * clamped;
  const endY = y1 + (y2 - y1) * clamped;

  const dx = endX - x1;
  const dy = endY - y1;
  const distance = Math.hypot(dx, dy);
  const steps = Math.max(2, Math.floor(distance / PIXEL_STEP));

  const seen = new Set<string>();
  const blocks: Array<{ x: number; y: number }> = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = snap(x1 + dx * t, PIXEL_STEP);
    const py = snap(y1 + dy * t, PIXEL_STEP);
    const key = `${px},${py}`;
    if (!seen.has(key)) {
      seen.add(key);
      blocks.push({ x: px, y: py });
    }
  }

  return blocks;
}

function PixelVisionSprite({
  capeFrame,
  isGlowing,
}: {
  capeFrame: 0 | 1;
  isGlowing: boolean;
}) {
  return (
    <svg
      width={SPRITE_WIDTH}
      height={SPRITE_HEIGHT}
      viewBox="0 0 22 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={
        isGlowing
          ? "drop-shadow-[0_0_18px_rgba(253,224,71,0.65)]"
          : "drop-shadow-[0_0_12px_rgba(245,158,11,0.38)]"
      }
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

      {/* Głowa Visiona */}
      <rect x="16" y="3" width="3" height="1" fill="#DC2626" />
      <rect x="15" y="4" width="3" height="1" fill="#DC2626" />
      <rect x="19" y="4" width="1" height="1" fill="#B91C1C" />
      <rect x="15" y="5" width="3" height="1" fill="#B91C1C" />
      <rect x="19" y="5" width="1" height="1" fill="#DC2626" />
      <rect x="16" y="6" width="3" height="1" fill="#991B1B" />

      {/* Rozbłysk wokół Kamienia Umysłu podczas ładowania / strzału */}
      {isGlowing && (
        <>
          <rect x="18" y="3" width="1" height="1" fill="#FDE047" />
          <rect x="19" y="4" width="1" height="1" fill="#FDE047" />
          <rect x="17" y="4" width="1" height="1" fill="#FBBF24" />
        </>
      )}

      {/* Kamień Umysłu (Mind Stone) */}
      <rect
        x="18"
        y="4"
        width="1"
        height="1"
        fill={isGlowing ? "#FFFFFF" : "#FEF08A"}
      />

      {/* Świecące oko */}
      <rect x="18" y="5" width="1" height="1" fill="#FDE047" />

      {/* Tułów i zbroja */}
      <rect x="9" y="6" width="2" height="1" fill="#1F2937" />
      <rect x="11" y="6" width="3" height="1" fill="#991B1B" />
      <rect x="15" y="6" width="1" height="1" fill="#991B1B" />

      <rect x="6" y="7" width="4" height="1" fill="#18222F" />
      <rect x="10" y="7" width="2" height="1" fill="#B91C1C" />
      <rect x="12" y="7" width="1" height="1" fill="#FBBF24" />
      <rect x="13" y="7" width="2" height="1" fill="#B91C1C" />
      <rect x="15" y="7" width="2" height="1" fill="#1F2937" />

      {/* Nogi i wyciągnięta ręka do przodu */}
      <rect x="5" y="8" width="4" height="1" fill="#18222F" />
      <rect x="10" y="8" width="2" height="1" fill="#1F2937" />
      <rect x="12" y="8" width="2" height="1" fill="#991B1B" />
      <rect x="14" y="8" width="3" height="1" fill="#1F2937" />
      <rect x="17" y="8" width="2" height="1" fill="#DC2626" />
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

function PixelStarSprite({
  twinkleFrame,
  isHit,
}: {
  twinkleFrame: 0 | 1;
  isHit: boolean;
}) {
  return (
    <svg
      width="27"
      height="27"
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={
        isHit
          ? "drop-shadow-[0_0_16px_rgba(254,240,138,0.95)]"
          : "drop-shadow-[0_0_10px_rgba(245,158,11,0.55)]"
      }
    >
      {/* Pionowe i poziome ramiona pikselowej gwiazdy */}
      <rect x="4" y="1" width="1" height="7" fill={isHit ? "#FFFFFF" : "#F59E0B"} />
      <rect x="1" y="4" width="7" height="1" fill={isHit ? "#FFFFFF" : "#F59E0B"} />
      <rect x="4" y="2" width="1" height="5" fill={isHit ? "#FFFFFF" : "#FDE047"} />
      <rect x="2" y="4" width="5" height="1" fill={isHit ? "#FFFFFF" : "#FDE047"} />

      {/* Środek gwiazdy */}
      <rect x="3" y="3" width="3" height="3" fill={isHit ? "#FFFFFF" : "#FEF08A"} />

      {/* Mrugające piksele po skosie */}
      {twinkleFrame === 1 && (
        <>
          <rect x="2" y="2" width="1" height="1" fill="#FBBF24" />
          <rect x="6" y="2" width="1" height="1" fill="#FBBF24" />
          <rect x="2" y="6" width="1" height="1" fill="#FBBF24" />
          <rect x="6" y="6" width="1" height="1" fill="#FBBF24" />
          <rect x="4" y="0" width="1" height="1" fill="#FEF08A" />
          <rect x="4" y="8" width="1" height="1" fill="#FEF08A" />
          <rect x="0" y="4" width="1" height="1" fill="#FEF08A" />
          <rect x="8" y="4" width="1" height="1" fill="#FEF08A" />
        </>
      )}
    </svg>
  );
}

export function FlyingVision() {
  const prefersReducedMotion = useReducedMotion();
  const [scene, setScene] = useState<SceneSnapshot | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const pickPatrolTarget = () => ({
      x: Math.max(90, Math.min(width - 90, width * (0.12 + Math.random() * 0.76))),
      y: Math.max(80, Math.min(height - 80, height * (0.14 + Math.random() * 0.72))),
    });

    const spawnStar = (vx: number, vy: number, now: number, nextId: number): PixelStar => {
      for (let attempt = 0; attempt < 8; attempt++) {
        const sx = Math.max(60, Math.min(width - 60, width * (0.1 + Math.random() * 0.8)));
        const sy = Math.max(70, Math.min(height - 70, height * (0.12 + Math.random() * 0.76)));
        const dist = Math.hypot(sx - vx, sy - vy);
        if (dist >= 160 && dist <= Math.max(480, width * 0.65)) {
          return { id: nextId, x: sx, y: sy, bornAt: now, hit: false };
        }
      }
      const fallbackX = vx > width / 2 ? Math.max(80, vx - 240) : Math.min(width - 80, vx + 240);
      const fallbackY = Math.max(90, Math.min(height - 90, vy + (Math.random() > 0.5 ? 90 : -90)));
      return { id: nextId, x: fallbackX, y: fallbackY, bornAt: now, hit: false };
    };

    const createBurstSparks = (sx: number, sy: number, baseId: number): PixelSpark[] => {
      const count = 10;
      const result: PixelSpark[] = [];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 75 + Math.random() * 115;
        result.push({
          id: baseId + i,
          x: sx,
          y: sy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: SPARK_COLORS[i % SPARK_COLORS.length],
          size: i % 2 === 0 ? 6 : 4,
          life: 1,
        });
      }
      return result;
    };

    let x = Math.min(width * 0.18, 220);
    let y = Math.min(height * 0.22, 180);
    let facingLeft = false;
    let target = pickPatrolTarget();
    let mode: VisionMode = "patrol";
    let modeStartedAt = performance.now();
    let nextStarAt = performance.now() + 2600;
    let star: PixelStar | null = null;
    let sparks: PixelSpark[] = [];
    let idCounter = 1;

    let lastTime = performance.now();
    let lastRender = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const bobY = Math.sin(now * 0.0032) * 6;
      const capeFrame: 0 | 1 = Math.floor(now / 220) % 2 === 0 ? 0 : 1;
      const twinkleFrame: 0 | 1 = Math.floor(now / 260) % 2 === 0 ? 0 : 1;

      // Aktualizacja pikselowych iskier po trafieniu
      if (sparks.length > 0) {
        sparks = sparks
          .map((spark) => ({
            ...spark,
            x: spark.x + spark.vx * dt,
            y: spark.y + spark.vy * dt,
            vx: spark.vx * (1 - 2.2 * dt),
            vy: spark.vy * (1 - 2.2 * dt),
            life: spark.life - dt * 1.45,
          }))
          .filter((spark) => spark.life > 0);
      }

      let beamProgress = 0;

      if (mode === "patrol") {
        // Poruszanie się w stronę punktu patrolu
        const dx = target.x - x;
        const dy = target.y - y;
        const dist = Math.hypot(dx, dy);

        if (dist < 18) {
          target = pickPatrolTarget();
        } else {
          const speed = 115;
          const step = Math.min(dist, speed * dt);
          x += (dx / dist) * step;
          y += (dy / dist) * step;
          if (Math.abs(dx) > 6) {
            facingLeft = dx < 0;
          }
        }

        // Pojawienie się nowej małej pikselowej gwiazdy
        if (!star && now >= nextStarAt) {
          star = spawnStar(x, y, now, idCounter++);
        }

        // Po chwili od pojawienia się gwiazdy Vision namierza ją i ładuje Kamień Umysłu
        if (star && now - star.bornAt >= 750) {
          facingLeft = star.x < x;
          mode = "charging";
          modeStartedAt = now;
        }
      } else if (mode === "charging") {
        if (star) {
          facingLeft = star.x < x;
        }
        if (now - modeStartedAt >= 460) {
          mode = "firing";
          modeStartedAt = now;
          if (star) {
            star = { ...star, hit: true };
          }
        }
      } else if (mode === "firing") {
        const elapsed = now - modeStartedAt;
        beamProgress = Math.min(1, elapsed / 120);

        if (elapsed >= 360) {
          if (star) {
            sparks = [
              ...sparks,
              ...createBurstSparks(star.x, star.y, idCounter * 100),
            ];
            idCounter += 1;
            star = null;
          }
          mode = "patrol";
          modeStartedAt = now;
          nextStarAt = now + 3800 + Math.random() * 2800;
          target = pickPatrolTarget();
        }
      }

      // Renderujemy ~30 FPS dla autentycznego retro feelingu i niskiego użycia CPU
      if (now - lastRender >= 33) {
        lastRender = now;
        setScene({
          x,
          y,
          bobY,
          facingLeft,
          capeFrame,
          twinkleFrame,
          mode,
          star,
          sparks,
          beamProgress,
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <div className="absolute right-8 top-24 opacity-50">
          <PixelVisionSprite capeFrame={0} isGlowing={false} />
        </div>
      </div>
    );
  }

  if (!scene) return null;

  const stone = getMindStonePosition(
    scene.x,
    scene.y,
    scene.bobY,
    scene.facingLeft
  );

  const beamBlocks =
    scene.mode === "firing" && scene.star
      ? buildPixelBeamBlocks(
          stone.x,
          stone.y,
          scene.star.x,
          scene.star.y,
          scene.beamProgress
        )
      : [];

  const isGlowing = scene.mode === "charging" || scene.mode === "firing";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Pikselowy laser z Kamienia Umysłu oraz iskry po trafieniu gwiazdy */}
      <svg
        className="fixed inset-0 h-full w-full"
        shapeRendering="crispEdges"
      >
        {beamBlocks.map((block, index) => (
          <g key={`${block.x}-${block.y}-${index}`}>
            {/* Zewnętrzna złoto-karmazynowa poświata wiązki */}
            <rect
              x={block.x - 2}
              y={block.y - 2}
              width="10"
              height="10"
              fill="#F59E0B"
              opacity="0.32"
            />
            {/* Główny pikselowy promień */}
            <rect
              x={block.x}
              y={block.y}
              width="6"
              height="6"
              fill="#FDE047"
              opacity="0.95"
            />
            {/* Jasny rdzeń lasera */}
            <rect
              x={block.x + 1}
              y={block.y + 1}
              width="4"
              height="4"
              fill="#FFFFFF"
              opacity="0.9"
            />
          </g>
        ))}

        {/* Rozbłysk ładowania na czole Visiona */}
        {scene.mode === "charging" && (
          <g>
            <rect
              x={snap(stone.x, 3) - 6}
              y={snap(stone.y, 3) - 6}
              width="12"
              height="12"
              fill="#F59E0B"
              opacity="0.4"
            />
            <rect
              x={snap(stone.x, 3) - 3}
              y={snap(stone.y, 3) - 3}
              width="6"
              height="6"
              fill="#FEF08A"
              opacity="0.95"
            />
          </g>
        )}

        {/* Rozbłysk uderzenia na gwieździe */}
        {scene.mode === "firing" && scene.star && scene.beamProgress >= 0.85 && (
          <g>
            <rect
              x={snap(scene.star.x, 3) - 12}
              y={snap(scene.star.y, 3) - 12}
              width="24"
              height="24"
              fill="#F59E0B"
              opacity="0.35"
            />
            <rect
              x={snap(scene.star.x, 3) - 6}
              y={snap(scene.star.y, 3) - 6}
              width="12"
              height="12"
              fill="#FFFFFF"
              opacity="0.9"
            />
          </g>
        )}

        {/* Pikselowe iskry po zniszczeniu gwiazdy */}
        {scene.sparks.map((spark) => (
          <rect
            key={spark.id}
            x={snap(spark.x, 2)}
            y={snap(spark.y, 2)}
            width={spark.size}
            height={spark.size}
            fill={spark.color}
            opacity={Math.max(0, Math.min(1, spark.life))}
          />
        ))}
      </svg>

      {/* Pojawiająca się pikselowa gwiazda */}
      {scene.star && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${scene.star.x}px`,
            top: `${scene.star.y}px`,
            opacity: scene.star.hit ? 1 : 0.85,
          }}
        >
          <PixelStarSprite
            twinkleFrame={scene.twinkleFrame}
            isHit={scene.star.hit}
          />
        </div>
      )}

      {/* Pikselowy Vision */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 will-change-transform"
        style={{
          left: `${scene.x}px`,
          top: `${scene.y + scene.bobY}px`,
          opacity: 0.72,
        }}
      >
        <div
          className="relative flex items-center"
          style={{
            transform: scene.facingLeft ? "scaleX(-1)" : "scaleX(1)",
          }}
        >
          {/* Subtelna złota poświata Kamienia Umysłu */}
          <div
            className={`pointer-events-none absolute right-2 top-3 rounded-full blur-md transition-all duration-150 ${
              isGlowing
                ? "h-12 w-12 bg-amber-300/45"
                : "h-9 w-9 bg-amber-400/25"
            }`}
          />

          {/* Pikselowy ślad za peleryną (poza obrysem sprite'a dla idealnego celowania) */}
          <div className="absolute -left-3.5 top-1/2 flex -translate-y-1/2 flex-col gap-2">
            <span
              className="block h-1.5 w-1.5 bg-amber-300"
              style={{ opacity: scene.capeFrame === 0 ? 0.75 : 0.2 }}
            />
            <span
              className="block h-1.5 w-1.5 bg-red-500"
              style={{ opacity: scene.capeFrame === 1 ? 0.7 : 0.18 }}
            />
            <span
              className="block h-1.5 w-1.5 bg-amber-400"
              style={{ opacity: scene.capeFrame === 0 ? 0.55 : 0.25 }}
            />
          </div>

          <PixelVisionSprite
            capeFrame={scene.capeFrame}
            isGlowing={isGlowing}
          />
        </div>
      </div>
    </div>
  );
}
