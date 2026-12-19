"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import type { QuizQuestion } from "@/types/study";

interface QuizModalProps {
  isOpen: boolean;
  noteTitle: string;
  questions: QuizQuestion[];
  isLoading: boolean;
  error: string | null;
  saveWarning: string | null;
  onClose: () => void;
  onRegenerate: () => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export function QuizModal({
  isOpen,
  noteTitle,
  questions,
  isLoading,
  error,
  saveWarning,
  onClose,
  onRegenerate,
}: QuizModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setIsFinished(false);
  }, [questions, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const currentQuestion = questions[currentIndex];
  const score = answers.filter(Boolean).length;
  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  const handleSelectOption = (optionIndex: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(optionIndex);
    const isCorrect = optionIndex === currentQuestion.correctIndex;
    setAnswers((prev) => [...prev, isCorrect]);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= total) {
      setIsFinished(true);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setIsFinished(false);
  };

  const getScoreFeedback = () => {
    if (percentage === 100) return "Perfekcyjnie! Masz ten materiał w małym palcu.";
    if (percentage >= 75) return "Świetny wynik! Jeszcze chwila i egzamin w kieszeni.";
    if (percentage >= 50) return "Dobry start — przejrzyj wyjaśnienia i spróbuj jeszcze raz.";
    return "Warto wrócić na chwilę do notatki i powtórzyć najważniejsze pojęcia.";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 360 }}
            className="relative z-10 max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0d110f] shadow-[0_24px_80px_rgba(0,0,0,0.9)] sm:rounded-2xl"
          >
            <div className="sticky top-0 z-10 h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-slate-300/60" />

            <div className="p-6 pb-8 sm:pb-6">
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-zinc-700 sm:hidden" />

              {/* Nagłówek */}
              <div className="mb-5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300/90">
                    <BrainCircuit className="h-3.5 w-3.5 text-emerald-400" />
                    Quiz ABCD · {noteTitle}
                  </div>
                  <h2
                    id="quiz-modal-title"
                    className="text-lg font-semibold tracking-tight text-zinc-50"
                  >
                    {isFinished ? "Podsumowanie wyniku" : "Sprawdź swoją wiedzę"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Zamknij"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Ostrzeżenie zapisu do bazy (nieblokujące) */}
              {saveWarning && !isLoading && !error && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-400/25 bg-amber-950/25 px-3.5 py-2.5 text-xs text-amber-200/90">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>{saveWarning}</span>
                </div>
              )}

              {/* Stan ładowania */}
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/10">
                    <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
                  </div>
                  <p className="text-base font-medium text-zinc-100">
                    Generowanie pytań...
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-zinc-400">
                    Gemini układa quiz ABCD z wyjaśnieniami na podstawie Twojej
                    notatki.
                  </p>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/25 bg-red-950/25 px-5 py-10 text-center">
                  <AlertTriangle className="mb-3 h-7 w-7 text-red-400" />
                  <p className="text-sm leading-relaxed text-red-200">{error}</p>
                  <button
                    type="button"
                    onClick={onRegenerate}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl border border-emerald-300/40 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-4 py-2 text-sm font-medium text-white transition-all hover:border-emerald-200/70"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Spróbuj ponownie
                  </button>
                </div>
              ) : isFinished ? (
                /* Ekran podsumowania */
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center"
                >
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-emerald-500/20 to-slate-400/10 text-emerald-300 shadow-[0_0_32px_-8px_rgba(16,185,129,0.65)]">
                    <Trophy className="h-8 w-8" />
                  </div>

                  <p className="font-display text-4xl font-bold tracking-tight text-emerald-300">
                    {percentage}%
                  </p>
                  <p className="mt-1 text-sm font-medium text-zinc-200">
                    {score} z {total} poprawnych odpowiedzi
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-zinc-400">
                    {getScoreFeedback()}
                  </p>

                  {/* Mini podgląd odpowiedzi */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    {answers.map((isCorrect, idx) => (
                      <span
                        key={idx}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          isCorrect
                            ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
                            : "border-red-400/35 bg-red-500/15 text-red-300"
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        Pyt. {idx + 1}
                      </span>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-300/40 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)] transition-all hover:border-emerald-200/70"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Rozwiąż ponownie
                    </button>
                    <button
                      type="button"
                      onClick={onRegenerate}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-emerald-400/35 hover:text-emerald-300"
                    >
                      <Sparkles className="h-4 w-4 text-emerald-400" />
                      Wygeneruj nowy quiz
                    </button>
                  </div>
                </motion.div>
              ) : currentQuestion ? (
                /* Pytanie quizowe */
                <div>
                  <div className="mb-3 flex items-center justify-between text-xs font-medium text-zinc-400">
                    <span>
                      Pytanie{" "}
                      <strong className="text-emerald-300">
                        {currentIndex + 1}
                      </strong>{" "}
                      z {total}
                    </span>
                    <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-300">
                      Wynik: {score}
                    </span>
                  </div>

                  <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-teal-300"
                      initial={false}
                      animate={{
                        width: `${((currentIndex + 1) / total) * 100}%`,
                      }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                    />
                  </div>

                  <h3 className="mb-4 text-base font-semibold leading-snug text-zinc-50 sm:text-lg">
                    {currentQuestion.question}
                  </h3>

                  <div className="space-y-2.5">
                    {currentQuestion.options.map((option, idx) => {
                      const hasAnswered = selectedOption !== null;
                      const isPicked = selectedOption === idx;
                      const isCorrect = idx === currentQuestion.correctIndex;

                      let styleClass =
                        "border-white/10 bg-black/45 text-zinc-200 hover:border-emerald-400/45 hover:bg-emerald-950/25";
                      if (hasAnswered) {
                        if (isCorrect) {
                          styleClass =
                            "border-emerald-400/70 bg-emerald-500/15 text-emerald-100";
                        } else if (isPicked) {
                          styleClass =
                            "border-red-400/70 bg-red-500/15 text-red-200";
                        } else {
                          styleClass =
                            "border-white/[0.06] bg-black/30 text-zinc-500";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={hasAnswered}
                          onClick={() => handleSelectOption(idx)}
                          className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-all disabled:cursor-default ${styleClass}`}
                        >
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${
                              hasAnswered && isCorrect
                                ? "border-emerald-400/60 bg-emerald-400/20 text-emerald-200"
                                : hasAnswered && isPicked
                                  ? "border-red-400/60 bg-red-400/20 text-red-200"
                                  : "border-white/12 bg-white/[0.04] text-zinc-400"
                            }`}
                          >
                            {OPTION_LETTERS[idx]}
                          </span>
                          <span className="flex-1 leading-relaxed">
                            {option}
                          </span>
                          {hasAnswered && isCorrect && (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          )}
                          {hasAnswered && isPicked && !isCorrect && (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Wyjaśnienie odpowiedzi */}
                  <AnimatePresence>
                    {selectedOption !== null && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-950/25 p-3.5 text-xs leading-relaxed text-zinc-300 sm:text-sm"
                      >
                        <span className="font-semibold text-emerald-300">
                          Wyjaśnienie:{" "}
                        </span>
                        {currentQuestion.explanation}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Stopka z przyciskiem dalej */}
                  <div className="mt-5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={onRegenerate}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:border-emerald-400/35 hover:text-emerald-300"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                      Nowe pytania
                    </button>

                    {selectedOption !== null && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/40 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)] transition-all hover:border-emerald-200/70"
                      >
                        {currentIndex + 1 >= total
                          ? "Zobacz wynik"
                          : "Następne pytanie"}
                        <ArrowRight className="h-4 w-4" />
                      </motion.button>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
