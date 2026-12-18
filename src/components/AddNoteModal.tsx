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
            className="fixed inset-0 bg-neutral-950/35 backdrop-blur-[2px]"
          />

          {/* Okno dialogowe / bottom sheet */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 360 }}
            className="relative z-10 w-full max-w-lg rounded-t-3xl border border-neutral-200/80 bg-white p-6 pb-8 shadow-2xl sm:rounded-2xl sm:pb-6"
          >
            <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" />

            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                  <span
                    className={`h-2 w-2 rounded-full ${color.barClass}`}
                    aria-hidden="true"
                  />
                  {subjectName}
                </div>
                <h2
                  id="add-note-title"
                  className="text-lg font-semibold tracking-tight text-neutral-900"
                >
                  Nowa notatka
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Zamknij"
                className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="note-title"
                  className="mb-1.5 block text-sm font-medium text-neutral-700"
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
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 text-base text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-neutral-900 focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="note-content"
                  className="mb-1.5 block text-sm font-medium text-neutral-700"
                >
                  Treść notatki
                </label>
                <textarea
                  id="note-content"
                  rows={6}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Zapisz najważniejsze pojęcia, wzory, definicje albo pytania na egzamin..."
                  className="w-full resize-y rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 text-base leading-relaxed text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-neutral-900 focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 sm:w-auto"
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                >
                  Zapisz notatkę
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
