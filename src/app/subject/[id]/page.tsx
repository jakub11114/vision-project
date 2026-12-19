"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  BrainCircuit,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Layers,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useStudy } from "@/context/StudyContext";
import { AddNoteModal } from "@/components/AddNoteModal";
import { AddSubjectModal } from "@/components/AddSubjectModal";
import { ActionMenu } from "@/components/ActionMenu";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import { FlashcardsModal } from "@/components/FlashcardsModal";
import { QuizModal } from "@/components/QuizModal";
import {
  Flashcard,
  Note,
  QuizQuestion,
  StudyMode,
  formatNotesCount,
  formatPolishDate,
} from "@/types/study";

interface ActiveStudyModal {
  note: Note;
  mode: StudyMode;
}

export default function SubjectDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    isLoaded,
    error,
    refreshSubjects,
    getSubjectById,
    updateSubject,
    deleteSubject,
    addNote,
    updateNote,
    deleteNote,
    getStudyMaterial,
    saveStudyMaterial,
  } = useStudy();

  const [isCreateNoteOpen, setIsCreateNoteOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [deletingNote, setDeletingNote] = useState<Note | null>(null);
  const [isEditingSubject, setIsEditingSubject] = useState(false);
  const [isDeletingSubject, setIsDeletingSubject] = useState(false);
  const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);
  const [openNoteMenuId, setOpenNoteMenuId] = useState<string | null>(null);
  const [expandedNoteIds, setExpandedNoteIds] = useState<
    Record<string, boolean>
  >({});

  // Stan generatora AI (fiszki / quiz)
  const [activeStudy, setActiveStudy] = useState<ActiveStudyModal | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [saveWarning, setSaveWarning] = useState<string | null>(null);

  const subject = params?.id ? getSubjectById(params.id) : undefined;

  const runStudyGeneration = async (note: Note, mode: StudyMode) => {
    if (!subject) return;

    setActiveStudy({ note, mode });
    setIsGenerating(true);
    setGenerateError(null);
    setSaveWarning(null);

    try {
      const response = await fetch("/api/generate-study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteTitle: note.title,
          noteContent: note.content,
          mode,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        flashcards?: Flashcard[];
        questions?: QuizQuestion[];
        error?: string;
      };

      if (!response.ok) {
        const fallbackMessage =
          response.status === 504
            ? "Przekroczono czas odpowiedzi serwera (HTTP 504). Spróbuj ponownie za chwilę."
            : `Nie udało się wygenerować materiałów (HTTP ${response.status}).`;
        setGenerateError(data.error ?? fallbackMessage);
        return;
      }

      const items =
        mode === "flashcards" ? data.flashcards ?? [] : data.questions ?? [];

      if (items.length === 0) {
        setGenerateError("Otrzymano pustą listę materiałów. Spróbuj ponownie.");
        return;
      }

      const saveResult = await saveStudyMaterial(
        subject.id,
        note.id,
        mode,
        items
      );
      if (!saveResult.savedToDb && saveResult.warning) {
        setSaveWarning(saveResult.warning);
      }
    } catch {
      setGenerateError(
        "Nie udało się połączyć z serwerem generowania. Sprawdź połączenie i spróbuj ponownie."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenStudyMode = (note: Note, mode: StudyMode) => {
    const existing = getStudyMaterial(note.id, mode);
    if (existing && existing.items.length > 0) {
      setGenerateError(null);
      setSaveWarning(null);
      setIsGenerating(false);
      setActiveStudy({ note, mode });
      return;
    }
    void runStudyGeneration(note, mode);
  };

  if (!isLoaded) {
    return (
      <main className="mx-auto min-h-dvh max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 h-5 w-36 animate-pulse rounded-md bg-white/10" />
        <div className="mb-8 h-36 animate-pulse rounded-2xl border border-white/[0.07] bg-[#0d110f]" />
        <div className="space-y-4">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl border border-white/[0.07] bg-[#0d110f]"
            />
          ))}
        </div>
      </main>
    );
  }

  if (!subject) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-4xl flex-col items-center justify-center px-4 py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300">
          <BookOpen className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold text-zinc-100">
          Nie znaleziono przedmiotu
        </h1>
        <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
          {error ??
            "Ten przedmiot nie istnieje w bazie danych albo został usunięty."}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-emerald-300/40 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)] transition-all hover:border-emerald-200/70"
        >
          <ArrowLeft className="h-4 w-4 text-emerald-100" />
          Wróć do przedmiotów
        </Link>
      </main>
    );
  }

  const activeFlashcards =
    activeStudy?.mode === "flashcards"
      ? ((getStudyMaterial(activeStudy.note.id, "flashcards")?.items ??
          []) as Flashcard[])
      : [];

  const activeQuizQuestions =
    activeStudy?.mode === "quiz"
      ? ((getStudyMaterial(activeStudy.note.id, "quiz")?.items ??
          []) as QuizQuestion[])
      : [];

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
          className="inline-flex items-center gap-2 rounded-lg py-1 pr-2 text-sm font-medium text-zinc-400 transition-colors hover:text-emerald-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Wszystkie przedmioty
        </Link>
      </motion.div>

      {/* Baner błędu połączenia */}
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

      {/* Karta nagłówka przedmiotu */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`relative mb-8 rounded-2xl border border-white/[0.08] bg-[#0d110f]/90 backdrop-blur-md shadow-[0_12px_38px_-14px_rgba(0,0,0,0.85)] ${
          isHeaderMenuOpen ? "z-30" : "z-10"
        }`}
      >
        <div className="overflow-hidden rounded-t-2xl">
          <div className="h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400 to-slate-300/45" />
        </div>

        {/* 3 kropki w prawym górnym rogu karty przedmiotu */}
        <div className="absolute right-4 top-5 z-20">
          <ActionMenu
            ariaLabel={`Opcje przedmiotu ${subject.name}`}
            onEdit={() => setIsEditingSubject(true)}
            onDelete={() => setIsDeletingSubject(true)}
            onOpenChange={setIsHeaderMenuOpen}
          />
        </div>

        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7 sm:pr-16">
          <div className="flex items-start gap-4 pr-10 sm:pr-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/15 to-slate-400/10 text-emerald-300">
              <BookOpen className="h-6 w-6" strokeWidth={1.8} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-50 sm:text-2xl">
                {subject.name}
              </h1>
              <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <FileText className="h-3.5 w-3.5 text-emerald-400/80" />
                {formatNotesCount(subject.notes.length)}
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => setIsCreateNoteOpen(true)}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-300/40 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-4 py-3 text-sm font-medium text-white shadow-[0_0_26px_-6px_rgba(16,185,129,0.75)] transition-all hover:border-emerald-200/70 hover:from-emerald-700 hover:via-emerald-500 hover:to-teal-600/90 hover:shadow-[0_0_32px_-6px_rgba(52,211,153,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060807] sm:w-auto sm:py-2.5"
          >
            <Plus className="h-4 w-4 text-emerald-100" strokeWidth={2.4} />
            Nowa notatka
          </motion.button>
        </div>
      </motion.header>

      {/* Lista notatek */}
      {subject.notes.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#0d110f]/80 px-6 py-16 text-center"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/15 to-slate-400/10 text-emerald-300">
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
            onClick={() => setIsCreateNoteOpen(true)}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/40 bg-gradient-to-r from-emerald-800 via-emerald-600 to-emerald-700 px-4 py-2.5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)] transition-all hover:border-emerald-200/70"
          >
            <Plus className="h-4 w-4 text-emerald-100" />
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
            {subject.notes.map((note, index) => {
              const isMenuOpen = openNoteMenuId === note.id;
              const savedFlashcards = getStudyMaterial(note.id, "flashcards");
              const savedQuiz = getStudyMaterial(note.id, "quiz");

              return (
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
                  className={`relative rounded-2xl border border-white/[0.08] bg-[#0d110f]/90 p-5 backdrop-blur-md shadow-[0_8px_28px_-14px_rgba(0,0,0,0.8)] transition-colors hover:border-emerald-400/30 sm:p-6 ${
                    isMenuOpen ? "z-30" : "z-0"
                  }`}
                >
                  <div className="mb-3 flex items-start justify-between gap-3 border-b border-white/[0.06] pb-3">
                    <div className="min-w-0 flex-1">
                      <h2 className="text-base font-semibold tracking-tight text-zinc-100 sm:text-lg">
                        {note.title}
                      </h2>
                      <time
                        dateTime={note.createdAt}
                        className="mt-1 inline-flex items-center gap-1.5 text-xs text-zinc-500"
                      >
                        <Clock className="h-3.5 w-3.5 text-emerald-400/75" />
                        {formatPolishDate(note.createdAt)}
                      </time>
                    </div>

                    {/* 3 kropki w prawym górnym rogu notatki */}
                    <div className="shrink-0">
                      <ActionMenu
                        ariaLabel={`Opcje notatki ${note.title}`}
                        onEdit={() => setEditingNote(note)}
                        onDelete={() => setDeletingNote(note)}
                        onOpenChange={(open) =>
                          setOpenNoteMenuId(open ? note.id : null)
                        }
                      />
                    </div>
                  </div>

                  {note.content ? (
                    (() => {
                      const isLongNote =
                        note.content.length > 420 ||
                        note.content.split("\n").length > 8;
                      const isExpanded = Boolean(expandedNoteIds[note.id]);

                      return (
                        <div>
                          <p
                            className={`whitespace-pre-wrap text-sm leading-relaxed text-zinc-300 sm:text-[15px] ${
                              isLongNote && !isExpanded ? "line-clamp-6" : ""
                            }`}
                          >
                            {note.content}
                          </p>
                          {isLongNote && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedNoteIds((prev) => ({
                                  ...prev,
                                  [note.id]: !prev[note.id],
                                }))
                              }
                              className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-emerald-400 transition-colors hover:text-emerald-300"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="h-3.5 w-3.5" />
                                  Zwiń notatkę
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="h-3.5 w-3.5" />
                                  Pokaż całą notatkę
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })()
                  ) : (
                    <p className="text-sm italic text-zinc-500">
                      Brak dodatkowej treści.
                    </p>
                  )}

                  {/* Przyciski nauki AI (Fiszki & Quiz ABCD) */}
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
                    <button
                      type="button"
                      onClick={() => handleOpenStudyMode(note, "flashcards")}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all active:scale-[0.98] ${
                        savedFlashcards && savedFlashcards.items.length > 0
                          ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-200 hover:border-emerald-300/60 hover:bg-emerald-500/20"
                          : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-emerald-400/40 hover:bg-emerald-500/10 hover:text-emerald-200"
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5 text-emerald-400" />
                      {savedFlashcards && savedFlashcards.items.length > 0
                        ? `Fiszki (${savedFlashcards.items.length})`
                        : "Wygeneruj fiszki"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenStudyMode(note, "quiz")}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all active:scale-[0.98] ${
                        savedQuiz && savedQuiz.items.length > 0
                          ? "border-emerald-400/35 bg-emerald-500/12 text-emerald-200 hover:border-emerald-300/60 hover:bg-emerald-500/20"
                          : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-emerald-400/40 hover:bg-emerald-500/10 hover:text-emerald-200"
                      }`}
                    >
                      <BrainCircuit className="h-3.5 w-3.5 text-emerald-400" />
                      {savedQuiz && savedQuiz.items.length > 0
                        ? `Quiz ABCD (${savedQuiz.items.length})`
                        : "Wygeneruj quiz"}
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.section>
      )}

      {/* Odtwarzacz fiszek AI */}
      <FlashcardsModal
        isOpen={activeStudy?.mode === "flashcards"}
        noteTitle={activeStudy?.note.title ?? ""}
        cards={activeFlashcards}
        isLoading={isGenerating}
        error={generateError}
        saveWarning={saveWarning}
        onClose={() => setActiveStudy(null)}
        onRegenerate={() => {
          if (activeStudy) {
            void runStudyGeneration(activeStudy.note, "flashcards");
          }
        }}
      />

      {/* Odtwarzacz quizu ABCD */}
      <QuizModal
        isOpen={activeStudy?.mode === "quiz"}
        noteTitle={activeStudy?.note.title ?? ""}
        questions={activeQuizQuestions}
        isLoading={isGenerating}
        error={generateError}
        saveWarning={saveWarning}
        onClose={() => setActiveStudy(null)}
        onRegenerate={() => {
          if (activeStudy) {
            void runStudyGeneration(activeStudy.note, "quiz");
          }
        }}
      />

      {/* Modal nowej notatki */}
      <AddNoteModal
        isOpen={isCreateNoteOpen}
        mode="create"
        subjectName={subject.name}
        onClose={() => setIsCreateNoteOpen(false)}
        onSave={async (title, content) => {
          await addNote(subject.id, title, content);
        }}
      />

      {/* Modal edycji notatki */}
      <AddNoteModal
        isOpen={Boolean(editingNote)}
        mode="edit"
        subjectName={subject.name}
        initialTitle={editingNote?.title ?? ""}
        initialContent={editingNote?.content ?? ""}
        onClose={() => setEditingNote(null)}
        onSave={async (title, content) => {
          if (editingNote) {
            await updateNote(subject.id, editingNote.id, title, content);
          }
        }}
      />

      {/* Modal edycji nazwy przedmiotu */}
      <AddSubjectModal
        isOpen={isEditingSubject}
        mode="edit"
        initialName={subject.name}
        onClose={() => setIsEditingSubject(false)}
        onSave={async (name) => {
          await updateSubject(subject.id, name);
        }}
      />

      {/* Potwierdzenie usunięcia notatki */}
      <ConfirmDeleteModal
        isOpen={Boolean(deletingNote)}
        title="Usunąć notatkę?"
        description={
          deletingNote
            ? `Notatka „${deletingNote.title}” zostanie trwale usunięta z bazy danych.`
            : ""
        }
        confirmLabel="Usuń notatkę"
        onClose={() => setDeletingNote(null)}
        onConfirm={async () => {
          if (deletingNote) {
            await deleteNote(subject.id, deletingNote.id);
          }
        }}
      />

      {/* Potwierdzenie usunięcia przedmiotu z widoku szczegółów */}
      <ConfirmDeleteModal
        isOpen={isDeletingSubject}
        title="Usunąć przedmiot?"
        description={
          subject.notes.length > 0
            ? `Przedmiot „${subject.name}” oraz wszystkie jego notatki (${formatNotesCount(subject.notes.length)}) zostaną trwale usunięte z bazy danych.`
            : `Przedmiot „${subject.name}” zostanie trwale usunięty z bazy danych.`
        }
        confirmLabel="Usuń przedmiot"
        onClose={() => setIsDeletingSubject(false)}
        onConfirm={async () => {
          const ok = await deleteSubject(subject.id);
          if (ok) {
            router.push("/");
          }
        }}
      />
    </main>
  );
}
