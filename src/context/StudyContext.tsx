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
import { Note, Subject } from "@/types/study";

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

interface StudyContextValue {
  subjects: Subject[];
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
  getSubjectById: (id: string) => Subject | undefined;
}

const StudyContext = createContext<StudyContextValue | null>(null);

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

function formatSupabaseError(error: { code?: string; message?: string }): string {
  if (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    error.message?.includes("Could not find the table")
  ) {
    return "Tabele w Supabase nie zostały jeszcze utworzone. Uruchom kod SQL w zakładce SQL Editor w panelu Supabase, a następnie kliknij „Odśwież”.";
  }
  return error.message
    ? `Błąd bazy danych Supabase: ${error.message}`
    : "Nie udało się połączyć z bazą danych Supabase.";
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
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
      return true;
    },
    []
  );

  const getSubjectById = useCallback(
    (id: string) => subjects.find((subject) => subject.id === id),
    [subjects]
  );

  return (
    <MotionConfig reducedMotion="user">
      <StudyContext.Provider
        value={{
          subjects,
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
          getSubjectById,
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
