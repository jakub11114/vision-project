"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { SubjectColorOption } from "@/types/study";

interface AddNoteModalProps {
  isOpen: boolean;
  subjectName: string;
  color: SubjectColorOption;
  onClose: () => void;
  onAdd: (title: string, content: string) => void;
}

export function AddNoteModal({
  isOpen,
  subjectName,
  color,
  onClose,
  onAdd,
}: AddNoteModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() && !content.trim()) return;

    onAdd(title.trim() || "Notatka bez tytułu", content.trim());
    setTitle("");
    setContent("");
    onClose();
  };

  const canSubmit = Boolean(title.trim() || content.trim());

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-note-title"
        >
          {/* Przyciemnione tło */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />

          {/* Okno dialogowe / bottom sheet */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 360 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-t-3xl border border-white/10 bg-[#101015] shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:rounded-2xl"
          >
            {/* Czerwono-złoty akcent górny */}
            <div className="h-[2px] w-full bg-gradient-to-r from-red-700 via-amber-400 to-red-700" />

            <div className="p-6 pb-8 sm:pb-6">
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-zinc-700 sm:hidden" />

              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                    <span
                      className={`h-2 w-2 rounded-full ${color.dotClass}`}
                      aria-hidden="true"
                    />
                    {subjectName}
                  </div>
                  <h2
                    id="add-note-title"
                    className="text-lg font-semibold tracking-tight text-zinc-50"
                  >
                    Nowa notatka
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Zamknij"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="note-title"
                    className="mb-1.5 block text-sm font-medium text-zinc-300"
                  >
                    Tytuł
                  </label>
                  <input
                    id="note-title"
                    type="text"
                    autoFocus
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="np. Wykład 4 — Zapytania SQL i indeksy"
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-base text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-amber-400/70 focus:bg-black/70 focus:outline-none focus:ring-1 focus:ring-amber-400/25 sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="note-content"
                    className="mb-1.5 block text-sm font-medium text-zinc-300"
                  >
                    Treść notatki
                  </label>
                  <textarea
                    id="note-content"
                    rows={6}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Zapisz najważniejsze pojęcia, wzory, definicje albo pytania na egzamin..."
                    className="w-full resize-y rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-base leading-relaxed text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-amber-400/70 focus:bg-black/70 focus:outline-none focus:ring-1 focus:ring-amber-400/25 sm:text-sm"
                  />
                </div>

                <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] sm:w-auto"
                  >
                    Anuluj
                  </button>
                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className="w-full rounded-xl border border-amber-400/40 bg-gradient-to-r from-red-700 via-red-600 to-red-700 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(220,38,38,0.75)] transition-all hover:border-amber-300/70 hover:from-red-600 hover:to-amber-600/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                  >
                    Zapisz notatkę
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
