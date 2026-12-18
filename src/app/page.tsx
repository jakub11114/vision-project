"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, Plus } from "lucide-react";
import { useStudy } from "@/context/StudyContext";
import { SubjectCard } from "@/components/SubjectCard";
import { AddSubjectModal } from "@/components/AddSubjectModal";
import { formatNotesCount, formatSubjectsCount } from "@/types/study";

export default function HomePage() {
  const { subjects, isLoaded, addSubject } = useStudy();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const totalNotes = subjects.reduce(
    (sum, subject) => sum + subject.notes.length,
    0
  );

  return (
    <main className="mx-auto min-h-dvh max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Nagłówek strony */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-neutral-200/80 bg-white px-3 py-1 text-xs font-medium text-neutral-600 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <GraduationCap className="h-3.5 w-3.5 text-neutral-800" />
            Notatnik studiów
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
            Twoje przedmioty
          </h1>

          <p className="mt-1.5 text-sm text-neutral-500">
            {isLoaded
              ? `${formatSubjectsCount(subjects.length)} · ${formatNotesCount(totalNotes)}`
              : "Ładowanie materiałów..."}
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 sm:w-auto sm:py-2.5"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          Nowy przedmiot
        </motion.button>
      </motion.header>

      {/* Siatka kart przedmiotów */}
      {!isLoaded ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((skeleton) => (
            <div
              key={skeleton}
              className="h-44 animate-pulse rounded-2xl border border-neutral-200/70 bg-white"
            />
          ))}
        </div>
      ) : subjects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-neutral-900">
            Brak przedmiotów
          </h2>
          <p className="mt-1 max-w-xs text-sm text-neutral-500">
            Dodaj swój pierwszy przedmiot, aby zacząć zbierać notatki z wykładów
            i ćwiczeń.
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            <Plus className="h-4 w-4" />
            Dodaj pierwszy przedmiot
          </button>
        </motion.div>
      ) : (
        <motion.section
          layout
          aria-label="Lista przedmiotów"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {subjects.map((subject, index) => (
              <SubjectCard key={subject.id} subject={subject} index={index} />
            ))}
          </AnimatePresence>
        </motion.section>
      )}

      <AddSubjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={(name, color) => {
          addSubject(name, color);
        }}
      />
    </main>
  );
}
