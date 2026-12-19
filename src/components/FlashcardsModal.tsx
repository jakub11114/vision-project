"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Layers,
  Loader2,
  RefreshCw,
  RotateCw,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import type { Flashcard } from "@/types/study";

interface FlashcardsModalProps {
  isOpen: boolean;
  noteTitle: string;
  cards: Flashcard[];
  isLoading: boolean;
  error: string | null;
  saveWarning: string | null;
  onClose: () => void;
  onRegenerate: () => void;
}

export function FlashcardsModal({
  isOpen,
  noteTitle,
  cards,
  isLoading,
  error,
  saveWarning,
  onClose,
  onRegenerate,
}: FlashcardsModalProps) {
  const [deck, setDeck] = useState<Flashcard[]>(cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setDeck(cards);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [cards, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (isLoading || deck.length === 0) return;

      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (event.key === "ArrowRight") {
        setIsFlipped(false);
        setCurrentIndex((prev) => Math.min(deck.length - 1, prev + 1));
      } else if (event.key === "ArrowLeft") {
        setIsFlipped(false);
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, deck.length, onClose]);

  const handleShuffle = () => {
    if (deck.length <= 1) return;
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setDeck(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const currentCard = deck[currentIndex];
  const progressPercent =
    deck.length > 0 ? ((currentIndex + 1) / deck.length) * 100 : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="flashcards-modal-title"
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
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-t-3xl border border-white/10 bg-[#0d110f] shadow-[0_24px_80px_rgba(0,0,0,0.9)] sm:rounded-2xl"
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-slate-300/60" />

            <div className="p-6 pb-8 sm:pb-6">
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-zinc-700 sm:hidden" />

              {/* Nagłówek */}
              <div className="mb-5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300/90">
                    <Layers className="h-3.5 w-3.5 text-emerald-400" />
                    Fiszki AI · {noteTitle}
                  </div>
                  <h2
                    id="flashcards-modal-title"
                    className="text-lg font-semibold tracking-tight text-zinc-50"
                  >
                    Powtórka z notatki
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
                    Generowanie fiszek...
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-zinc-400">
                    Gemini analizuje treść Twojej notatki i układa kluczowe
                    pojęcia do zapamiętania.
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
              ) : currentCard ? (
                <div>
                  {/* Pasek postępu */}
                  <div className="mb-4 flex items-center justify-between text-xs font-medium text-zinc-400">
                    <span>
                      Fiszka{" "}
                      <strong className="text-emerald-300">
                        {currentIndex + 1}
                      </strong>{" "}
                      z {deck.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleShuffle}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-zinc-400 transition-colors hover:bg-white/[0.05] hover:text-emerald-300"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      Potasuj
                    </button>
                  </div>

                  <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-teal-300"
                      initial={false}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                    />
                  </div>

                  {/* Karta fiszki z płynnym odwracaniem */}
                  <button
                    type="button"
                    onClick={() => setIsFlipped((prev) => !prev)}
                    className={`group relative flex min-h-[220px] w-full flex-col items-center justify-center rounded-2xl border p-6 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 sm:min-h-[240px] sm:p-8 ${
                      isFlipped
                        ? "border-emerald-400/45 bg-gradient-to-br from-emerald-950/50 via-[#0f1713] to-black/80 shadow-[0_0_32px_-12px_rgba(16,185,129,0.5)]"
                        : "border-white/12 bg-black/45 hover:border-emerald-400/30 hover:bg-black/60"
                    }`}
                  >
                    <span
                      className={`mb-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                        isFlipped
                          ? "border-emerald-400/35 bg-emerald-400/15 text-emerald-300"
                          : "border-white/10 bg-white/[0.04] text-zinc-400"
                      }`}
                    >
                      {isFlipped ? "Odpowiedź" : "Pytanie / Pojęcie"}
                    </span>

                    <AnimatePresence mode="wait">
                      <motion.p
                        key={`${currentIndex}-${isFlipped ? "back" : "front"}`}
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.18 }}
                        className={`max-w-md whitespace-pre-wrap leading-relaxed ${
                          isFlipped
                            ? "text-base text-emerald-50 sm:text-lg"
                            : "font-display text-lg font-semibold text-zinc-50 sm:text-xl"
                        }`}
                      >
                        {isFlipped ? currentCard.back : currentCard.front}
                      </motion.p>
                    </AnimatePresence>

                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs text-zinc-500 transition-colors group-hover:text-emerald-300/80">
                      <RotateCw className="h-3.5 w-3.5" />
                      Kliknij kartę lub naciśnij Spację, aby odwrócić
                    </span>
                  </button>

                  {/* Nawigacja */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={currentIndex === 0}
                        onClick={() => {
                          setIsFlipped(false);
                          setCurrentIndex((prev) => Math.max(0, prev - 1));
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Poprzednia
                      </button>

                      <button
                        type="button"
                        disabled={currentIndex === deck.length - 1}
                        onClick={() => {
                          setIsFlipped(false);
                          setCurrentIndex((prev) =>
                            Math.min(deck.length - 1, prev + 1)
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-300/40 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-3.5 py-2 text-sm font-medium text-white shadow-[0_0_20px_-6px_rgba(16,185,129,0.7)] transition-all hover:border-emerald-200/70 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        Następna
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={onRegenerate}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-emerald-400/35 hover:text-emerald-300"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                      Wygeneruj nowe
                    </button>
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
