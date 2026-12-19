"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { MotionConfig } from "framer-motion";
import { getSupabaseClient } from "@/lib/supabase";
import {
  Exam,
  Flashcard,
  Note,
  QuizQuestion,
  StudyMaterial,
  StudyMode,
  Subject,
} from "@/types/study";

const EXAMS_FALLBACK_STORAGE_KEY = "vision-exams-fallback-v1";

interface DbNoteRow {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

interface DbSubjectRow {
  id: string;
  name: string;
  created_at: string;
  notes?: DbNoteRow[] | null;
}

interface DbStudyMaterialRow {
  id: string;
  subject_id: string;
  note_id: string;
  mode: StudyMode;
  items: Flashcard[] | QuizQuestion[];
  created_at: string;
}

interface DbExamRow {
  id: string;
  title: string;
  exam_date: string;
  created_at: string;
}

interface SaveMaterialResult {
  savedToDb: boolean;
  warning?: string;
}

interface StudyContextValue {
  subjects: Subject[];
  exams: Exam[];
  isLoaded: boolean;
  error: string | null;
  clearError: () => void;
  refreshSubjects: () => Promise<void>;
  addSubject: (name: string) => Promise<Subject | null>;
  updateSubject: (subjectId: string, name: string) => Promise<boolean>;
  deleteSubject: (subjectId: string) => Promise<boolean>;
  addNote: (
    subjectId: string,
    title: string,
    content: string
  ) => Promise<boolean>;
  updateNote: (
    subjectId: string,
    noteId: string,
    title: string,
    content: string
  ) => Promise<boolean>;
  deleteNote: (subjectId: string, noteId: string) => Promise<boolean>;
  addExam: (title: string, examDateIso: string) => Promise<Exam | null>;
  deleteExam: (examId: string) => Promise<boolean>;
  getSubjectById: (id: string) => Subject | undefined;
  getStudyMaterial: (
    noteId: string,
    mode: StudyMode
  ) => StudyMaterial | undefined;
  saveStudyMaterial: (
    subjectId: string,
    noteId: string,
    mode: StudyMode,
    items: Flashcard[] | QuizQuestion[]
  ) => Promise<SaveMaterialResult>;
}

const StudyContext = createContext<StudyContextValue | null>(null);

function materialKey(noteId: string, mode: StudyMode): string {
  return `${noteId}:${mode}`;
}

function mapNoteRow(row: DbNoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content ?? "",
    createdAt: row.created_at,
  };
}

function mapSubjectRow(row: DbSubjectRow): Subject {
  const sortedNotes = [...(row.notes ?? [])]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .map(mapNoteRow);

  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    notes: sortedNotes,
  };
}

function mapMaterialRow(row: DbStudyMaterialRow): StudyMaterial {
  return {
    id: row.id,
    subjectId: row.subject_id,
    noteId: row.note_id,
    mode: row.mode,
    items: Array.isArray(row.items) ? row.items : [],
    createdAt: row.created_at,
  };
}

function mapExamRow(row: DbExamRow): Exam {
  return {
    id: row.id,
    title: row.title,
    examDate: row.exam_date,
    createdAt: row.created_at,
  };
}

function sortExams(list: Exam[]): Exam[] {
  return [...list].sort(
    (a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime()
  );
}

function readFallbackExams(): Exam[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(EXAMS_FALLBACK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Exam[];
    return Array.isArray(parsed) ? sortExams(parsed) : [];
  } catch {
    return [];
  }
}

function writeFallbackExams(list: Exam[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      EXAMS_FALLBACK_STORAGE_KEY,
      JSON.stringify(list)
    );
  } catch {
    // Ignoruj błędy localStorage w trybie prywatnym
  }
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    Boolean(error.message?.includes("Could not find the table"))
  );
}

