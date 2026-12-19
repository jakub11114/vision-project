"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, GraduationCap, Plus, RefreshCw } from "lucide-react";
import { useStudy } from "@/context/StudyContext";
import { SubjectCard } from "@/components/SubjectCard";
import { AddSubjectModal } from "@/components/AddSubjectModal";
import { AddExamModal } from "@/components/AddExamModal";
import { ExamCountdownPanel } from "@/components/ExamCountdownPanel";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import {
  Subject,
  formatNotesCount,
  formatSubjectsCount,
} from "@/types/study";

export default function HomePage() {
  const {
    subjects,
    exams,
    isLoaded,
    error,
    refreshSubjects,
    addSubject,
    updateSubject,
    deleteSubject,
    addExam,
    deleteExam,
  } = useStudy();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAddExamOpen, setIsAddExamOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

  const totalNotes = subjects.reduce(
    (sum, subject) => sum + subject.notes.length,
    0
  );

  return (
    <main className="mx-auto min-h-dvh max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Nagłówek strony */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <div className="mb-4 inline-flex items-center gap-2.5 rounded-xl border border-emerald-400/30 bg-gradient-to-r from-emerald-950/55 via-[#0f1512]/90 to-slate-900/50 px-3.5 py-2 shadow-[0_0_26px_-10px_rgba(16,185,129,0.6)] sm:px-4 sm:py-2.5">
            <span
              className="h-2.5 w-2.5 shrink-0 bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.95)]"
              aria-hidden="true"
            />
            <span className="font-pixel text-lg font-bold tracking-[0.14em] text-emerald-300 drop-shadow-[0_0_12px_rgba(16,185,129,0.5)] sm:text-xl">
              VISION
            </span>
            <span
              className="font-pixel text-base text-slate-400/80"
              aria-hidden="true"
            >
              ·
            </span>
            <span className="font-pixel text-sm font-medium tracking-wide text-zinc-200 sm:text-base">
              Notatnik studiów
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
            Twoje przedmioty
          </h1>

          <div className="mt-2 h-[2px] w-14 rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-transparent" />

          <p className="mt-2.5 text-sm text-zinc-400">
            {isLoaded
              ? `${formatSubjectsCount(subjects.length)} · ${formatNotesCount(totalNotes)}`
              : "Łączenie z bazą danych..."}
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300/40 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-4 py-3 text-sm font-medium text-white shadow-[0_0_26px_-6px_rgba(16,185,129,0.75)] transition-all hover:border-emerald-200/70 hover:from-emerald-700 hover:via-emerald-500 hover:to-teal-600/90 hover:shadow-[0_0_32px_-6px_rgba(52,211,153,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060807] sm:w-auto sm:py-2.5"
        >
          <Plus className="h-4 w-4 text-emerald-100" strokeWidth={2.4} />
          Nowy przedmiot
        </motion.button>
      </motion.header>

      {/* Baner błędu połączenia z Supabase */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-500/30 bg-red-950/35 p-4 text-sm text-red-200 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <p className="leading-relaxed">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void refreshSubjects()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-emerald-400/30 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-emerald-200 transition-colors hover:bg-white/10"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Odśwież
          </button>
        </motion.div>
      )}

      {/* Główny układ: po lewej przedmioty, po prawej licznik czasu do testów */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        <div className="min-w-0 flex-1">
          {!isLoaded ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-44 animate-pulse rounded-2xl border border-white/[0.07] bg-[#0d110f]"
                />
              ))}
            </div>
          ) : subjects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0d110f]/80 px-6 py-16 text-center"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h2 className="text-base font-semibold text-zinc-100">
                Brak przedmiotów
              </h2>
              <p className="mt-1 max-w-xs text-sm text-zinc-400">
                Dodaj swój pierwszy przedmiot, aby zacząć zapisywać notatki w
                bazie Supabase.
              </p>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/40 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)] transition-all hover:border-emerald-200/70"
              >
                <Plus className="h-4 w-4 text-emerald-100" />
                Dodaj pierwszy przedmiot
              </button>
            </motion.div>
          ) : (
            <motion.section
              layout
              aria-label="Lista przedmiotów"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <AnimatePresence mode="popLayout">
                {subjects.map((subject, index) => (
                  <SubjectCard
                    key={subject.id}
                    subject={subject}
                    index={index}
                    onEdit={(item) => setEditingSubject(item)}
                    onDelete={(item) => setDeletingSubject(item)}
                  />
                ))}
              </AnimatePresence>
            </motion.section>
          )}
        </div>

        {/* Panel licznika czasu do testów z prawej strony */}
        <div className="w-full shrink-0 lg:sticky lg:top-8 lg:w-[340px]">
          <ExamCountdownPanel
            exams={exams}
            isLoaded={isLoaded}
            onAddClick={() => setIsAddExamOpen(true)}
            onDeleteExam={(examId) => {
              void deleteExam(examId);
            }}
          />
        </div>
      </div>

      {/* Modal dodawania przedmiotu */}
      <AddSubjectModal
        isOpen={isCreateModalOpen}
        mode="create"
        onClose={() => setIsCreateModalOpen(false)}
        onSave={async (name) => {
          await addSubject(name);
        }}
      />

      {/* Modal edycji przedmiotu */}
      <AddSubjectModal
        isOpen={Boolean(editingSubject)}
        mode="edit"
        initialName={editingSubject?.name ?? ""}
        onClose={() => setEditingSubject(null)}
        onSave={async (name) => {
          if (editingSubject) {
            await updateSubject(editingSubject.id, name);
          }
        }}
      />

      {/* Modal dodawania nowego terminu testu */}
      <AddExamModal
        isOpen={isAddExamOpen}
        onClose={() => setIsAddExamOpen(false)}
        onSave={async (title, examDateIso) => {
          await addExam(title, examDateIso);
        }}
      />

      {/* Potwierdzenie usunięcia przedmiotu */}
      <ConfirmDeleteModal
        isOpen={Boolean(deletingSubject)}
        title="Usunąć przedmiot?"
        description={
          deletingSubject
            ? deletingSubject.notes.length > 0
              ? `Przedmiot „${deletingSubject.name}” oraz wszystkie jego notatki (${formatNotesCount(deletingSubject.notes.length)}) zostaną trwale usunięte z bazy danych.`
              : `Przedmiot „${deletingSubject.name}” zostanie trwale usunięty z bazy danych.`
            : ""
        }
        confirmLabel="Usuń przedmiot"
        onClose={() => setDeletingSubject(null)}
        onConfirm={async () => {
          if (deletingSubject) {
            await deleteSubject(deletingSubject.id);
          }
        }}
      />
    </main>
  );
}
