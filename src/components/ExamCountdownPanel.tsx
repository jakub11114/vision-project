"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Calendar, Plus, Trash2 } from "lucide-react";
import type { Exam } from "@/types/study";

interface ExamCountdownPanelProps {
  exams: Exam[];
  isLoaded: boolean;
  onAddClick: () => void;
  onDeleteExam: (examId: string) => void;
}

interface CountdownParts {
  isPast: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getCountdownParts(targetIso: string, nowMs: number): CountdownParts {
  const diff = new Date(targetIso).getTime() - nowMs;
  if (diff <= 0) {
    return { isPast: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { isPast: false, days, hours, minutes, seconds };
}

function formatExamDatePolish(isoString: string): string {
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}.${month}.${year} r.`;
}

function formatCompactRemaining(parts: CountdownParts): string {
  if (parts.isPast) return "Minął";
  if (parts.days > 0) {
    return parts.days === 1 ? "za 1 dzień" : `za ${parts.days} dni`;
  }
  if (parts.hours > 0) return `za ${parts.hours} godz.`;
  return `za ${Math.max(1, parts.minutes)} min`;
}

function PixelTimeCapsule() {
  const prefersReducedMotion = useReducedMotion();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setFrame((prev) => (prev + 1) % 4);
    }, 320);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  return (
    <motion.div
      animate={prefersReducedMotion ? undefined : { y: [-2, 2, -2] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      className="relative flex shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      {/* Delikatna szmaragdowa poświata kapsuły */}
      <div className="pointer-events-none absolute inset-1 rounded-full bg-emerald-400/20 blur-md" />

      <svg
        width="45"
        height="54"
        viewBox="0 0 15 18"
        shapeRendering="crispEdges"
        className="relative drop-shadow-[0_0_10px_rgba(16,185,129,0.45)]"
      >
        {/* Górna stalowa kopuła kapsuły czasu */}
        <rect x="5" y="0" width="5" height="1" fill="#94A3B8" />
        <rect x="4" y="1" width="7" height="1" fill="#CBD5E1" />
        {/* Migająca zielona dioda statusu */}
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

        {/* Szklana komora kapsuły */}
        <rect x="3" y="4" width="1" height="10" fill="#64748B" />
        <rect x="11" y="4" width="1" height="10" fill="#475569" />
        <rect x="4" y="4" width="7" height="10" fill="#04241B" />

        {/* Odblask szkła po lewej */}
        <rect x="5" y="5" width="1" height="4" fill="#065F46" />
        <rect x="5" y="5" width="1" height="2" fill="#34D399" opacity="0.55" />

        {/* Wewnętrzna pikselowa klepsydra / rdzeń energii czasu */}
        <rect x="6" y="5" width="3" height="1" fill="#10B981" />
        <rect x="7" y="6" width="1" height="1" fill="#4ADE80" />

        {/* Animowane opadające i pulsujące piksele czasu (4 klatki) */}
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

        {/* Dolna stalowa podstawa kapsuły */}
        <rect x="2" y="14" width="11" height="1" fill="#475569" />
        <rect x="3" y="14" width="2" height="1" fill="#CBD5E1" />
        <rect x="3" y="15" width="9" height="1" fill="#64748B" />
        <rect x="4" y="16" width="7" height="1" fill="#94A3B8" />
        <rect x="5" y="17" width="5" height="1" fill="#475569" />
      </svg>
    </motion.div>
  );
}

export function ExamCountdownPanel({
  exams,
  isLoaded,
  onAddClick,
  onDeleteExam,
}: ExamCountdownPanelProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const orderedExams = useMemo(() => {
    const upcoming = exams.filter(
      (exam) => new Date(exam.examDate).getTime() > nowMs
    );
    const past = exams.filter(
      (exam) => new Date(exam.examDate).getTime() <= nowMs
    );
    return [...upcoming, ...past];
  }, [exams, nowMs]);

  const activeExam = useMemo(() => {
    if (orderedExams.length === 0) return null;
    if (selectedExamId) {
      const found = orderedExams.find((exam) => exam.id === selectedExamId);
      if (found) return found;
    }
    return orderedExams[0];
  }, [orderedExams, selectedExamId]);

  const activeParts = activeExam
    ? getCountdownParts(activeExam.examDate, nowMs)
    : null;

  return (
    <motion.aside
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Licznik czasu do testów"
      className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d110f]/90 backdrop-blur-md shadow-[0_10px_34px_-12px_rgba(0,0,0,0.85)]"
    >
      {/* Górny szmaragdowo-stalowy pasek */}
      <div className="h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400/85 to-slate-300/45" />

      <div className="p-5">
        {/* Nagłówek z pikselową kapsułą czasu i małym plusikiem */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PixelTimeCapsule />
            <div>
              <h2 className="font-pixel text-base font-bold tracking-wider text-emerald-300">
                LICZNIK TESTÓW
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Kapsuła czasu egzaminów
              </p>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onAddClick}
            title="Dodaj datę testu"
            aria-label="Dodaj datę testu"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 shadow-[0_0_16px_-6px_rgba(16,185,129,0.75)] transition-colors hover:border-emerald-300/70 hover:bg-emerald-500/25 hover:text-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
          </motion.button>
        </div>

        {/* Treść panelu */}
        {!isLoaded ? (
          <div className="h-36 animate-pulse rounded-xl border border-white/[0.06] bg-black/40" />
        ) : !activeExam || !activeParts ? (
          <div className="rounded-xl border border-dashed border-white/12 bg-black/35 px-4 py-7 text-center">
            <p className="text-sm font-medium text-zinc-200">
              Brak zaplanowanych testów
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Kliknij{" "}
              <span className="font-semibold text-emerald-300">+</span> w prawym
              górnym rogu, aby dodać np. „kolokwium prawo”.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Główna karta aktywnego odliczania */}
            <div className="rounded-xl border border-emerald-400/25 bg-gradient-to-b from-emerald-950/35 to-black/55 p-4">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-zinc-50">
                    {activeExam.title}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-zinc-400">
                    <Calendar className="h-3 w-3 text-emerald-400/80" />
                    {formatExamDatePolish(activeExam.examDate)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteExam(activeExam.id)}
                  aria-label={`Usuń termin ${activeExam.title}`}
                  title="Usuń termin"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-red-500/15 hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {activeParts.isPast ? (
                <div className="rounded-lg border border-white/10 bg-black/45 py-2.5 text-center font-pixel text-xs tracking-wider text-zinc-400">
                  TERMIN MINĄŁ
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-lg border border-emerald-400/25 bg-black/60 py-2.5">
                    <span className="block font-display text-2xl font-bold leading-none tabular-nums text-emerald-300">
                      {activeParts.days}
                    </span>
                    <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      dni
                    </span>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-black/60 py-2.5">
                    <span className="block font-display text-2xl font-bold leading-none tabular-nums text-zinc-50">
                      {String(activeParts.hours).padStart(2, "0")}
                    </span>
                    <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      godz
                    </span>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-black/60 py-2.5">
                    <span className="block font-display text-2xl font-bold leading-none tabular-nums text-zinc-50">
                      {String(activeParts.minutes).padStart(2, "0")}
                    </span>
                    <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      min
                    </span>
                  </div>
                  <div className="rounded-lg border border-emerald-400/20 bg-black/60 py-2.5">
                    <span className="block font-display text-2xl font-bold leading-none tabular-nums text-emerald-400">
                      {String(activeParts.seconds).padStart(2, "0")}
                    </span>
                    <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      sek
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Lista pozostałych terminów (kliknięcie przełącza główny licznik) */}
            {orderedExams.length > 1 && (
              <div className="space-y-1.5 border-t border-white/[0.06] pt-3">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Wszystkie terminy ({orderedExams.length})
                </p>
                <AnimatePresence initial={false}>
                  {orderedExams.map((exam) => {
                    const parts = getCountdownParts(exam.examDate, nowMs);
                    const isSelected = exam.id === activeExam.id;
                    return (
                      <motion.div
                        key={exam.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                          isSelected
                            ? "border-emerald-400/35 bg-emerald-500/10"
                            : "border-white/[0.06] bg-black/35 hover:border-white/15 hover:bg-black/50"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedExamId(exam.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="truncate text-xs font-medium text-zinc-200">
                            {exam.title}
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {formatExamDatePolish(exam.examDate)}
                          </p>
                        </button>

                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${
                            parts.isPast
                              ? "bg-white/[0.05] text-zinc-500"
                              : "bg-emerald-500/15 text-emerald-300"
                          }`}
                        >
                          {formatCompactRemaining(parts)}
                        </span>

                        <button
                          type="button"
                          onClick={() => onDeleteExam(exam.id)}
                          aria-label={`Usuń termin ${exam.title}`}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-red-500/15 hover:text-red-400"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.aside>
  );
}
