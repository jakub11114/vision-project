export type SubjectColorId =
  | "indigo"
  | "emerald"
  | "amber"
  | "rose"
  | "sky"
  | "violet"
  | "teal"
  | "slate";

export interface SubjectColorOption {
  id: SubjectColorId;
  label: string;
  hex: string;
  barClass: string;
  softBgClass: string;
  badgeTextClass: string;
  borderClass: string;
  ringClass: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  color: SubjectColorId;
  notes: Note[];
  createdAt: string;
}

export const SUBJECT_COLORS: SubjectColorOption[] = [
  {
    id: "indigo",
    label: "Indygo",
    hex: "#6366F1",
    barClass: "bg-indigo-500",
    softBgClass: "bg-indigo-50",
    badgeTextClass: "text-indigo-700",
    borderClass: "border-indigo-200/70",
    ringClass: "ring-indigo-500",
  },
  {
    id: "emerald",
    label: "Szmaragd",
    hex: "#10B981",
    barClass: "bg-emerald-500",
    softBgClass: "bg-emerald-50",
    badgeTextClass: "text-emerald-700",
    borderClass: "border-emerald-200/70",
    ringClass: "ring-emerald-500",
  },
  {
    id: "amber",
    label: "Bursztyn",
    hex: "#F59E0B",
    barClass: "bg-amber-500",
    softBgClass: "bg-amber-50",
    badgeTextClass: "text-amber-700",
    borderClass: "border-amber-200/70",
    ringClass: "ring-amber-500",
  },
  {
    id: "rose",
    label: "Róż",
    hex: "#F43F5E",
    barClass: "bg-rose-500",
    softBgClass: "bg-rose-50",
    badgeTextClass: "text-rose-700",
    borderClass: "border-rose-200/70",
    ringClass: "ring-rose-500",
  },
  {
    id: "sky",
    label: "Błękit",
    hex: "#0EA5E9",
    barClass: "bg-sky-500",
    softBgClass: "bg-sky-50",
    badgeTextClass: "text-sky-700",
    borderClass: "border-sky-200/70",
    ringClass: "ring-sky-500",
  },
  {
    id: "violet",
    label: "Fiolet",
    hex: "#8B5CF6",
    barClass: "bg-violet-500",
    softBgClass: "bg-violet-50",
    badgeTextClass: "text-violet-700",
    borderClass: "border-violet-200/70",
    ringClass: "ring-violet-500",
  },
  {
    id: "teal",
    label: "Morski",
    hex: "#14B8A6",
    barClass: "bg-teal-500",
    softBgClass: "bg-teal-50",
    badgeTextClass: "text-teal-700",
    borderClass: "border-teal-200/70",
    ringClass: "ring-teal-500",
  },
  {
    id: "slate",
    label: "Grafit",
    hex: "#475569",
    barClass: "bg-slate-600",
    softBgClass: "bg-slate-100",
    badgeTextClass: "text-slate-700",
    borderClass: "border-slate-200/80",
    ringClass: "ring-slate-500",
  },
];

export function getSubjectColor(colorId: SubjectColorId): SubjectColorOption {
  return (
    SUBJECT_COLORS.find((color) => color.id === colorId) ?? SUBJECT_COLORS[0]
  );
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
