"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen, FileText } from "lucide-react";
import { Subject, formatNotesCount } from "@/types/study";
import { ActionMenu } from "@/components/ActionMenu";

interface SubjectCardProps {
  subject: Subject;
  index: number;
  onEdit: (subject: Subject) => void;
  onDelete: (subject: Subject) => void;
}

export function SubjectCard({
  subject,
  index,
  onEdit,
  onDelete,
}: SubjectCardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={isMenuOpen ? undefined : { y: -4 }}
      className={`relative ${isMenuOpen ? "z-30" : "z-0"}`}
    >
      <div className="group relative flex h-full flex-col rounded-2xl border border-white/[0.08] bg-[#0d110f]/90 backdrop-blur-md shadow-[0_8px_30px_-12px_rgba(0,0,0,0.8)] transition-all duration-200 hover:border-emerald-400/35 hover:bg-[#111714] hover:shadow-[0_14px_38px_-14px_rgba(16,185,129,0.28)]">
        {/* Szmaragdowo-stalowy akcent górny */}
        <div className="overflow-hidden rounded-t-2xl">
          <div className="h-[2px] w-full bg-gradient-to-r from-emerald-700 via-emerald-400/85 to-slate-300/45 opacity-80 transition-opacity duration-200 group-hover:opacity-100" />
        </div>

        {/* Menu 3 kropek w prawym górnym rogu karty */}
        <div className="absolute right-4 top-5 z-20">
          <ActionMenu
            ariaLabel={`Opcje przedmiotu ${subject.name}`}
            onEdit={() => onEdit(subject)}
            onDelete={() => onDelete(subject)}
            onOpenChange={setIsMenuOpen}
          />
        </div>

        <Link
          href={`/subject/${subject.id}`}
          className="flex flex-1 flex-col justify-between rounded-b-2xl p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060807] sm:p-6"
        >
          <div>
            <div className="mb-4 flex items-start justify-between gap-3 pr-10">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/15 to-slate-400/10 text-emerald-300 transition-colors duration-200 group-hover:border-emerald-400/45 group-hover:text-emerald-200">
                <BookOpen className="h-5 w-5" strokeWidth={1.8} />
              </div>
            </div>

            <h2 className="line-clamp-2 pr-2 text-lg font-semibold tracking-tight text-zinc-100 transition-colors group-hover:text-white">
              {subject.name}
            </h2>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs font-medium text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-emerald-400/80" />
              {formatNotesCount(subject.notes.length)}
            </span>

            <span className="inline-flex items-center gap-1 text-zinc-500 transition-colors duration-200 group-hover:text-emerald-300">
              Otwórz
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </Link>
      </div>
    </motion.div>
  );
}
