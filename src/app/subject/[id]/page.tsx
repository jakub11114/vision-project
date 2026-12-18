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
        <div className="mb-6 h-5 w-36 animate-pulse rounded-md bg-neutral-200/70" />
        <div className="mb-8 h-36 animate-pulse rounded-2xl border border-neutral-200/70 bg-white" />
        <div className="space-y-4">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl border border-neutral-200/70 bg-white"
            />
          ))}
        </div>
      </main>
    );
  }

  if (!subject) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-4xl flex-col items-center justify-center px-4 py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
          <BookOpen className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold text-neutral-900">
          Nie znaleziono przedmiotu
        </h1>
        <p className="mt-1.5 max-w-sm text-sm text-neutral-500">
          Ten przedmiot nie istnieje w pamięci przeglądarki albo adres został
          zmieniony.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          <ArrowLeft className="h-4 w-4" />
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
          className="inline-flex items-center gap-2 rounded-lg py-1 pr-2 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900"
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
        className="mb-8 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className={`h-2 w-full ${color.barClass}`} />

        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${color.softBgClass} ${color.borderClass} ${color.badgeTextClass}`}
            >
              <BookOpen className="h-6 w-6" strokeWidth={1.8} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl">
                {subject.name}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500">
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-neutral-400" />
                  {formatNotesCount(subject.notes.length)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${color.barClass}`}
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 sm:w-auto sm:py-2.5"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            Nowa notatka
          </motion.button>
        </div>
      </motion.header>

      {/* Lista notatek */}
      {subject.notes.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center"
        >
          <div
            className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border ${color.softBgClass} ${color.borderClass} ${color.badgeTextClass}`}
          >
            <FileText className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-neutral-900">
            Brak notatek z tego przedmiotu
          </h2>
          <p className="mt-1 max-w-xs text-sm text-neutral-500">
            Zapisz pierwszą notatkę z wykładu, ćwiczeń lub przygotowań do
            kolokwium.
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            <Plus className="h-4 w-4" />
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
                className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-neutral-300/80 sm:p-6"
              >
                <div className="mb-3 flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between">
                  <h2 className="text-base font-semibold tracking-tight text-neutral-900 sm:text-lg">
                    {note.title}
                  </h2>
                  <time
                    dateTime={note.createdAt}
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs text-neutral-400"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {formatPolishDate(note.createdAt)}
                  </time>
                </div>

                {note.content ? (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
                    {note.content}
                  </p>
                ) : (
                  <p className="text-sm italic text-neutral-400">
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
