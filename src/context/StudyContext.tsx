"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { MotionConfig } from "framer-motion";
import { Subject, SubjectColorId } from "@/types/study";

const STORAGE_KEY = "studia-notes-v1";

const INITIAL_SUBJECTS: Subject[] = [
  {
    id: "algorytmy-i-struktury-danych",
    name: "Algorytmy i struktury danych",
    color: "indigo",
    createdAt: "2026-10-02T09:00:00.000Z",
    notes: [
      {
        id: "note-1",
        title: "Złożoność obliczeniowa — notacja Big-O",
        content:
          "Najważniejsze klasy złożoności:\n• O(1) — dostęp do elementu tablicy po indeksie\n• O(log n) — wyszukiwanie binarne w posortowanej tablicy\n• O(n) — liniowe przejście po liście\n• O(n log n) — Merge Sort, Heap Sort\n• O(n²) — Bubble Sort, Insertion Sort w najgorszym przypadku",
        createdAt: "2026-10-05T14:20:00.000Z",
      },
      {
        id: "note-2",
        title: "Drzewa BST i balansowanie",
        content:
          "W drzewie BST lewe poddrzewo zawiera klucze mniejsze od węzła, a prawe większe. Aby uniknąć degradacji do listy (O(n)), stosuje się drzewa AVL lub czerwono-czarne.",
        createdAt: "2026-10-12T11:15:00.000Z",
      },
    ],
  },
  {
    id: "analiza-matematyczna",
    name: "Analiza matematyczna",
    color: "emerald",
    createdAt: "2026-10-02T09:10:00.000Z",
    notes: [
      {
        id: "note-3",
        title: "Reguła de l'Hospitala",
        content:
          "Stosujemy przy symbolach nieoznaczonych 0/0 oraz ∞/∞. Jeśli granica ilorazu pochodnych f'(x)/g'(x) istnieje, to jest równa granicy wyjściowej f(x)/g(x).",
        createdAt: "2026-10-08T16:45:00.000Z",
      },
    ],
  },
  {
    id: "projektowanie-interfejsow",
    name: "Projektowanie interfejsów (UX/UI)",
    color: "rose",
    createdAt: "2026-10-02T09:20:00.000Z",
    notes: [
      {
        id: "note-4",
        title: "Heurystyki Nielsena — skrót do kolokwium",
        content:
          "1. Pokazuj status systemu (feedback po akcji)\n2. Zgodność z rzeczywistością\n3. Kontrola i wolność użytkownika (cofnij/ponów)\n4. Spójność i standardy\n5. Zapobieganie błędom przed ich wystąpieniem",
        createdAt: "2026-10-14T10:00:00.000Z",
      },
    ],
  },
];

interface StudyContextValue {
  subjects: Subject[];
  isLoaded: boolean;
  addSubject: (name: string, color: SubjectColorId) => Subject;
  addNote: (subjectId: string, title: string, content: string) => void;
  getSubjectById: (id: string) => Subject | undefined;
}

const StudyContext = createContext<StudyContextValue | null>(null);

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Odczyt danych z localStorage po załadowaniu w przeglądarce
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Subject[];
        if (Array.isArray(parsed)) {
          setSubjects(parsed);
        } else {
          setSubjects(INITIAL_SUBJECTS);
        }
      } else {
        setSubjects(INITIAL_SUBJECTS);
      }
    } catch {
      setSubjects(INITIAL_SUBJECTS);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Automatyczny zapis do localStorage po każdej zmianie
  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
    } catch {
      // Ignoruj błędy np. w trybie prywatnym z pełną pamięcią
    }
  }, [subjects, isLoaded]);

  const addSubject = useCallback(
    (name: string, color: SubjectColorId): Subject => {
      const newSubject: Subject = {
        id: generateId("subj"),
        name: name.trim(),
        color,
        notes: [],
        createdAt: new Date().toISOString(),
      };
      setSubjects((prev) => [newSubject, ...prev]);
      return newSubject;
    },
    []
  );

  const addNote = useCallback(
    (subjectId: string, title: string, content: string) => {
      const newNote = {
        id: generateId("note"),
        title: title.trim(),
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };

      setSubjects((prev) =>
        prev.map((subject) =>
          subject.id === subjectId
            ? { ...subject, notes: [newNote, ...subject.notes] }
            : subject
        )
      );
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
        value={{ subjects, isLoaded, addSubject, addNote, getSubjectById }}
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