function formatSupabaseError(error: { code?: string; message?: string }): string {
  if (isMissingTableError(error)) {
    return "Tabele w Supabase nie zostały jeszcze utworzone. Uruchom kod SQL w zakładce SQL Editor w panelu Supabase, a następnie kliknij „Odśwież”.";
  }
  return error.message
    ? `Błąd bazy danych Supabase: ${error.message}`
    : "Nie udało się połączyć z bazą danych Supabase.";
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [materials, setMaterials] = useState<Record<string, StudyMaterial>>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const refreshSubjects = useCallback(async () => {
    const { client: supabase, configError } = getSupabaseClient();
    if (!supabase) {
      setError(configError ?? "Brak konfiguracji Supabase.");
      setIsLoaded(true);
      return;
    }

    setError(null);
    const { data, error: fetchError } = await supabase
      .from("subjects")
      .select("id, name, created_at, notes ( id, title, content, created_at )")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(formatSupabaseError(fetchError));
      setIsLoaded(true);
      return;
    }

    const mapped = ((data ?? []) as DbSubjectRow[]).map(mapSubjectRow);
    setSubjects(mapped);

    // Osobne, bezpieczne pobranie zapisanych fiszek i quizów (nie blokuje działania aplikacji przed uruchomieniem SQL)
    const { data: matData, error: matError } = await supabase
      .from("study_materials")
      .select("id, subject_id, note_id, mode, items, created_at");

    if (!matError && Array.isArray(matData)) {
      const nextMap: Record<string, StudyMaterial> = {};
      for (const row of matData as DbStudyMaterialRow[]) {
        const mappedMat = mapMaterialRow(row);
        nextMap[materialKey(mappedMat.noteId, mappedMat.mode)] = mappedMat;
      }
      setMaterials(nextMap);
    }

    // Osobne, bezpieczne pobranie dat testów (z fallbackiem na localStorage, jeśli tabela exams nie istnieje jeszcze w Supabase)
    const { data: examsData, error: examsError } = await supabase
      .from("exams")
      .select("id, title, exam_date, created_at")
      .order("exam_date", { ascending: true });

    if (!examsError && Array.isArray(examsData)) {
      const mappedExams = sortExams((examsData as DbExamRow[]).map(mapExamRow));
      setExams(mappedExams);
    } else {
      setExams(readFallbackExams());
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    void refreshSubjects();
  }, [refreshSubjects]);

  const addSubject = useCallback(
    async (name: string): Promise<Subject | null> => {
      const trimmed = name.trim();
      const { client: supabase, configError } = getSupabaseClient();
      if (!trimmed) return null;
      if (!supabase) {
        setError(configError ?? "Brak konfiguracji Supabase.");
        return null;
      }

      setError(null);
      const { data, error: insertError } = await supabase
        .from("subjects")
        .insert({ name: trimmed })
        .select("id, name, created_at")
        .single();

      if (insertError || !data) {
        setError(
          formatSupabaseError(
            insertError ?? { message: "Nie udało się dodać przedmiotu." }
          )
        );
        return null;
      }

      const created: Subject = {
        id: data.id,
        name: data.name,
        createdAt: data.created_at,
        notes: [],
      };
      setSubjects((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateSubject = useCallback(
    async (subjectId: string, name: string): Promise<boolean> => {
      const trimmed = name.trim();
      const { client: supabase, configError } = getSupabaseClient();
      if (!trimmed) return false;
      if (!supabase) {
        setError(configError ?? "Brak konfiguracji Supabase.");
        return false;
      }

      setError(null);
      const { error: updateError } = await supabase
        .from("subjects")
        .update({ name: trimmed })
        .eq("id", subjectId);

      if (updateError) {
        setError(formatSupabaseError(updateError));
        return false;
      }

      setSubjects((prev) =>
        prev.map((subject) =>
          subject.id === subjectId ? { ...subject, name: trimmed } : subject
        )
      );
      return true;
    },
    []
  );

  const deleteSubject = useCallback(
    async (subjectId: string): Promise<boolean> => {
      const { client: supabase, configError } = getSupabaseClient();
      if (!supabase) {
        setError(configError ?? "Brak konfiguracji Supabase.");
        return false;
      }

      setError(null);
      const { error: deleteError } = await supabase
        .from("subjects")
        .delete()
        .eq("id", subjectId);

      if (deleteError) {
        setError(formatSupabaseError(deleteError));
        return false;
      }

      setSubjects((prev) => prev.filter((subject) => subject.id !== subjectId));
      setMaterials((prev) => {
        const next: Record<string, StudyMaterial> = {};
        for (const [k, value] of Object.entries(prev)) {
          if (value.subjectId !== subjectId) {
            next[k] = value;
          }
        }
        return next;
      });
      return true;
    },
    []
  );

  const addNote = useCallback(
    async (
      subjectId: string,
      title: string,
      content: string
    ): Promise<boolean> => {
      const { client: supabase, configError } = getSupabaseClient();
      if (!supabase) {
        setError(configError ?? "Brak konfiguracji Supabase.");
        return false;
      }

      const cleanTitle = title.trim() || "Notatka bez tytułu";
      const cleanContent = content.trim();

      setError(null);
      const { data, error: insertError } = await supabase
        .from("notes")
        .insert({
          subject_id: subjectId,
          title: cleanTitle,
          content: cleanContent,
        })
        .select("id, title, content, created_at")
        .single();

      if (insertError || !data) {
        setError(
          formatSupabaseError(
            insertError ?? { message: "Nie udało się zapisać notatki." }
          )
        );
        return false;
      }

      const createdNote = mapNoteRow(data as DbNoteRow);
      setSubjects((prev) =>
        prev.map((subject) =>
          subject.id === subjectId
            ? { ...subject, notes: [createdNote, ...subject.notes] }
            : subject
        )
      );
      return true;
    },
    []
  );

  const updateNote = useCallback(
    async (
      subjectId: string,
      noteId: string,
      title: string,
      content: string
    ): Promise<boolean> => {
      const { client: supabase, configError } = getSupabaseClient();
      if (!supabase) {
        setError(configError ?? "Brak konfiguracji Supabase.");
        return false;
      }

      const nextTitle = title.trim() || "Notatka bez tytułu";
      const nextContent = content.trim();

      setError(null);
      const { error: updateError } = await supabase
        .from("notes")
        .update({ title: nextTitle, content: nextContent })
        .eq("id", noteId);

      if (updateError) {
        setError(formatSupabaseError(updateError));
        return false;
      }

      setSubjects((prev) =>
        prev.map((subject) =>
          subject.id === subjectId
            ? {
                ...subject,
                notes: subject.notes.map((note) =>
                  note.id === noteId
                    ? { ...note, title: nextTitle, content: nextContent }
                    : note
                ),
              }
            : subject
        )
      );
      return true;
    },
    []
  );

  const deleteNote = useCallback(
    async (subjectId: string, noteId: string): Promise<boolean> => {
      const { client: supabase, configError } = getSupabaseClient();
      if (!supabase) {
        setError(configError ?? "Brak konfiguracji Supabase.");
        return false;
      }

      setError(null);
      const { error: deleteError } = await supabase
        .from("notes")
        .delete()
        .eq("id", noteId);

      if (deleteError) {
        setError(formatSupabaseError(deleteError));
        return false;
      }

      setSubjects((prev) =>
        prev.map((subject) =>
          subject.id === subjectId
            ? {
                ...subject,
                notes: subject.notes.filter((note) => note.id !== noteId),
              }
            : subject
        )
      );
      setMaterials((prev) => {
        const next = { ...prev };
        delete next[materialKey(noteId, "flashcards")];
        delete next[materialKey(noteId, "quiz")];
        return next;
      });
      return true;
    },
    []
  );

  const addExam = useCallback(
    async (title: string, examDateIso: string): Promise<Exam | null> => {
      const trimmed = title.trim();
      if (!trimmed) return null;

      const { client: supabase } = getSupabaseClient();
      if (supabase) {
        const { data, error: insertError } = await supabase
          .from("exams")
          .insert({ title: trimmed, exam_date: examDateIso })
          .select("id, title, exam_date, created_at")
          .single();

        if (!insertError && data) {
          const created = mapExamRow(data as DbExamRow);
          setExams((prev) => sortExams([...prev, created]));
          return created;
        }
      }

      // Fallback do localStorage (np. zanim użytkownik utworzy tabelę exams w Supabase)
      const localExam: Exam = {
        id: `local-exam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: trimmed,
        examDate: examDateIso,
        createdAt: new Date().toISOString(),
      };
      setExams((prev) => {
        const next = sortExams([...prev, localExam]);
        writeFallbackExams(next);
        return next;
      });
      return localExam;
    },
    []
  );

  const deleteExam = useCallback(async (examId: string): Promise<boolean> => {
    if (!examId.startsWith("local-exam-")) {
      const { client: supabase } = getSupabaseClient();
      if (supabase) {
        await supabase.from("exams").delete().eq("id", examId);
      }
    }

    setExams((prev) => {
      const next = prev.filter((item) => item.id !== examId);
      writeFallbackExams(next.filter((item) => item.id.startsWith("local-exam-")));
      return next;
    });
    return true;
  }, []);

  const getSubjectById = useCallback(
    (id: string) => subjects.find((subject) => subject.id === id),
    [subjects]
  );

  const getStudyMaterial = useCallback(
    (noteId: string, mode: StudyMode) => materials[materialKey(noteId, mode)],
    [materials]
  );

  const saveStudyMaterial = useCallback(
    async (
      subjectId: string,
      noteId: string,
      mode: StudyMode,
      items: Flashcard[] | QuizQuestion[]
    ): Promise<SaveMaterialResult> => {
      const nowIso = new Date().toISOString();
      const optimistic: StudyMaterial = {
        id: `local-${noteId}-${mode}`,
        subjectId,
        noteId,
        mode,
        items,
        createdAt: nowIso,
      };

      // Natychmiast zapisz w stanie lokalnym, żeby użytkownik mógł od razu korzystać z zestawu
      setMaterials((prev) => ({
        ...prev,
        [materialKey(noteId, mode)]: optimistic,
      }));

      const { client: supabase } = getSupabaseClient();
      if (!supabase) {
        return {
          savedToDb: false,
          warning: "Brak połączenia z Supabase — zestaw działa w tej sesji.",
        };
      }

      const { data, error: upsertError } = await supabase
        .from("study_materials")
        .upsert(
          {
            subject_id: subjectId,
            note_id: noteId,
            mode,
            items,
            created_at: nowIso,
          },
          { onConflict: "note_id,mode" }
        )
        .select("id, subject_id, note_id, mode, items, created_at")
        .single();

      if (upsertError || !data) {
        if (isMissingTableError(upsertError)) {
          return {
            savedToDb: false,
            warning:
              "Tabela study_materials nie istnieje jeszcze w Supabase — uruchom kod SQL w SQL Editor, aby zestawy zapisywały się na stałe.",
          };
        }
        return {
          savedToDb: false,
          warning:
            "Wygenerowano zestaw, ale nie udało się go zapisać w Supabase.",
        };
      }

      const persisted = mapMaterialRow(data as DbStudyMaterialRow);
      setMaterials((prev) => ({
        ...prev,
        [materialKey(noteId, mode)]: persisted,
      }));
      return { savedToDb: true };
    },
    []
  );

  return (
    <MotionConfig reducedMotion="user">
      <StudyContext.Provider
        value={{
          subjects,
          exams,
          isLoaded,
          error,
          clearError,
          refreshSubjects,
          addSubject,
          updateSubject,
          deleteSubject,
          addNote,
          updateNote,
          deleteNote,
          addExam,
          deleteExam,
          getSubjectById,
          getStudyMaterial,
          saveStudyMaterial,
        }}
      >
        {children}
      </StudyContext.Provider>
    </MotionConfig>
  );
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error("useStudy musi być używane wewnątrz StudyProvider");
  }
  return context;
}
