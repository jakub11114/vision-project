"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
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

type ActiveOrb = "subjects" | "exams" | null;

interface SunburstHubProps {
  subjects: Subject[];
  exams: Exam[];
  isLoaded: boolean;
  onAddSubjectClick: () => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subject: Subject) => void;
  onAddExamClick: () => void;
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

function getRayAngles(count: number): number[] {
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

/** Dekoracyjne krótkie promyki wokół nieotwartego koła (jak na szkicu) */
function DecorativeOrbRays() {
  const rays = [
    { deg: -90, len: 24 },
    { deg: -50, len: 30 },
    { deg: -10, len: 18 },
    { deg: 25, len: 26 },
    { deg: 68, len: 20 },
    { deg: 112, len: 24 },
    { deg: 152, len: 28 },
    { deg: 192, len: 22 },
    { deg: 230, len: 18 },
  ];

  return (
    <svg
      viewBox="-170 -170 340 340"
      aria-hidden="true"
      className="pointer-events-none absolute -inset-12 h-[calc(100%+6rem)] w-[calc(100%+6rem)] opacity-75 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
    >
      {rays.map((ray, idx) => {
        const rad = (ray.deg * Math.PI) / 180;
        const r1 = 114;
        const r2 = r1 + ray.len;
        const x1 = Math.cos(rad) * r1;
        const y1 = Math.sin(rad) * r1;
        const x2 = Math.cos(rad) * r2;
        const y2 = Math.sin(rad) * r2;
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
            opacity={idx % 2 === 0 ? 0.55 : 0.35}
          />
        );
      })}
    </svg>
  );
}

