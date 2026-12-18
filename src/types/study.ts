export type SubjectColorId =
  | "crimson"
  | "amber"
  | "sky"
  | "emerald"
  | "indigo"
  | "violet"
  | "rose"
  | "teal"
  | "slate";

export interface SubjectColorOption {
  id: SubjectColorId;
  label: string;
  hex: string;
  barClass: string;
  dotClass: string;
  softBgClass: string;
  badgeTextClass: string;
  borderClass: string;
  ringClass: string;
  hoverBorderClass: string;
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
    id: "crimson",
    label: "Karmazyn",
    hex: "#DC2626",
    barClass: "bg-gradient-to-r from-red-700 via-red-500 to-amber-500/80",
    dotClass: "bg-red-500",
    softBgClass: "bg-red-500/15",
    badgeTextClass: "text-red-400",
    borderClass: "border-red-500/30",
    ringClass: "ring-red-500",
    hoverBorderClass: "hover:border-red-500/45",
  },
  {
    id: "amber",
    label: "Złoto",
    hex: "#F59E0B",
    barClass: "bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300/80",
    dotClass: "bg-amber-400",
    softBgClass: "bg-amber-400/15",
    badgeTextClass: "text-amber-300",
    borderClass: "border-amber-400/30",
    ringClass: "ring-amber-400",
    hoverBorderClass: "hover:border-amber-400/45",
  },
  {
    id: "sky",
    label: "Arc Błękit",
    hex: "#38BDF8",
    barClass: "bg-gradient-to-r from-sky-600 via-cyan-400 to-sky-300/80",
    dotClass: "bg-sky-400",
    softBgClass: "bg-sky-400/15",
    badgeTextClass: "text-sky-300",
    borderClass: "border-sky-400/30",
    ringClass: "ring-sky-400",
    hoverBorderClass: "hover:border-sky-400/45",
  },
  {
    id: "emerald",
    label: "Szmaragd",
    hex: "#10B981",
    barClass: "bg-gradient-to-r from-emerald-600 via-emerald-400 to-teal-300/80",
    dotClass: "bg-emerald-400",
    softBgClass: "bg-emerald-400/15",
    badgeTextClass: "text-emerald-300",
    borderClass: "border-emerald-400/30",
    ringClass: "ring-emerald-400",
    hoverBorderClass: "hover:border-emerald-400/45",
  },
  {
    id: "rose",
    label: "Rubin",
    hex: "#F43F5E",
    barClass: "bg-gradient-to-r from-rose-700 via-rose-500 to-pink-400/80",
    dotClass: "bg-rose-500",
    softBgClass: "bg-rose-500/15",
    badgeTextClass: "text-rose-300",
    borderClass: "border-rose-500/30",
    ringClass: "ring-rose-500",
    hoverBorderClass: "hover:border-rose-500/45",
  },
  {
    id: "indigo",
    label: "Indygo",
    hex: "#6366F1",
    barClass: "bg-gradient-to-r from-indigo-600 via-indigo-400 to-blue-400/80",
    dotClass: "bg-indigo-400",
    softBgClass: "bg-indigo-500/15",
    badgeTextClass: "text-indigo-300",
    borderClass: "border-indigo-400/30",
    ringClass: "ring-indigo-400",
    hoverBorderClass: "hover:border-indigo-400/45",
  },
  {
    id: "violet",
    label: "Fiolet",
    hex: "#8B5CF6",
    barClass: "bg-gradient-to-r from-violet-600 via-purple-400 to-fuchsia-400/80",
    dotClass: "bg-violet-400",
    softBgClass: "bg-violet-500/15",
    badgeTextClass: "text-violet-300",
    borderClass: "border-violet-400/30",
    ringClass: "ring-violet-400",
    hoverBorderClass: "hover:border-violet-400/45",
  },
  {
    id: "slate",
    label: "Tytan",
    hex: "#94A3B8",
    barClass: "bg-gradient-to-r from-zinc-600 via-zinc-400 to-amber-300/60",
    dotClass: "bg-zinc-400",
    softBgClass: "bg-zinc-400/15",
    badgeTextClass: "text-zinc-300",
    borderClass: "border-zinc-500/35",
    ringClass: "ring-zinc-400",
    hoverBorderClass: "hover:border-zinc-400/45",
  },
];

const EXTRA_COLORS: Record<string, SubjectColorOption> = {
  teal: {
    id: "teal",
    label: "Morski",
    hex: "#14B8A6",
    barClass: "bg-gradient-to-r from-teal-600 via-teal-400 to-cyan-300/80",
    dotClass: "bg-teal-400",
    softBgClass: "bg-teal-400/15",
    badgeTextClass: "text-teal-300",
    borderClass: "border-teal-400/30",
    ringClass: "ring-teal-400",
    hoverBorderClass: "hover:border-teal-400/45",
  },
};

export function getSubjectColor(colorId: SubjectColorId): SubjectColorOption {
  return (
    SUBJECT_COLORS.find((color) => color.id === colorId) ??
    EXTRA_COLORS[colorId] ??
    SUBJECT_COLORS[0]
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
