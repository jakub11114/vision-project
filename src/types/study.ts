export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export type StudyMode = "flashcards" | "quiz";

export interface StudyMaterial {
  id: string;
  subjectId: string;
  noteId: string;
  mode: StudyMode;
  items: Flashcard[] | QuizQuestion[];
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  notes: Note[];
  createdAt: string;
  /** Zachowane opcjonalnie dla kompatybilności ze starszymi danymi */
  color?: string;
}

export interface Exam {
  id: string;
  title: string;
  examDate: string;
  createdAt: string;
}

export function formatNotesCount(count: number): string {
  if (count === 1) return "1 notatka";
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} notatki`;
  }
  return `${count} notatek`;
}

export function formatSubjectsCount(count: number): string {
  if (count === 1) return "1 przedmiot";
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} przedmioty`;
  }
  return `${count} przedmiotów`;
}

export function formatPolishDate(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
