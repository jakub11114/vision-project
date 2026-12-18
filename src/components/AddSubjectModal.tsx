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
  const [selectedColor, setSelectedColor] = useState<SubjectColorId>("indigo");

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
    setSelectedColor("indigo");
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
            className="fixed inset-0 bg-neutral-950/35 backdrop-blur-[2px]"
          />

          {/* Okno dialogowe / bottom sheet na telefonie */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 360 }}
            className="relative z-10 w-full max-w-md rounded-t-3xl border border-neutral-200/80 bg-white p-6 pb-8 shadow-2xl sm:rounded-2xl sm:pb-6"
          >
            {/* Uchwyt wizualny na telefonie */}
            <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" />

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2
                  id="add-subject-title"
                  className="text-lg font-semibold tracking-tight text-neutral-900"
                >
                  Nowy przedmiot
                </h2>
                <p className="mt-0.5 text-sm text-neutral-500">
                  Nadaj nazwę i wybierz kolor karty.
                </p>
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

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="subject-name"
                  className="mb-1.5 block text-sm font-medium text-neutral-700"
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
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 text-base text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-neutral-900 focus:bg-white focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <span className="mb-2.5 block text-sm font-medium text-neutral-700">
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
                            className={`absolute inset-0 rounded-xl ring-2 ring-offset-2 ${color.ringClass}`}
                          />
                        )}
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full ${color.barClass} shadow-xs`}
                        >
                          {isSelected && (
                            <Check
                              className="h-4 w-4 text-white"
                              strokeWidth={2.5}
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
                  className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 sm:w-auto"
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  disabled={!name.trim()}
                  className="w-full rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                >
                  Dodaj przedmiot
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
