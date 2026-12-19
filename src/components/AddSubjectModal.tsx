"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface AddSubjectModalProps {
  isOpen: boolean;
  mode?: "create" | "edit";
  initialName?: string;
  onClose: () => void;
  onSave: (name: string) => Promise<unknown> | void;
}

export function AddSubjectModal({
  isOpen,
  mode = "create",
  initialName = "",
  onClose,
  onSave,
}: AddSubjectModalProps) {
  const [name, setName] = useState(initialName);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setIsSaving(false);
    }
  }, [isOpen, initialName]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || isSaving) return;

    setIsSaving(true);
    try {
      await onSave(name);
      setName("");
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const isEdit = mode === "edit";

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="subject-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !isSaving && onClose()}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 360 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-t-3xl border border-white/10 bg-[#0d110f] shadow-[0_24px_80px_rgba(0,0,0,0.88)] sm:rounded-2xl"
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-slate-300/60" />

            <div className="p-6 pb-8 sm:pb-6">
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-zinc-700 sm:hidden" />

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2
                    id="subject-modal-title"
                    className="text-lg font-semibold tracking-tight text-zinc-50"
                  >
                    {isEdit ? "Edytuj przedmiot" : "Nowy przedmiot"}
                  </h2>
                  <p className="mt-0.5 text-sm text-zinc-400">
                    {isEdit
                      ? "Zmień nazwę wybranego przedmiotu."
                      : "Podaj nazwę przedmiotu, aby utworzyć nową kartę."}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={onClose}
                  aria-label="Zamknij"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-200 disabled:opacity-40"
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
                    disabled={isSaving}
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="np. Bazy danych, Fizyka, Statystyka..."
                    className="w-full rounded-xl border border-white/10 bg-black/55 px-3.5 py-2.5 text-base text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-emerald-400/70 focus:bg-black/75 focus:outline-none focus:ring-1 focus:ring-emerald-400/25 disabled:opacity-60 sm:text-sm"
                  />
                </div>

                <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={onClose}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] disabled:opacity-40 sm:w-auto"
                  >
                    Anuluj
                  </button>
                  <button
                    type="submit"
                    disabled={!name.trim() || isSaving}
                    className="w-full rounded-xl border border-emerald-300/40 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)] transition-all hover:border-emerald-200/70 hover:from-emerald-700 hover:to-teal-600/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                  >
                    {isSaving
                      ? "Zapisywanie..."
                      : isEdit
                        ? "Zapisz zmiany"
                        : "Dodaj przedmiot"}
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