export function SunburstHub({
  subjects,
  exams,
  isLoaded,
  onAddSubjectClick,
  onEditSubject,
  onDeleteSubject,
  onAddExamClick,
  onDeleteExam,
}: SunburstHubProps) {
  const [activeOrb, setActiveOrb] = useState<ActiveOrb>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && activeOrb && !openMenuId) {
        setActiveOrb(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeOrb, openMenuId]);

  const totalNotes = subjects.reduce(
    (sum, subject) => sum + subject.notes.length,
    0
  );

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

  const activeExamParts = activeExam
    ? getCountdownParts(activeExam.examDate, nowMs)
    : null;

  // Maksymalnie 8 promieni na głównym okręgu (ew. kolejne w rzędzie poniżej, żeby nic się nie nakładało)
  const MAX_RADIAL_NODES = 8;

  const subjectRadialItems = subjects.slice(0, MAX_RADIAL_NODES - 1);
  const extraSubjects = subjects.slice(MAX_RADIAL_NODES - 1);
  const subjectRayCount = subjectRadialItems.length + 1; // +1 na przycisk "Nowy przedmiot"
  const subjectAngles = getRayAngles(subjectRayCount);

  const examRadialItems = orderedExams.slice(0, MAX_RADIAL_NODES - 1);
  const extraExams = orderedExams.slice(MAX_RADIAL_NODES - 1);
  const examRayCount = examRadialItems.length + 1; // +1 na przycisk "Dodaj termin"
  const examAngles = getRayAngles(examRayCount);

  const getRadii = (count: number) => {
    if (count <= 2) return { rx: 270, ry: 0 };
    if (count <= 4) return { rx: 285, ry: 195 };
    if (count <= 6) return { rx: 310, ry: 215 };
    return { rx: 335, ry: 230 };
  };

  const subjectRadii = getRadii(subjectRayCount);
  const examRadii = getRadii(examRayCount);

  return (
    <section className="flex flex-1 flex-col items-center justify-center py-4 sm:py-6">
      <AnimatePresence mode="wait">
        {activeOrb === null ? (
          /* WIDOK GŁÓWNY: DWA KRĘGI JAK NA SZKICU */
          <motion.div
            key="dual-orbs"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full flex-col items-center justify-center gap-16 py-6 md:flex-row md:gap-24 lg:gap-32"
          >
            {/* KRĄG 1: PRZEDMIOTY */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveOrb("subjects")}
              className="group relative flex h-56 w-56 flex-col items-center justify-center rounded-full border border-emerald-400/35 bg-gradient-to-b from-[#0f1813]/95 via-[#0a0f0c]/95 to-[#070a08]/95 p-6 text-center shadow-[0_0_55px_-16px_rgba(16,185,129,0.55),inset_0_1px_1px_rgba(255,255,255,0.08)] backdrop-blur-md transition-all duration-300 hover:border-emerald-300/65 hover:shadow-[0_0_75px_-12px_rgba(16,185,129,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 sm:h-64 sm:w-64"
            >
              <DecorativeOrbRays />

              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 shadow-[0_0_24px_-6px_rgba(16,185,129,0.7)] transition-transform duration-300 group-hover:scale-110">
                <BookOpen className="h-6 w-6" strokeWidth={1.8} />
              </div>

              <span className="font-pixel text-lg font-bold tracking-[0.14em] text-emerald-300 drop-shadow-[0_0_10px_rgba(16,185,129,0.45)] sm:text-xl">
                PRZEDMIOTY
              </span>

              <span className="mt-2 text-xs font-medium text-zinc-400">
                {isLoaded
                  ? `${formatSubjectsCount(subjects.length)} · ${formatNotesCount(totalNotes)}`
                  : "Ładowanie..."}
              </span>

              <span className="mt-3 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-400 transition-colors group-hover:border-emerald-400/30 group-hover:text-emerald-200">
                Kliknij, aby rozwinąć
              </span>
            </motion.button>

            {/* KRĄG 2: TERMINY */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveOrb("exams")}
              className="group relative flex h-56 w-56 flex-col items-center justify-center rounded-full border border-emerald-400/35 bg-gradient-to-b from-[#0f1813]/95 via-[#0a0f0c]/95 to-[#070a08]/95 p-6 text-center shadow-[0_0_55px_-16px_rgba(16,185,129,0.55),inset_0_1px_1px_rgba(255,255,255,0.08)] backdrop-blur-md transition-all duration-300 hover:border-emerald-300/65 hover:shadow-[0_0_75px_-12px_rgba(16,185,129,0.75)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 sm:h-64 sm:w-64"
            >
              <DecorativeOrbRays />

              <div className="mb-2">
                <PixelTimeCapsule size="sm" />
              </div>

              <span className="font-pixel text-lg font-bold tracking-[0.14em] text-emerald-300 drop-shadow-[0_0_10px_rgba(16,185,129,0.45)] sm:text-xl">
                TERMINY
              </span>

              <span className="mt-1.5 max-w-[175px] truncate text-xs font-medium text-zinc-300">
                {!isLoaded
                  ? "Ładowanie..."
                  : activeExam && activeExamParts
                    ? `${activeExam.title} · ${formatCompactRemaining(activeExamParts)}`
                    : "Brak zaplanowanych testów"}
              </span>

              <span className="mt-3 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-400 transition-colors group-hover:border-emerald-400/30 group-hover:text-emerald-200">
                Kliknij, aby rozwinąć
              </span>
            </motion.button>
          </motion.div>
        ) : (
          /* WIDOK ROZWINIĘTY: KRĄG W CENTRUM + PROMYKI SŁOŃCA */
          <motion.div
            key={`expanded-${activeOrb}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="flex w-full flex-col items-center"
          >
            {/* Pasek nawigacji między kręgami */}
            <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  setActiveOrb(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0d110f]/90 px-3.5 py-2 text-xs font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-emerald-400/40 hover:text-emerald-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Wróć do dwóch kręgów
              </button>

              <div className="inline-flex rounded-xl border border-white/10 bg-[#0d110f]/90 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    setActiveOrb("subjects");
                  }}
                  className={`rounded-lg px-3 py-1.5 font-pixel text-xs tracking-wider transition-colors ${
                    activeOrb === "subjects"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  PRZEDMIOTY ({subjects.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuId(null);
                    setActiveOrb("exams");
                  }}
                  className={`rounded-lg px-3 py-1.5 font-pixel text-xs tracking-wider transition-colors ${
                    activeOrb === "exams"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  TERMINY ({orderedExams.length})
                </button>
              </div>
            </div>

            {/* ================= DESKTOP: PROMYKI 360° ================= */}
            <div className="relative hidden h-[570px] w-full max-w-[940px] items-center justify-center md:flex">
              {/* Świecące linie promyków wychodzące z centrum */}
              <svg
                viewBox="-470 -285 940 570"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="doomRayGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#34D399" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.3" />
                  </linearGradient>
                </defs>

                {(activeOrb === "subjects" ? subjectAngles : examAngles).map(
                  (angle, idx) => {
                    const radii =
                      activeOrb === "subjects" ? subjectRadii : examRadii;
                    const x2 = Math.cos(angle) * radii.rx;
                    const y2 = Math.sin(angle) * radii.ry;
                    const innerR = activeOrb === "exams" ? 118 : 98;
                    const x1 = Math.cos(angle) * innerR;
                    const y1 = Math.sin(angle) * innerR;

                    return (
                      <g key={idx}>
                        <motion.line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="url(#doomRayGrad)"
                          strokeWidth="2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 0.85 }}
                          transition={{
                            duration: 0.42,
                            delay: idx * 0.055,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                        <motion.circle
                          cx={x1}
                          cy={y1}
                          r="3.5"
                          fill="#4ADE80"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 0.9 }}
                          transition={{
                            duration: 0.25,
                            delay: idx * 0.055,
                          }}
                        />
                      </g>
                    );
                  }
                )}
              </svg>

              {/* CENTRALNE SŁOŃCE (PRZEDMIOTY LUB TERMINY) */}
              {activeOrb === "subjects" ? (
                <motion.button
                  type="button"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActiveOrb(null)}
                  className="relative z-20 flex h-48 w-48 flex-col items-center justify-center rounded-full border border-emerald-400/50 bg-gradient-to-b from-[#112018] via-[#0a100d] to-[#060907] p-5 text-center shadow-[0_0_70px_-10px_rgba(16,185,129,0.7),inset_0_1px_1px_rgba(255,255,255,0.12)]"
                >
                  <BookOpen className="mb-2 h-6 w-6 text-emerald-300" />
                  <span className="font-pixel text-base font-bold tracking-[0.14em] text-emerald-300">
                    PRZEDMIOTY
                  </span>
                  <span className="mt-1 text-xs text-zinc-400">
                    {formatSubjectsCount(subjects.length)}
                  </span>
                  <span className="mt-2.5 text-[10px] uppercase tracking-wider text-zinc-500">
                    Kliknij, by zwinąć
                  </span>
                </motion.button>
              ) : (
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="relative z-20 flex h-60 w-60 flex-col items-center justify-center rounded-full border border-emerald-400/50 bg-gradient-to-b from-[#112018] via-[#0a100d] to-[#060907] p-5 text-center shadow-[0_0_75px_-10px_rgba(16,185,129,0.75),inset_0_1px_1px_rgba(255,255,255,0.12)]"
                >
                  <PixelTimeCapsule size="sm" />

                  {activeExam && activeExamParts ? (
                    <>
                      <p className="mt-1.5 max-w-[180px] truncate text-xs font-semibold text-zinc-100">
                        {activeExam.title}
                      </p>
                      <p className="text-[11px] text-emerald-400/85">
                        {formatExamDatePolish(activeExam.examDate)}
                      </p>

                      {activeExamParts.isPast ? (
                        <span className="mt-2 font-pixel text-xs text-zinc-400">
                          TERMIN MINĄŁ
                        </span>
                      ) : (
                        <div className="mt-2 grid grid-cols-4 gap-1.5 text-center">
                          <div>
                            <span className="block font-display text-base font-bold leading-none tabular-nums text-emerald-300">
                              {activeExamParts.days}
                            </span>
                            <span className="text-[9px] uppercase text-zinc-400">
                              dni
                            </span>
                          </div>
                          <div>
                            <span className="block font-display text-base font-bold leading-none tabular-nums text-zinc-100">
                              {String(activeExamParts.hours).padStart(2, "0")}
                            </span>
                            <span className="text-[9px] uppercase text-zinc-400">
                              godz
                            </span>
                          </div>
                          <div>
                            <span className="block font-display text-base font-bold leading-none tabular-nums text-zinc-100">
                              {String(activeExamParts.minutes).padStart(2, "0")}
                            </span>
                            <span className="text-[9px] uppercase text-zinc-400">
                              min
                            </span>
                          </div>
                          <div>
                            <span className="block font-display text-base font-bold leading-none tabular-nums text-emerald-400">
                              {String(activeExamParts.seconds).padStart(2, "0")}
                            </span>
                            <span className="text-[9px] uppercase text-zinc-400">
                              sek
                            </span>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="mt-2 font-pixel text-sm font-bold tracking-[0.14em] text-emerald-300">
                        TERMINY
                      </span>
                      <span className="mt-1 text-xs text-zinc-400">
                        Dodaj pierwszą datę
                      </span>
                    </>
                  )}
                </motion.div>
              )}

              {/* WYSUWANE PROMYKI: PRZEDMIOTY */}
              {activeOrb === "subjects" && (
                <>
                  {subjectRadialItems.map((subject, idx) => {
                    const angle = subjectAngles[idx];
                    const x = Math.cos(angle) * subjectRadii.rx;
                    const y = Math.sin(angle) * subjectRadii.ry;
                    const isMenuOpen = openMenuId === subject.id;

                    return (
                      <motion.div
                        key={subject.id}
                        initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                        animate={{ x, y, scale: 1, opacity: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 250,
                          damping: 22,
                          delay: idx * 0.055,
                        }}
                        className={`absolute left-1/2 top-1/2 -ml-[102px] -mt-[46px] w-[204px] ${
                          isMenuOpen ? "z-40" : "z-20"
                        }`}
                      >
                        <div className="group relative rounded-2xl border border-emerald-400/25 bg-[#0d110f]/95 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] backdrop-blur-md transition-all hover:border-emerald-400/60 hover:shadow-[0_0_28px_-8px_rgba(16,185,129,0.55)]">
                          <div className="overflow-hidden rounded-t-2xl">
                            <div className="h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-slate-300/50" />
                          </div>

                          <div className="absolute right-2.5 top-2.5 z-20">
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
                            className="block rounded-b-2xl p-3.5 pr-10"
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
                    const addIdx = subjectRadialItems.length;
                    const angle = subjectAngles[addIdx];
                    const x = Math.cos(angle) * subjectRadii.rx;
                    const y = Math.sin(angle) * subjectRadii.ry;

                    return (
                      <motion.div
                        key="add-subject-ray"
                        initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                        animate={{ x, y, scale: 1, opacity: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 250,
                          damping: 22,
                          delay: addIdx * 0.055,
                        }}
                        className="absolute left-1/2 top-1/2 z-20 -ml-[94px] -mt-[26px] w-[188px]"
                      >
                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={onAddSubjectClick}
                          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300/45 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-4 py-3 text-sm font-medium text-white shadow-[0_0_26px_-6px_rgba(16,185,129,0.85)] transition-all hover:border-emerald-200/80"
                        >
                          <Plus className="h-4 w-4 text-emerald-100" />
                          Nowy przedmiot
                        </motion.button>
                      </motion.div>
                    );
                  })()}
                </>
              )}

              {/* WYSUWANE PROMYKI: TERMINY */}
              {activeOrb === "exams" && (
                <>
                  {examRadialItems.map((exam, idx) => {
                    const angle = examAngles[idx];
                    const x = Math.cos(angle) * examRadii.rx;
                    const y = Math.sin(angle) * examRadii.ry;
                    const parts = getCountdownParts(exam.examDate, nowMs);
                    const isSelected = activeExam?.id === exam.id;

                    return (
                      <motion.div
                        key={exam.id}
                        initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                        animate={{ x, y, scale: 1, opacity: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 250,
                          damping: 22,
                          delay: idx * 0.055,
                        }}
                        className="absolute left-1/2 top-1/2 z-20 -ml-[106px] -mt-[46px] w-[212px]"
                      >
                        <div
                          className={`group relative rounded-2xl border bg-[#0d110f]/95 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] backdrop-blur-md transition-all ${
                            isSelected
                              ? "border-emerald-400/65 shadow-[0_0_28px_-8px_rgba(16,185,129,0.65)]"
                              : "border-emerald-400/25 hover:border-emerald-400/50"
                          }`}
                        >
                          <div className="overflow-hidden rounded-t-2xl">
                            <div className="h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-slate-300/50" />
                          </div>

                          <div className="flex items-start justify-between gap-2 p-3.5">
                            <button
                              type="button"
                              onClick={() => setSelectedExamId(exam.id)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <h3 className="truncate text-sm font-semibold text-zinc-100">
                                {exam.title}
                              </h3>
                              <p className="mt-1 inline-flex items-center gap-1 text-xs text-zinc-400">
                                <Calendar className="h-3 w-3 text-emerald-400/80" />
                                {formatExamDatePolish(exam.examDate)}
                              </p>
                              <span
                                className={`mt-2 inline-block rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${
                                  parts.isPast
                                    ? "bg-white/[0.06] text-zinc-500"
                                    : "bg-emerald-500/15 text-emerald-300"
                                }`}
                              >
                                {formatCompactRemaining(parts)}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onDeleteExam(exam.id)}
                              aria-label={`Usuń termin ${exam.title}`}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-red-500/15 hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* PROMYK: + DODAJ TERMIN */}
                  {(() => {
                    const addIdx = examRadialItems.length;
                    const angle = examAngles[addIdx];
                    const x = Math.cos(angle) * examRadii.rx;
                    const y = Math.sin(angle) * examRadii.ry;

                    return (
                      <motion.div
                        key="add-exam-ray"
                        initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                        animate={{ x, y, scale: 1, opacity: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 250,
                          damping: 22,
                          delay: addIdx * 0.055,
                        }}
                        className="absolute left-1/2 top-1/2 z-20 -ml-[90px] -mt-[26px] w-[180px]"
                      >
                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          type="button"
                          onClick={onAddExamClick}
                          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300/45 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-4 py-3 text-sm font-medium text-white shadow-[0_0_26px_-6px_rgba(16,185,129,0.85)] transition-all hover:border-emerald-200/80"
                        >
                          <Plus className="h-4 w-4 text-emerald-100" />
                          Dodaj termin
                        </motion.button>
                      </motion.div>
                    );
                  })()}
                </>
              )}
            </div>

            {/* Dodatkowe elementy na desktopie, jeśli jest ich więcej niż 7 */}
            {activeOrb === "subjects" && extraSubjects.length > 0 && (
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

            {activeOrb === "exams" && extraExams.length > 0 && (
              <div className="mt-4 hidden w-full max-w-3xl grid-cols-3 gap-3 md:grid">
                {extraExams.map((exam) => {
                  const parts = getCountdownParts(exam.examDate, nowMs);
                  return (
                    <div
                      key={exam.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/20 bg-[#0d110f]/90 p-3"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedExamId(exam.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-xs font-semibold text-zinc-100">
                          {exam.title}
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          {formatExamDatePolish(exam.examDate)} ·{" "}
                          {formatCompactRemaining(parts)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExam(exam.id)}
                        aria-label={`Usuń termin ${exam.title}`}
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ================= TELEFON: ROZWIJANE PROMYKI W DÓŁ ================= */}
            <div className="flex w-full flex-col items-center md:hidden">
              {/* Centralny krąg u góry na telefonie */}
              <div className="relative flex h-44 w-44 flex-col items-center justify-center rounded-full border border-emerald-400/45 bg-gradient-to-b from-[#112018] via-[#0a100d] to-[#060907] p-4 text-center shadow-[0_0_50px_-10px_rgba(16,185,129,0.65)]">
                {activeOrb === "subjects" ? (
                  <>
                    <BookOpen className="mb-1.5 h-6 w-6 text-emerald-300" />
                    <span className="font-pixel text-base font-bold tracking-[0.14em] text-emerald-300">
                      PRZEDMIOTY
                    </span>
                    <span className="mt-1 text-xs text-zinc-400">
                      {formatSubjectsCount(subjects.length)}
                    </span>
                  </>
                ) : (
                  <>
                    <PixelTimeCapsule size="sm" />
                    <span className="mt-1 font-pixel text-sm font-bold tracking-[0.14em] text-emerald-300">
                      TERMINY
                    </span>
                    {activeExam && activeExamParts && !activeExamParts.isPast && (
                      <span className="mt-1 font-display text-xs font-bold tabular-nums text-zinc-100">
                        {activeExamParts.days}d{" "}
                        {String(activeExamParts.hours).padStart(2, "0")}h{" "}
                        {String(activeExamParts.minutes).padStart(2, "0")}m{" "}
                        {String(activeExamParts.seconds).padStart(2, "0")}s
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Pionowy promień łączący */}
              <div className="h-6 w-[2px] bg-gradient-to-b from-emerald-400/80 to-emerald-400/20" />

              {activeOrb === "subjects" ? (
                <div className="w-full space-y-3">
                  {subjects.map((subject, idx) => (
                    <motion.div
                      key={subject.id}
                      initial={{ opacity: 0, y: -10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: idx * 0.05 }}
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
                    </motion.div>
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
              ) : (
                <div className="w-full space-y-3">
                  {activeExam && activeExamParts && !activeExamParts.isPast && (
                    <div className="rounded-2xl border border-emerald-400/30 bg-[#0d110f]/95 p-4">
                      <p className="text-sm font-semibold text-zinc-100">
                        {activeExam.title}
                      </p>
                      <p className="mb-3 text-xs text-zinc-400">
                        {formatExamDatePolish(activeExam.examDate)}
                      </p>
                      <div className="grid grid-cols-4 gap-2 text-center">
                        <div className="rounded-lg border border-emerald-400/25 bg-black/60 py-2">
                          <span className="block font-display text-xl font-bold tabular-nums text-emerald-300">
                            {activeExamParts.days}
                          </span>
                          <span className="text-[10px] uppercase text-zinc-400">
                            dni
                          </span>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-black/60 py-2">
                          <span className="block font-display text-xl font-bold tabular-nums text-zinc-50">
                            {String(activeExamParts.hours).padStart(2, "0")}
                          </span>
                          <span className="text-[10px] uppercase text-zinc-400">
                            godz
                          </span>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-black/60 py-2">
                          <span className="block font-display text-xl font-bold tabular-nums text-zinc-50">
                            {String(activeExamParts.minutes).padStart(2, "0")}
                          </span>
                          <span className="text-[10px] uppercase text-zinc-400">
                            min
                          </span>
                        </div>
                        <div className="rounded-lg border border-emerald-400/20 bg-black/60 py-2">
                          <span className="block font-display text-xl font-bold tabular-nums text-emerald-400">
                            {String(activeExamParts.seconds).padStart(2, "0")}
                          </span>
                          <span className="text-[10px] uppercase text-zinc-400">
                            sek
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {orderedExams.map((exam, idx) => {
                    const parts = getCountdownParts(exam.examDate, nowMs);
                    return (
                      <motion.div
                        key={exam.id}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-400/25 bg-[#0d110f]/95 p-3.5"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedExamId(exam.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="truncate text-sm font-semibold text-zinc-100">
                            {exam.title}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {formatExamDatePolish(exam.examDate)}
                          </p>
                        </button>
                        <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-emerald-300">
                          {formatCompactRemaining(parts)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteExam(exam.id)}
                          aria-label={`Usuń termin ${exam.title}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-red-500/15 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </motion.div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={onAddExamClick}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300/45 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 py-3 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)]"
                  >
                    <Plus className="h-4 w-4 text-emerald-100" />
                    Dodaj termin
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
