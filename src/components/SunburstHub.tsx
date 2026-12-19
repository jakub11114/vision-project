"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Calendar,
  FileText,
  Plus,
  Trash2,
} from "lucide-react";
import {
  Exam,
  Subject,
  formatNotesCount,
  formatSubjectsCount,
} from "@/types/study";
import { ActionMenu } from "@/components/ActionMenu";
import { PixelTimeCapsule } from "@/components/PixelTimeCapsule";
import { PixelBook } from "@/components/PixelBook";
import { PixelMoon } from "@/components/PixelMoon";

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

function getSunRayAngles(count: number): number[] {
  if (count <= 0) return [];
  if (count === 1) return [0];
  if (count === 2) return [Math.PI, 0];
  if (count === 3) {
    return [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
  }
  if (count === 4) {
    return [
      -Math.PI * 0.75,
      -Math.PI * 0.25,
      Math.PI * 0.25,
      Math.PI * 0.75,
    ];
  }
  const angles: number[] = [];
  for (let i = 0; i < count; i++) {
    angles.push(-Math.PI / 2 + (2 * Math.PI * i) / count);
  }
  return angles;
}

/** Dekoracyjne promyki wokół centralnego słońca PRZEDMIOTY */
function DecorativeSunRays({ isActive }: { isActive: boolean }) {
  const rays = [
    { deg: -90, len: 26 },
    { deg: -60, len: 20 },
    { deg: -30, len: 30 },
    { deg: 0, len: 22 },
    { deg: 30, len: 28 },
    { deg: 60, len: 20 },
    { deg: 90, len: 26 },
    { deg: 120, len: 20 },
    { deg: 150, len: 30 },
    { deg: 180, len: 22 },
    { deg: 210, len: 28 },
    { deg: 240, len: 20 },
  ];

  return (
    <svg
      viewBox="-200 -200 400 400"
      aria-hidden="true"
      className={`pointer-events-none absolute -inset-12 h-[calc(100%+6rem)] w-[calc(100%+6rem)] transition-all duration-300 ${
        isActive
          ? "scale-95 opacity-0"
          : "opacity-80 group-hover:scale-105 group-hover:opacity-100"
      }`}
    >
      {rays.map((ray, idx) => {
        const rad = (ray.deg * Math.PI) / 180;
        const r1 = 144;
        const r2 = r1 + ray.len;
        const x1 = Number((Math.cos(rad) * r1).toFixed(2));
        const y1 = Number((Math.sin(rad) * r1).toFixed(2));
        const x2 = Number((Math.cos(rad) * r2).toFixed(2));
        const y2 = Number((Math.sin(rad) * r2).toFixed(2));
        return (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={idx % 2 === 0 ? "#34D399" : "#94A3B8"}
            strokeWidth={idx % 2 === 0 ? "2" : "1.5"}
            strokeLinecap="round"
            opacity={idx % 2 === 0 ? 0.6 : 0.35}
          />
        );
      })}
    </svg>
  );
}

/* ============================================================================
   1. KSIĘŻYC „TERMINY” W PRAWYM GÓRNYM ROGU
   ============================================================================ */

interface ExamsMoonWidgetProps {
  exams: Exam[];
  isLoaded: boolean;
  onAddExamClick: () => void;
  onDeleteExam: (examId: string) => void;
}

export function ExamsMoonWidget({
  exams,
  isLoaded,
  onAddExamClick,
  onDeleteExam,
}: ExamsMoonWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(0);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const cancelClose = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    cancelClose();
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 240);
  };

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
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative z-40 flex flex-col items-end"
    >
      {/* Mniejszy księżycowy krąg TERMINY */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Terminy testów"
        className={`group relative flex h-32 w-32 flex-col items-center justify-center rounded-full border bg-gradient-to-b from-[#111b17]/95 via-[#0a0f0d]/95 to-[#060908]/95 p-3 text-center backdrop-blur-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 sm:h-36 sm:w-36 ${
          isOpen
            ? "border-emerald-300/65 shadow-[0_0_50px_-8px_rgba(52,211,153,0.7),inset_0_1px_1px_rgba(255,255,255,0.12)]"
            : "border-slate-300/25 shadow-[0_0_40px_-14px_rgba(52,211,153,0.45),inset_0_1px_1px_rgba(255,255,255,0.08)] hover:border-emerald-300/55"
        }`}
      >
        <PixelMoon />

        <span className="mt-1 font-pixel text-xs font-bold tracking-[0.14em] text-emerald-300 sm:text-sm">
          TERMINY
        </span>

        <span className="mt-0.5 max-w-[106px] truncate text-[10px] font-medium text-zinc-400 sm:max-w-[120px]">
          {!isLoaded || nowMs === 0
            ? "..."
            : activeExam && activeParts
              ? formatCompactRemaining(activeParts)
              : "Dodaj +"}
        </span>
      </motion.button>

      {/* Rozwijane księżycowe promienie w dół-lewo */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onMouseEnter={cancelClose}
            className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(92vw,340px)]"
          >
            {/* Świecący promień łączący księżyc z kartą */}
            <div className="pointer-events-none absolute -top-3 right-14 h-3 w-[2px] bg-gradient-to-b from-emerald-300/90 to-emerald-400/30 sm:right-16" />

            <div className="overflow-hidden rounded-2xl border border-emerald-400/35 bg-[#0d110f]/95 shadow-[0_20px_60px_-12px_rgba(0,0,0,0.95),0_0_32px_-12px_rgba(16,185,129,0.45)] backdrop-blur-md">
              <div className="h-[2px] w-full bg-gradient-to-r from-slate-300/50 via-emerald-400 to-emerald-700" />

              <div className="p-4">
                {/* Nagłówek panelu z kapsułą czasu i małym + */}
                <div className="mb-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <PixelTimeCapsule size="sm" />
                    <div>
                      <h2 className="font-pixel text-sm font-bold tracking-wider text-emerald-300">
                        LICZNIK TESTÓW
                      </h2>
                      <p className="text-[11px] text-zinc-400">
                        Kapsuła czasu egzaminów
                      </p>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    type="button"
                    onClick={onAddExamClick}
                    title="Dodaj datę testu"
                    aria-label="Dodaj datę testu"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_16px_-6px_rgba(16,185,129,0.75)] transition-colors hover:border-emerald-300/70 hover:bg-emerald-500/25 hover:text-emerald-100"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2.5} />
                  </motion.button>
                </div>

                {!activeExam || !activeParts ? (
                  <div className="rounded-xl border border-dashed border-white/12 bg-black/40 px-4 py-5 text-center">
                    <p className="text-xs font-medium text-zinc-200">
                      Brak zaplanowanych testów
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-500">
                      Kliknij <span className="text-emerald-300">+</span>, aby
                      dodać np. kolokwium prawo.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Aktywne odliczanie */}
                    <div className="rounded-xl border border-emerald-400/25 bg-gradient-to-b from-emerald-950/35 to-black/60 p-3.5">
                      <div className="mb-2.5 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-zinc-50">
                            {activeExam.title}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-zinc-400">
                            <Calendar className="h-3 w-3 text-emerald-400/80" />
                            {formatExamDatePolish(activeExam.examDate)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteExam(activeExam.id)}
                          aria-label={`Usuń termin ${activeExam.title}`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-red-500/15 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {activeParts.isPast ? (
                        <div className="rounded-lg border border-white/10 bg-black/50 py-2 text-center font-pixel text-xs text-zinc-400">
                          TERMIN MINĄŁ
                        </div>
                      ) : (
                        <div className="grid grid-cols-4 gap-1.5 text-center">
                          <div className="rounded-lg border border-emerald-400/25 bg-black/65 py-2">
                            <span className="block font-display text-xl font-bold leading-none tabular-nums text-emerald-300">
                              {activeParts.days}
                            </span>
                            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                              dni
                            </span>
                          </div>
                          <div className="rounded-lg border border-white/10 bg-black/65 py-2">
                            <span className="block font-display text-xl font-bold leading-none tabular-nums text-zinc-50">
                              {String(activeParts.hours).padStart(2, "0")}
                            </span>
                            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                              godz
                            </span>
                          </div>
                          <div className="rounded-lg border border-white/10 bg-black/65 py-2">
                            <span className="block font-display text-xl font-bold leading-none tabular-nums text-zinc-50">
                              {String(activeParts.minutes).padStart(2, "0")}
                            </span>
                            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                              min
                            </span>
                          </div>
                          <div className="rounded-lg border border-emerald-400/20 bg-black/65 py-2">
                            <span className="block font-display text-xl font-bold leading-none tabular-nums text-emerald-400">
                              {String(activeParts.seconds).padStart(2, "0")}
                            </span>
                            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                              sek
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Lista wszystkich terminów */}
                    {orderedExams.length > 1 && (
                      <div className="max-h-44 space-y-1.5 overflow-y-auto border-t border-white/[0.06] pt-2.5">
                        {orderedExams.map((exam) => {
                          const parts = getCountdownParts(exam.examDate, nowMs);
                          const isSelected = exam.id === activeExam.id;
                          return (
                            <div
                              key={exam.id}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition-colors ${
                                isSelected
                                  ? "border-emerald-400/35 bg-emerald-500/10"
                                  : "border-white/[0.06] bg-black/35 hover:border-white/15"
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
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
   2. DUŻE CENTRALNE SŁOŃCE „PRZEDMIOTY” Z PROMYKAMI 360°
   ============================================================================ */

interface SubjectsSunHubProps {
  subjects: Subject[];
  isLoaded: boolean;
  onAddSubjectClick: () => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subject: Subject) => void;
}

export function SubjectsSunHub({
  subjects,
  isLoaded,
  onAddSubjectClick,
  onEditSubject,
  onDeleteSubject,
}: SubjectsSunHubProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !openMenuId) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, openMenuId]);

  const cancelClose = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    cancelClose();
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    if (openMenuId) return;
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 250);
  };

  const totalNotes = subjects.reduce(
    (sum, subject) => sum + subject.notes.length,
    0
  );

  const MAX_RADIAL_NODES = 8;
  const radialSubjects = subjects.slice(0, MAX_RADIAL_NODES - 1);
  const extraSubjects = subjects.slice(MAX_RADIAL_NODES - 1);
  const rayCount = radialSubjects.length + 1;
  const rayAngles = getSunRayAngles(rayCount);

  const getRadii = (count: number) => {
    if (count <= 2) return { rx: 300, ry: 0 };
    if (count <= 4) return { rx: 305, ry: 225 };
    if (count <= 6) return { rx: 325, ry: 235 };
    return { rx: 345, ry: 245 };
  };

  const radii = getRadii(rayCount);

  return (
    <section className="flex flex-1 flex-col items-center justify-center py-4 sm:py-6">
      {/* ================= DESKTOP: DUŻE CENTRALNE SŁOŃCE + PROMYKI 360° ================= */}
      <div className="relative hidden min-h-[540px] w-full items-center justify-center md:flex">
        <div
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="relative flex items-center justify-center"
        >
          {/* Niewidzialny mostek hovera obejmujący promyki */}
          {isOpen && (
            <div
              aria-hidden="true"
              className="absolute -inset-[175px] z-0 rounded-full"
            />
          )}

          {/* Świecące linie promyków 360° */}
          <AnimatePresence>
            {isOpen && (
              <svg
                viewBox="-450 -300 900 600"
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 overflow-visible drop-shadow-[0_0_8px_rgba(52,211,153,0.65)]"
              >
                {rayAngles.map((angle, idx) => {
                  const x1 = Number((Math.cos(angle) * 142).toFixed(2));
                  const y1 = Number((Math.sin(angle) * 142).toFixed(2));
                  const x2 = Number((Math.cos(angle) * radii.rx).toFixed(2));
                  const y2 = Number((Math.sin(angle) * radii.ry).toFixed(2));
                  return (
                    <g key={idx}>
                      <motion.line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#34D399"
                        strokeWidth="2"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.78 }}
                        exit={{ pathLength: 0, opacity: 0 }}
                        transition={{
                          duration: 0.36,
                          delay: idx * 0.045,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                      <motion.circle
                        cx={x1}
                        cy={y1}
                        r="4"
                        fill="#4ADE80"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 0.95 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.045 }}
                      />
                    </g>
                  );
                })}
              </svg>
            )}
          </AnimatePresence>

          {/* WIELKIE CENTRALNE KOŁO PRZEDMIOTY */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            onClick={() => setIsOpen((prev) => !prev)}
            className={`group relative z-20 flex h-72 w-72 flex-col items-center justify-center rounded-full border bg-gradient-to-b from-[#112018]/95 via-[#0a100d]/95 to-[#060907]/95 p-7 text-center backdrop-blur-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 ${
              isOpen
                ? "border-emerald-300/70 shadow-[0_0_95px_-12px_rgba(16,185,129,0.8),inset_0_1px_1px_rgba(255,255,255,0.14)]"
                : "border-emerald-400/40 shadow-[0_0_70px_-16px_rgba(16,185,129,0.6),inset_0_1px_1px_rgba(255,255,255,0.09)] hover:border-emerald-300/65"
            }`}
          >
            <DecorativeSunRays isActive={isOpen} />

            <div className="mb-3">
              <PixelBook size="md" />
            </div>

            <span className="font-pixel text-2xl font-bold tracking-[0.15em] text-emerald-300 drop-shadow-[0_0_14px_rgba(16,185,129,0.55)]">
              PRZEDMIOTY
            </span>

            <span className="mt-2 text-sm font-medium text-zinc-400">
              {isLoaded
                ? `${formatSubjectsCount(subjects.length)} · ${formatNotesCount(totalNotes)}`
                : "Ładowanie..."}
            </span>

            {!isOpen && (
              <span className="mt-4 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-zinc-400 transition-colors group-hover:border-emerald-400/35 group-hover:text-emerald-200">
                Najedź, aby rozwinąć
              </span>
            )}
          </motion.button>

          {/* WYSUWANE PROMYKI PRZEDMIOTÓW */}
          <AnimatePresence>
            {isOpen && (
              <>
                {radialSubjects.map((subject, idx) => {
                  const angle = rayAngles[idx];
                  const x = Math.cos(angle) * radii.rx;
                  const y = Math.sin(angle) * radii.ry;
                  const isMenuOpen = openMenuId === subject.id;

                  return (
                    <motion.div
                      key={subject.id}
                      initial={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      animate={{ x, y, scale: 1, opacity: 1 }}
                      exit={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 265,
                        damping: 22,
                        delay: idx * 0.045,
                      }}
                      onMouseEnter={cancelClose}
                      className={`absolute left-1/2 top-1/2 -ml-[100px] -mt-[44px] w-[200px] ${
                        isMenuOpen ? "z-50" : "z-30"
                      }`}
                    >
                      <div className="group relative rounded-2xl border border-emerald-400/30 bg-[#0d110f]/95 shadow-[0_12px_32px_-10px_rgba(0,0,0,0.92)] backdrop-blur-md transition-all hover:border-emerald-400/70 hover:shadow-[0_0_28px_-8px_rgba(16,185,129,0.6)]">
                        <div className="overflow-hidden rounded-t-2xl">
                          <div className="h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-slate-300/50" />
                        </div>

                        <div className="absolute right-2.5 top-2.5 z-20">
                          <ActionMenu
                            ariaLabel={`Opcje przedmiotu ${subject.name}`}
                            onEdit={() => onEditSubject(subject)}
                            onDelete={() => onDeleteSubject(subject)}
                            onOpenChange={(open) => {
                              setOpenMenuId(open ? subject.id : null);
                              if (open) cancelClose();
                            }}
                          />
                        </div>

                        <Link
                          href={`/subject/${subject.id}`}
                          className="block rounded-b-2xl p-4 pr-10"
                        >
                          <h3 className="line-clamp-1 text-sm font-semibold text-zinc-100 group-hover:text-emerald-200">
                            {subject.name}
                          </h3>
                          <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
                            <span className="inline-flex items-center gap-1">
                              <FileText className="h-3 w-3 text-emerald-400/80" />
                              {formatNotesCount(subject.notes.length)}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-300" />
                          </div>
                        </Link>
                      </div>
                    </motion.div>
                  );
                })}

                {/* PROMYK: + NOWY PRZEDMIOT */}
                {(() => {
                  const addIdx = radialSubjects.length;
                  const angle = rayAngles[addIdx];
                  const x = Math.cos(angle) * radii.rx;
                  const y = Math.sin(angle) * radii.ry;

                  return (
                    <motion.div
                      key="add-subject-ray"
                      initial={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      animate={{ x, y, scale: 1, opacity: 1 }}
                      exit={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 265,
                        damping: 22,
                        delay: addIdx * 0.045,
                      }}
                      onMouseEnter={cancelClose}
                      className="absolute left-1/2 top-1/2 z-30 -ml-[94px] -mt-[26px] w-[188px]"
                    >
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={onAddSubjectClick}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300/45 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-[0_0_28px_-6px_rgba(16,185,129,0.85)] transition-all hover:border-emerald-200/80"
                      >
                        <Plus className="h-4 w-4 text-emerald-100" />
                        Nowy przedmiot
                      </motion.button>
                    </motion.div>
                  );
                })()}
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Dodatkowe przedmioty jeśli jest ich > 7 */}
      {isOpen && extraSubjects.length > 0 && (
        <div className="mt-4 hidden w-full max-w-3xl grid-cols-3 gap-3 md:grid">
          {extraSubjects.map((subject) => (
            <Link
              key={subject.id}
              href={`/subject/${subject.id}`}
              className="rounded-xl border border-emerald-400/20 bg-[#0d110f]/90 p-3.5 transition-colors hover:border-emerald-400/50"
            >
              <p className="truncate text-sm font-semibold text-zinc-100">
                {subject.name}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                {formatNotesCount(subject.notes.length)}
              </p>
            </Link>
          ))}
        </div>
      )}

      {/* ================= TELEFON (< md): CENTRALNE KOŁO ROZWIJANE W DÓŁ ================= */}
      <div className="flex w-full flex-col items-center py-6 md:hidden">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`group relative flex h-56 w-56 flex-col items-center justify-center rounded-full border bg-gradient-to-b from-[#112018]/95 via-[#0a100d]/95 to-[#060907]/95 p-6 text-center shadow-[0_0_65px_-14px_rgba(16,185,129,0.65)] backdrop-blur-md ${
            isOpen ? "border-emerald-300/65" : "border-emerald-400/40"
          }`}
        >
          <DecorativeSunRays isActive={isOpen} />
          <div className="mb-2">
            <PixelBook size="md" />
          </div>
          <span className="font-pixel text-xl font-bold tracking-[0.14em] text-emerald-300">
            PRZEDMIOTY
          </span>
          <span className="mt-1.5 text-xs text-zinc-400">
            {formatSubjectsCount(subjects.length)} ·{" "}
            {formatNotesCount(totalNotes)}
          </span>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex w-full flex-col items-center overflow-hidden"
            >
              <div className="h-6 w-[2px] bg-gradient-to-b from-emerald-400/80 to-emerald-400/20" />
              <div className="w-full space-y-2.5">
                {subjects.map((subject) => (
                  <div
                    key={subject.id}
                    className={`relative rounded-2xl border border-emerald-400/25 bg-[#0d110f]/95 ${
                      openMenuId === subject.id ? "z-30" : "z-0"
                    }`}
                  >
                    <div className="absolute right-3 top-3 z-20">
                      <ActionMenu
                        ariaLabel={`Opcje przedmiotu ${subject.name}`}
                        onEdit={() => onEditSubject(subject)}
                        onDelete={() => onDeleteSubject(subject)}
                        onOpenChange={(open) =>
                          setOpenMenuId(open ? subject.id : null)
                        }
                      />
                    </div>
                    <Link
                      href={`/subject/${subject.id}`}
                      className="block p-4 pr-12"
                    >
                      <h3 className="font-semibold text-zinc-100">
                        {subject.name}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-400">
                        {formatNotesCount(subject.notes.length)}
                      </p>
                    </Link>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={onAddSubjectClick}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300/45 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 py-3 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)]"
                >
                  <Plus className="h-4 w-4 text-emerald-100" />
                  Nowy przedmiot
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
