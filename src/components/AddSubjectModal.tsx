"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { SUBJECT_COLORS, SubjectColorId } from "@/types/study";

interface AddSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (name: string, color: SubjectColorId) => void;
}

export function AddSubjectModal({
  isOpen,
  onClose,
  onAdd,
}: AddSubjectModalProps) {
  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] = useState<SubjectColorId>("crimson");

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
    if (!name.trim()) return;

    onAdd(name, selectedColor);
    setName("");
    setSelectedColor("crimson");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-subject-title"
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

          {/* Okno dialogowe / bottom sheet na telefonie */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 360 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-t-3xl border border-white/10 bg-[#101015] shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:rounded-2xl"
          >
            {/* Czerwono-złoty akcent górny */}
            <div className="h-[2px] w-full bg-gradient-to-r from-red-700 via-amber-400 to-red-700" />

            <div className="p-6 pb-8 sm:pb-6">
              {/* Uchwyt wizualny na telefonie */}
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-zinc-700 sm:hidden" />

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2
                    id="add-subject-title"
                    className="text-lg font-semibold tracking-tight text-zinc-50"
                  >
                    Nowy przedmiot
                  </h2>
                  <p className="mt-0.5 text-sm text-zinc-400">
                    Nadaj nazwę i wybierz kolor karty.
                  </p>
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

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="subject-name"
                    className="mb-1.5 block text-sm font-medium text-zinc-300"
                  >
                    Nazwa przedmiotu
                  </label>
                  <input
                    id="subject-name"
                    type="text"
                    autoFocus
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="np. Bazy danych, Fizyka, Statystyka..."
                    className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-base text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-amber-400/70 focus:bg-black/70 focus:outline-none focus:ring-1 focus:ring-amber-400/25 sm:text-sm"
                  />
                </div>

                <div>
                  <span className="mb-2.5 block text-sm font-medium text-zinc-300">
                    Kolor
                  </span>
                  <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8 sm:gap-2">
                    {SUBJECT_COLORS.map((color) => {
                      const isSelected = selectedColor === color.id;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          onClick={() => setSelectedColor(color.id)}
                          title={color.label}
                          aria-label={`Wybierz kolor ${color.label}`}
                          aria-pressed={isSelected}
                          className="relative flex h-11 w-full items-center justify-center rounded-xl transition-transform active:scale-95 sm:h-10"
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="selectedColorRing"
                              transition={{
                                type: "spring",
                                stiffness: 450,
                                damping: 32,
                              }}
                              className={`absolute inset-0 rounded-xl ring-2 ring-offset-2 ring-offset-[#101015] ${color.ringClass}`}
                            />
                          )}
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-full ${color.dotClass} shadow-sm`}
                          >
                            {isSelected && (
                              <Check
                                className="h-4 w-4 text-zinc-950"
                                strokeWidth={2.8}
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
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
                    disabled={!name.trim()}
                    className="w-full rounded-xl border border-amber-400/40 bg-gradient-to-r from-red-700 via-red-600 to-red-700 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(220,38,38,0.75)] transition-all hover:border-amber-300/70 hover:from-red-600 hover:to-amber-600/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                  >
                    Dodaj przedmiot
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
