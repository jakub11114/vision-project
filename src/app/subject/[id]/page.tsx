"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  Plus,
} from "lucide-react";
import { useStudy } from "@/context/StudyContext";
import { AddNoteModal } from "@/components/AddNoteModal";
import {
  formatNotesCount,
  formatPolishDate,
  getSubjectColor,
} from "@/types/study";

export default function SubjectDetailPage() {
  const params = useParams<{ id: string }>();
  const { isLoaded, getSubjectById, addNote } = useStudy();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const subject = params?.id ? getSubjectById(params.id) : undefined;

  if (!isLoaded) {
    return (
      <main className="mx-auto min-h-dvh max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 h-5 w-36 animate-pulse rounded-md bg-white/10" />
        <div className="mb-8 h-36 animate-pulse rounded-2xl border border-white/[0.07] bg-[#101015]" />
        <div className="space-y-4">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl border border-white/[0.07] bg-[#101015]"
            />
          ))}
        </div>
      </main>
    );
  }

  if (!subject) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-4xl flex-col items-center justify-center px-4 py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-400/10 text-amber-300">
          <BookOpen className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold text-zinc-100">
          Nie znaleziono przedmiotu
        </h1>
        <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
          Ten przedmiot nie istnieje w pamięci przeglądarki albo adres został
          zmieniony.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-gradient-to-r from-red-700 via-red-600 to-red-700 px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(220,38,38,0.75)] transition-all hover:border-amber-300/70"
        >
          <ArrowLeft className="h-4 w-4 text-amber-200" />
          Wróć do przedmiotów
        </Link>
      </main>
    );
  }

  const color = getSubjectColor(subject.color);

  return (
    <main className="mx-auto min-h-dvh max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Przycisk powrotu */}
      <motion.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.25 }}
        className="mb-6"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg py-1 pr-2 text-sm font-medium text-zinc-400 transition-colors hover:text-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Wszystkie przedmioty
        </Link>
      </motion.div>

      {/* Karta nagłówka przedmiotu */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101015]/90 backdrop-blur-md shadow-[0_12px_38px_-14px_rgba(0,0,0,0.85)]"
      >
        <div className={`h-1.5 w-full ${color.barClass}`} />

        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${color.softBgClass} ${color.borderClass} ${color.badgeTextClass}`}
            >
              <BookOpen className="h-6 w-6" strokeWidth={1.8} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-50 sm:text-2xl">
                {subject.name}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-zinc-500" />
                  {formatNotesCount(subject.notes.length)}
                </span>
                <span aria-hidden="true" className="text-zinc-600">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${color.dotClass} shadow-[0_0_8px_currentColor]`}
                    aria-hidden="true"
                  />
                  {color.label}
                </span>
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-gradient-to-r from-red-700 via-red-600 to-red-700 px-4 py-3 text-sm font-medium text-white shadow-[0_0_26px_-6px_rgba(220,38,38,0.8)] transition-all hover:border-amber-300/70 hover:from-red-600 hover:via-red-500 hover:to-amber-600/90 hover:shadow-[0_0_32px_-6px_rgba(245,158,11,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070709] sm:w-auto sm:py-2.5"
          >
            <Plus className="h-4 w-4 text-amber-200" strokeWidth={2.4} />
            Nowa notatka
          </motion.button>
        </div>
      </motion.header>

      {/* Lista notatek */}
      {subject.notes.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#101015]/80 px-6 py-16 text-center"
        >
          <div
            className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border ${color.softBgClass} ${color.borderClass} ${color.badgeTextClass}`}
          >
            <FileText className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-zinc-100">
            Brak notatek z tego przedmiotu
          </h2>
          <p className="mt-1 max-w-xs text-sm text-zinc-400">
            Zapisz pierwszą notatkę z wykładu, ćwiczeń lub przygotowań do
            kolokwium.
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-gradient-to-r from-red-700 via-red-600 to-red-700 px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(220,38,38,0.75)] transition-all hover:border-amber-300/70"
          >
            <Plus className="h-4 w-4 text-amber-200" />
            Dodaj pierwszą notatkę
          </button>
        </motion.div>
      ) : (
        <motion.section
          layout
          aria-label="Lista notatek"
          className="space-y-4"
        >
          <AnimatePresence mode="popLayout">
            {subject.notes.map((note, index) => (
              <motion.article
                key={note.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{
                  duration: 0.3,
                  delay: Math.min(index * 0.04, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="rounded-2xl border border-white/[0.08] bg-[#101015]/90 p-5 backdrop-blur-md shadow-[0_8px_28px_-14px_rgba(0,0,0,0.8)] transition-colors hover:border-amber-400/25 sm:p-6"
              >
                <div className="mb-3 flex flex-col gap-1.5 border-b border-white/[0.06] pb-3 sm:flex-row sm:items-baseline sm:justify-between">
                  <h2 className="text-base font-semibold tracking-tight text-zinc-100 sm:text-lg">
                    {note.title}
                  </h2>
                  <time
                    dateTime={note.createdAt}
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs text-zinc-500"
                  >
                    <Clock className="h-3.5 w-3.5 text-amber-400/70" />
                    {formatPolishDate(note.createdAt)}
                  </time>
                </div>

                {note.content ? (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                    {note.content}
                  </p>
                ) : (
                  <p className="text-sm italic text-zinc-500">
                    Brak dodatkowej treści.
                  </p>
                )}
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.section>
      )}

      <AddNoteModal
        isOpen={isModalOpen}
        subjectName={subject.name}
        color={color}
        onClose={() => setIsModalOpen(false)}
        onAdd={(title, content) => {
          addNote(subject.id, title, content);
        }}
      />
    </main>
  );
}
