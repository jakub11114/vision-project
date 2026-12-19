"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useStudy } from "@/context/StudyContext";
import { ExamsMoonWidget, SubjectsSunHub } from "@/components/SunburstHub";
import { AddSubjectModal } from "@/components/AddSubjectModal";
import { AddExamModal } from "@/components/AddExamModal";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import { Subject, formatNotesCount } from "@/types/study";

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

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Górny pasek: na desktopie pływający u góry, żeby słońce PRZEDMIOTY było dokładnie w pionowym centrum ekranu */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="z-30 flex items-start justify-between gap-4 md:pointer-events-none md:absolute md:inset-x-6 md:top-7 lg:inset-x-8"
      >
        <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-xl border border-emerald-400/30 bg-gradient-to-r from-emerald-950/55 via-[#0f1512]/90 to-slate-900/50 px-3.5 py-2 shadow-[0_0_26px_-10px_rgba(16,185,129,0.6)] sm:px-4 sm:py-2.5">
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

        {/* Pikselowy księżyc TERMINY w prawym górnym rogu */}
        <div className="pointer-events-auto">
          <ExamsMoonWidget
            exams={exams}
            isLoaded={isLoaded}
            onAddExamClick={() => setIsAddExamOpen(true)}
            onDeleteExam={(examId) => {
              void deleteExam(examId);
            }}
          />
        </div>
      </motion.header>

      {/* Baner błędu połączenia z Supabase */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex flex-col gap-3 rounded-2xl border border-red-500/30 bg-red-950/35 p-4 text-sm text-red-200 sm:flex-row sm:items-center sm:justify-between"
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

      {/* Wielkie centralne słońce PRZEDMIOTY z promykami */}
      <SubjectsSunHub
        subjects={subjects}
        isLoaded={isLoaded}
        onAddSubjectClick={() => setIsCreateModalOpen(true)}
        onEditSubject={(item) => setEditingSubject(item)}
        onDeleteSubject={(item) => setDeletingSubject(item)}
      />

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
