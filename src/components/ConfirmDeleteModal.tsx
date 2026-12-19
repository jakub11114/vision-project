"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2, X } from "lucide-react";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onClose: () => void;
  onConfirm: () => Promise<unknown> | void;
}

export function ConfirmDeleteModal({
  isOpen,
  title,
  description,
  confirmLabel = "Usuń",
  onClose,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsDeleting(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  const handleConfirm = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => !isDeleting && onClose()}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 360 }}
            className="relative z-10 w-full max-w-sm overflow-hidden rounded-t-3xl border border-red-500/25 bg-[#0d110f] shadow-[0_24px_80px_rgba(0,0,0,0.9)] sm:rounded-2xl"
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-red-700 via-red-500 to-slate-300/45" />

            <div className="p-6 pb-8 sm:pb-6">
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-zinc-700 sm:hidden" />

              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/15 text-red-400">
                  <Trash2 className="h-5 w-5" />
                </div>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={onClose}
                  aria-label="Zamknij"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/5 hover:text-zinc-200 disabled:opacity-40"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h2
                id="confirm-delete-title"
                className="text-lg font-semibold tracking-tight text-zinc-50"
              >
                {title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                {description}
              </p>

              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={onClose}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] disabled:opacity-40 sm:w-auto"
                >
                  Anuluj
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirm}
                  className="w-full rounded-xl border border-red-400/40 bg-gradient-to-r from-red-700 to-red-600 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(220,38,38,0.8)] transition-all hover:from-red-600 hover:to-red-500 active:scale-[0.99] disabled:opacity-40 sm:w-auto"
                >
                  {isDeleting ? "Usuwanie..." : confirmLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
