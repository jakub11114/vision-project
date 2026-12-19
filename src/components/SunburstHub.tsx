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

function getRayAngles(count: number, side: "left" | "right"): number[] {
  if (count <= 0) return [];
  if (count === 1) return [side === "left" ? Math.PI : 0];
  if (count === 2) {
    return side === "left"
      ? [-Math.PI * 0.76, Math.PI * 0.76]
      : [-Math.PI * 0.24, Math.PI * 0.24];
  }
  if (count === 3) {
    return side === "left"
      ? [-Math.PI * 0.55, Math.PI, Math.PI * 0.55]
      : [-Math.PI * 0.45, 0, Math.PI * 0.45];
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
function DecorativeOrbRays({ isActive }: { isActive: boolean }) {
  const rays = [
    { deg: -90, len: 22 },
    { deg: -50, len: 28 },
    { deg: -10, len: 18 },
    { deg: 25, len: 24 },
    { deg: 68, len: 19 },
    { deg: 112, len: 22 },
    { deg: 152, len: 26 },
    { deg: 192, len: 20 },
    { deg: 230, len: 18 },
  ];

  return (
    <svg
      viewBox="-165 -165 330 330"
      aria-hidden="true"
      className={`pointer-events-none absolute -inset-11 h-[calc(100%+5.5rem)] w-[calc(100%+5.5rem)] transition-all duration-300 ${
        isActive ? "scale-90 opacity-0" : "opacity-75 group-hover:scale-105 group-hover:opacity-100"
      }`}
    >
      {rays.map((ray, idx) => {
        const rad = (ray.deg * Math.PI) / 180;
        const r1 = 112;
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
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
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

  const cancelCloseTimer = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOrbHoverEnter = (orb: "subjects" | "exams") => {
    cancelCloseTimer();
    if (activeOrb !== orb) {
      setOpenMenuId(null);
    }
    setActiveOrb(orb);
  };

  const handleOrbHoverLeave = (orb: "subjects" | "exams") => {
    if (openMenuId) return;
    cancelCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveOrb((current) => (current === orb ? null : current));
    }, 240);
  };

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

  const MAX_RADIAL_NODES = 8;

  const subjectRadialItems = subjects.slice(0, MAX_RADIAL_NODES - 1);
  const subjectRayCount = subjectRadialItems.length + 1;
  const subjectAngles = getRayAngles(subjectRayCount, "left");

  const examRadialItems = orderedExams.slice(0, MAX_RADIAL_NODES - 1);
  const examRayCount = examRadialItems.length + 1;
  const examAngles = getRayAngles(examRayCount, "right");

  const getRadii = (count: number) => {
    if (count <= 3) return { rx: 265, ry: 205 };
    if (count <= 5) return { rx: 270, ry: 210 };
    return { rx: 280, ry: 220 };
  };

  const subjectRadii = getRadii(subjectRayCount);
  const examRadii = getRadii(examRayCount);

  const isSubjectsOpen = activeOrb === "subjects";
  const isExamsOpen = activeOrb === "exams";

  return (
    <section className="flex flex-1 flex-col items-center justify-center py-6 sm:py-10">
      {/* ================= DESKTOP: DWA ODDALONE KRĘGI Z PROMYKAMI NA HOVER ================= */}
      <div className="hidden w-full items-center justify-center md:flex md:min-h-[540px] md:gap-40 lg:gap-60 xl:gap-72">
        {/* ---------- LEWY KRĄG: PRZEDMIOTY ---------- */}
        <motion.div
          animate={{
            x: isExamsOpen ? -38 : 0,
            opacity: isExamsOpen ? 0.35 : 1,
            scale: isExamsOpen ? 0.92 : 1,
          }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          onMouseEnter={() => handleOrbHoverEnter("subjects")}
          onMouseLeave={() => handleOrbHoverLeave("subjects")}
          className={`relative flex items-center justify-center ${
            isSubjectsOpen ? "z-30" : "z-10"
          }`}
        >
          {/* Niewidzialna strefa mostka hovera, żeby promyki nie znikały przy przejściu kursora */}
          {isSubjectsOpen && (
            <div
              aria-hidden="true"
              className="absolute -inset-[155px] z-0 rounded-full"
            />
          )}

          {/* Świecące linie promyków wychodzące z kręgu PRZEDMIOTY */}
          <AnimatePresence>
            {isSubjectsOpen && (
              <svg
                viewBox="-320 -260 640 520"
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-[520px] w-[640px] -translate-x-1/2 -translate-y-1/2 overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="subjectsRayGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#34D399" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.3" />
                  </linearGradient>
                </defs>
                {subjectAngles.map((angle, idx) => {
                  const x1 = Math.cos(angle) * 108;
                  const y1 = Math.sin(angle) * 108;
                  const x2 = Math.cos(angle) * subjectRadii.rx;
                  const y2 = Math.sin(angle) * subjectRadii.ry;
                  return (
                    <g key={idx}>
                      <motion.line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="url(#subjectsRayGrad)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.85 }}
                        exit={{ pathLength: 0, opacity: 0 }}
                        transition={{
                          duration: 0.34,
                          delay: idx * 0.045,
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
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.045 }}
                      />
                    </g>
                  );
                })}
              </svg>
            )}
          </AnimatePresence>

          {/* GŁÓWNY KRĄG PRZEDMIOTY */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            onClick={() =>
              setActiveOrb((prev) => (prev === "subjects" ? null : "subjects"))
            }
            className={`group relative z-20 flex h-56 w-56 flex-col items-center justify-center rounded-full border bg-gradient-to-b from-[#0f1813]/95 via-[#0a0f0c]/95 to-[#070a08]/95 p-6 text-center backdrop-blur-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 ${
              isSubjectsOpen
                ? "border-emerald-300/65 shadow-[0_0_75px_-10px_rgba(16,185,129,0.75),inset_0_1px_1px_rgba(255,255,255,0.12)]"
                : "border-emerald-400/35 shadow-[0_0_55px_-16px_rgba(16,185,129,0.55),inset_0_1px_1px_rgba(255,255,255,0.08)] hover:border-emerald-300/60"
            }`}
          >
            <DecorativeOrbRays isActive={isSubjectsOpen} />

            <div className="mb-2">
              <PixelBook size="sm" />
            </div>

            <span className="font-pixel text-lg font-bold tracking-[0.14em] text-emerald-300 drop-shadow-[0_0_10px_rgba(16,185,129,0.45)]">
              PRZEDMIOTY
            </span>

            <span className="mt-1.5 text-xs font-medium text-zinc-400">
              {isLoaded
                ? `${formatSubjectsCount(subjects.length)} · ${formatNotesCount(totalNotes)}`
                : "Ładowanie..."}
            </span>

            {!isSubjectsOpen && (
              <span className="mt-3 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-400 transition-colors group-hover:border-emerald-400/30 group-hover:text-emerald-200">
                Najedź, aby rozwinąć
              </span>
            )}
          </motion.button>

          {/* WYSUWANE PROMYKI PRZEDMIOTÓW */}
          <AnimatePresence>
            {isSubjectsOpen && (
              <>
                {subjectRadialItems.map((subject, idx) => {
                  const angle = subjectAngles[idx];
                  const x = Math.cos(angle) * subjectRadii.rx;
                  const y = Math.sin(angle) * subjectRadii.ry;
                  const isMenuOpen = openMenuId === subject.id;

                  return (
                    <motion.div
                      key={subject.id}
                      initial={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      animate={{ x, y, scale: 1, opacity: 1 }}
                      exit={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 270,
                        damping: 23,
                        delay: idx * 0.045,
                      }}
                      onMouseEnter={cancelCloseTimer}
                      className={`absolute left-1/2 top-1/2 -ml-[92px] -mt-[42px] w-[184px] ${
                        isMenuOpen ? "z-50" : "z-30"
                      }`}
                    >
                      <div className="group relative rounded-2xl border border-emerald-400/30 bg-[#0d110f]/95 shadow-[0_12px_32px_-10px_rgba(0,0,0,0.92)] backdrop-blur-md transition-all hover:border-emerald-400/65 hover:shadow-[0_0_26px_-8px_rgba(16,185,129,0.55)]">
                        <div className="overflow-hidden rounded-t-2xl">
                          <div className="h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-slate-300/50" />
                        </div>

                        <div className="absolute right-2 top-2 z-20">
                          <ActionMenu
                            ariaLabel={`Opcje przedmiotu ${subject.name}`}
                            onEdit={() => onEditSubject(subject)}
                            onDelete={() => onDeleteSubject(subject)}
                            onOpenChange={(open) => {
                              setOpenMenuId(open ? subject.id : null);
                              if (open) cancelCloseTimer();
                            }}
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
                      initial={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      animate={{ x, y, scale: 1, opacity: 1 }}
                      exit={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 270,
                        damping: 23,
                        delay: addIdx * 0.045,
                      }}
                      onMouseEnter={cancelCloseTimer}
                      className="absolute left-1/2 top-1/2 z-30 -ml-[88px] -mt-[24px] w-[176px]"
                    >
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={onAddSubjectClick}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300/45 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-3.5 py-2.5 text-xs font-semibold text-white shadow-[0_0_26px_-6px_rgba(16,185,129,0.85)] transition-all hover:border-emerald-200/80"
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
        </motion.div>

        {/* ---------- PRAWY KRĄG: TERMINY ---------- */}
        <motion.div
          animate={{
            x: isSubjectsOpen ? 38 : 0,
            opacity: isSubjectsOpen ? 0.35 : 1,
            scale: isSubjectsOpen ? 0.92 : 1,
          }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          onMouseEnter={() => handleOrbHoverEnter("exams")}
          onMouseLeave={() => handleOrbHoverLeave("exams")}
          className={`relative flex items-center justify-center ${
            isExamsOpen ? "z-30" : "z-10"
          }`}
        >
          {/* Niewidzialna strefa mostka hovera */}
          {isExamsOpen && (
            <div
              aria-hidden="true"
              className="absolute -inset-[155px] z-0 rounded-full"
            />
          )}

          {/* Świecące linie promyków wychodzące z kręgu TERMINY */}
          <AnimatePresence>
            {isExamsOpen && (
              <svg
                viewBox="-320 -260 640 520"
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-[520px] w-[640px] -translate-x-1/2 -translate-y-1/2 overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="examsRayGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#34D399" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.3" />
                  </linearGradient>
                </defs>
                {examAngles.map((angle, idx) => {
                  const x1 = Math.cos(angle) * 112;
                  const y1 = Math.sin(angle) * 112;
                  const x2 = Math.cos(angle) * examRadii.rx;
                  const y2 = Math.sin(angle) * examRadii.ry;
                  return (
                    <g key={idx}>
                      <motion.line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="url(#examsRayGrad)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.85 }}
                        exit={{ pathLength: 0, opacity: 0 }}
                        transition={{
                          duration: 0.34,
                          delay: idx * 0.045,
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
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.045 }}
                      />
                    </g>
                  );
                })}
              </svg>
            )}
          </AnimatePresence>

          {/* GŁÓWNY KRĄG TERMINY */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            onClick={() =>
              setActiveOrb((prev) => (prev === "exams" ? null : "exams"))
            }
            className={`group relative z-20 flex h-56 w-56 flex-col items-center justify-center rounded-full border bg-gradient-to-b from-[#0f1813]/95 via-[#0a0f0c]/95 to-[#070a08]/95 p-5 text-center backdrop-blur-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 ${
              isExamsOpen
                ? "border-emerald-300/65 shadow-[0_0_75px_-10px_rgba(16,185,129,0.75),inset_0_1px_1px_rgba(255,255,255,0.12)]"
                : "border-emerald-400/35 shadow-[0_0_55px_-16px_rgba(16,185,129,0.55),inset_0_1px_1px_rgba(255,255,255,0.08)] hover:border-emerald-300/60"
            }`}
          >
            <DecorativeOrbRays isActive={isExamsOpen} />

            <div className="mb-1.5">
              <PixelTimeCapsule size="sm" />
            </div>

            {isExamsOpen && activeExam && activeExamParts ? (
              <>
                <p className="max-w-[165px] truncate text-xs font-semibold text-zinc-100">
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
                <span className="font-pixel text-lg font-bold tracking-[0.14em] text-emerald-300 drop-shadow-[0_0_10px_rgba(16,185,129,0.45)]">
                  TERMINY
                </span>

                <span className="mt-1.5 max-w-[165px] truncate text-xs font-medium text-zinc-300">
                  {!isLoaded
                    ? "Ładowanie..."
                    : activeExam && activeExamParts
                      ? `${activeExam.title} · ${formatCompactRemaining(activeExamParts)}`
                      : "Brak zaplanowanych testów"}
                </span>

                {!isExamsOpen && (
                  <span className="mt-3 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-zinc-400 transition-colors group-hover:border-emerald-400/30 group-hover:text-emerald-200">
                    Najedź, aby rozwinąć
                  </span>
                )}
              </>
            )}
          </motion.button>

          {/* WYSUWANE PROMYKI TERMINÓW */}
          <AnimatePresence>
            {isExamsOpen && (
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
                      initial={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      animate={{ x, y, scale: 1, opacity: 1 }}
                      exit={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 270,
                        damping: 23,
                        delay: idx * 0.045,
                      }}
                      onMouseEnter={cancelCloseTimer}
                      className="absolute left-1/2 top-1/2 z-30 -ml-[98px] -mt-[44px] w-[196px]"
                    >
                      <div
                        className={`group relative rounded-2xl border bg-[#0d110f]/95 shadow-[0_12px_32px_-10px_rgba(0,0,0,0.92)] backdrop-blur-md transition-all ${
                          isSelected
                            ? "border-emerald-400/65 shadow-[0_0_26px_-8px_rgba(16,185,129,0.65)]"
                            : "border-emerald-400/25 hover:border-emerald-400/55"
                        }`}
                      >
                        <div className="overflow-hidden rounded-t-2xl">
                          <div className="h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-slate-300/50" />
                        </div>

                        <div className="flex items-start justify-between gap-2 p-3">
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
                              className={`mt-1.5 inline-block rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${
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
                      initial={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      animate={{ x, y, scale: 1, opacity: 1 }}
                      exit={{ x: 0, y: 0, scale: 0.35, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 270,
                        damping: 23,
                        delay: addIdx * 0.045,
                      }}
                      onMouseEnter={cancelCloseTimer}
                      className="absolute left-1/2 top-1/2 z-30 -ml-[84px] -mt-[24px] w-[168px]"
                    >
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={onAddExamClick}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300/45 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-3.5 py-2.5 text-xs font-semibold text-white shadow-[0_0_26px_-6px_rgba(16,185,129,0.85)] transition-all hover:border-emerald-200/80"
                      >
                        <Plus className="h-4 w-4 text-emerald-100" />
                        Dodaj termin
                      </motion.button>
                    </motion.div>
                  );
                })()}
              </>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* ================= TELEFON (< md): DOTYKOWE KRĘGI ROZWIJANE W DÓŁ ================= */}
      <div className="flex w-full flex-col items-center gap-10 py-4 md:hidden">
        {/* PRZEDMIOTY MOBILE */}
        <div className="flex w-full flex-col items-center">
          <button
            type="button"
            onClick={() =>
              setActiveOrb((prev) => (prev === "subjects" ? null : "subjects"))
            }
            className={`group relative flex h-48 w-48 flex-col items-center justify-center rounded-full border bg-gradient-to-b from-[#0f1813]/95 via-[#0a0f0c]/95 to-[#070a08]/95 p-5 text-center shadow-[0_0_50px_-14px_rgba(16,185,129,0.6)] backdrop-blur-md ${
              isSubjectsOpen ? "border-emerald-300/65" : "border-emerald-400/35"
            }`}
          >
            <DecorativeOrbRays isActive={isSubjectsOpen} />
            <div className="mb-1.5">
              <PixelBook size="sm" />
            </div>
            <span className="font-pixel text-base font-bold tracking-[0.14em] text-emerald-300">
              PRZEDMIOTY
            </span>
            <span className="mt-1 text-xs text-zinc-400">
              {formatSubjectsCount(subjects.length)} ·{" "}
              {formatNotesCount(totalNotes)}
            </span>
          </button>

          <AnimatePresence>
            {isSubjectsOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex w-full flex-col items-center overflow-hidden"
              >
                <div className="h-5 w-[2px] bg-gradient-to-b from-emerald-400/80 to-emerald-400/20" />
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

        {/* TERMINY MOBILE */}
        <div className="flex w-full flex-col items-center">
          <button
            type="button"
            onClick={() =>
              setActiveOrb((prev) => (prev === "exams" ? null : "exams"))
            }
            className={`group relative flex h-48 w-48 flex-col items-center justify-center rounded-full border bg-gradient-to-b from-[#0f1813]/95 via-[#0a0f0c]/95 to-[#070a08]/95 p-5 text-center shadow-[0_0_50px_-14px_rgba(16,185,129,0.6)] backdrop-blur-md ${
              isExamsOpen ? "border-emerald-300/65" : "border-emerald-400/35"
            }`}
          >
            <DecorativeOrbRays isActive={isExamsOpen} />
            <div className="mb-1.5">
              <PixelTimeCapsule size="sm" />
            </div>
            <span className="font-pixel text-base font-bold tracking-[0.14em] text-emerald-300">
              TERMINY
            </span>
            <span className="mt-1 max-w-[155px] truncate text-xs text-zinc-300">
              {activeExam && activeExamParts
                ? `${activeExam.title} · ${formatCompactRemaining(activeExamParts)}`
                : "Brak terminów"}
            </span>
          </button>

          <AnimatePresence>
            {isExamsOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex w-full flex-col items-center overflow-hidden"
              >
                <div className="h-5 w-[2px] bg-gradient-to-b from-emerald-400/80 to-emerald-400/20" />
                <div className="w-full space-y-2.5">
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

                  {orderedExams.map((exam) => {
                    const parts = getCountdownParts(exam.examDate, nowMs);
                    return (
                      <div
                        key={exam.id}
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
                      </div>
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
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
