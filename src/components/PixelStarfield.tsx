"use client";

interface BgStar {
  id: number;
  x: number; // procent szerokości
  y: number; // procent wysokości
  kind: "dot2" | "dot3" | "cross";
  color: string;
  duration: number;
  delay: number;
  baseOpacity: number;
}

// Deterministyczne, rzadkie rozłożenie drobnych pikselowych gwiazd (bez losowania przy SSR)
const BG_STARS: BgStar[] = [
  { id: 1, x: 6, y: 11, kind: "dot2", color: "#CBD5E1", duration: 4.8, delay: 0.2, baseOpacity: 0.45 },
  { id: 2, x: 14, y: 27, kind: "cross", color: "#6EE7B7", duration: 5.6, delay: 1.4, baseOpacity: 0.42 },
  { id: 3, x: 22, y: 8, kind: "dot2", color: "#E2E8F0", duration: 6.2, delay: 2.1, baseOpacity: 0.35 },
  { id: 4, x: 31, y: 19, kind: "dot2", color: "#94A3B8", duration: 4.4, delay: 0.9, baseOpacity: 0.4 },
  { id: 5, x: 43, y: 7, kind: "dot3", color: "#CBD5E1", duration: 5.2, delay: 3.0, baseOpacity: 0.38 },
  { id: 6, x: 52, y: 16, kind: "dot2", color: "#34D399", duration: 6.8, delay: 0.5, baseOpacity: 0.36 },
  { id: 7, x: 64, y: 9, kind: "cross", color: "#E2E8F0", duration: 5.9, delay: 2.4, baseOpacity: 0.42 },
  { id: 8, x: 75, y: 21, kind: "dot2", color: "#CBD5E1", duration: 4.6, delay: 1.1, baseOpacity: 0.45 },
  { id: 9, x: 86, y: 12, kind: "dot2", color: "#6EE7B7", duration: 6.4, delay: 3.6, baseOpacity: 0.4 },
  { id: 10, x: 94, y: 24, kind: "dot3", color: "#94A3B8", duration: 5.1, delay: 0.7, baseOpacity: 0.35 },
  { id: 11, x: 8, y: 44, kind: "dot2", color: "#E2E8F0", duration: 5.7, delay: 2.8, baseOpacity: 0.35 },
  { id: 12, x: 19, y: 54, kind: "dot2", color: "#94A3B8", duration: 6.1, delay: 0.3, baseOpacity: 0.32 },
  { id: 13, x: 28, y: 38, kind: "dot2", color: "#6EE7B7", duration: 4.9, delay: 1.9, baseOpacity: 0.34 },
  { id: 14, x: 47, y: 34, kind: "dot2", color: "#CBD5E1", duration: 6.5, delay: 3.3, baseOpacity: 0.32 },
  { id: 15, x: 58, y: 41, kind: "dot2", color: "#94A3B8", duration: 5.3, delay: 1.6, baseOpacity: 0.3 },
  { id: 16, x: 71, y: 37, kind: "dot2", color: "#E2E8F0", duration: 4.7, delay: 2.6, baseOpacity: 0.38 },
  { id: 17, x: 82, y: 48, kind: "cross", color: "#6EE7B7", duration: 6.0, delay: 0.8, baseOpacity: 0.4 },
  { id: 18, x: 92, y: 57, kind: "dot2", color: "#CBD5E1", duration: 5.5, delay: 3.9, baseOpacity: 0.42 },
  { id: 19, x: 5, y: 72, kind: "dot3", color: "#94A3B8", duration: 6.3, delay: 1.2, baseOpacity: 0.38 },
  { id: 20, x: 15, y: 86, kind: "dot2", color: "#E2E8F0", duration: 4.5, delay: 2.2, baseOpacity: 0.44 },
  { id: 21, x: 26, y: 76, kind: "cross", color: "#CBD5E1", duration: 5.8, delay: 0.4, baseOpacity: 0.36 },
  { id: 22, x: 37, y: 90, kind: "dot2", color: "#34D399", duration: 6.7, delay: 3.1, baseOpacity: 0.4 },
  { id: 23, x: 49, y: 81, kind: "dot2", color: "#E2E8F0", duration: 5.0, delay: 1.7, baseOpacity: 0.34 },
  { id: 24, x: 61, y: 92, kind: "dot3", color: "#CBD5E1", duration: 5.4, delay: 2.9, baseOpacity: 0.38 },
  { id: 25, x: 73, y: 74, kind: "dot2", color: "#6EE7B7", duration: 4.8, delay: 0.6, baseOpacity: 0.4 },
  { id: 26, x: 84, y: 85, kind: "dot2", color: "#E2E8F0", duration: 6.2, delay: 2.0, baseOpacity: 0.42 },
  { id: 27, x: 93, y: 79, kind: "dot2", color: "#94A3B8", duration: 5.2, delay: 3.4, baseOpacity: 0.36 },
  { id: 28, x: 39, y: 61, kind: "dot2", color: "#94A3B8", duration: 6.6, delay: 1.3, baseOpacity: 0.28 },
  { id: 29, x: 66, y: 60, kind: "dot2", color: "#CBD5E1", duration: 5.1, delay: 2.7, baseOpacity: 0.3 },
  { id: 30, x: 11, y: 61, kind: "dot2", color: "#34D399", duration: 6.0, delay: 4.1, baseOpacity: 0.35 },
  { id: 31, x: 78, y: 6, kind: "dot2", color: "#E2E8F0", duration: 5.3, delay: 1.8, baseOpacity: 0.4 },
  { id: 32, x: 56, y: 69, kind: "dot2", color: "#94A3B8", duration: 4.9, delay: 0.9, baseOpacity: 0.3 },
];

export function PixelStarfield() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {BG_STARS.map((star) => (
        <div
          key={star.id}
          className="pixel-star-twinkle absolute"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            opacity: star.baseOpacity,
            animationDuration: `${star.duration}s`,
            animationDelay: `${star.delay}s`,
          }}
        >
          {star.kind === "cross" ? (
            <svg
              width="6"
              height="6"
              viewBox="0 0 3 3"
              shapeRendering="crispEdges"
            >
              <rect x="1" y="0" width="1" height="3" fill={star.color} />
              <rect x="0" y="1" width="3" height="1" fill={star.color} />
              <rect x="1" y="1" width="1" height="1" fill="#FFFFFF" />
            </svg>
          ) : (
            <span
              className="block"
              style={{
                width: star.kind === "dot3" ? "3px" : "2px",
                height: star.kind === "dot3" ? "3px" : "2px",
                backgroundColor: star.color,
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}
