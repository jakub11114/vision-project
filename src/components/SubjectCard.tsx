"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen, FileText } from "lucide-react";
import {
  Subject,
  formatNotesCount,
  getSubjectColor,
} from "@/types/study";

interface SubjectCardProps {
  subject: Subject;
  index: number;
}

export function SubjectCard({ subject, index }: SubjectCardProps) {
  const color = getSubjectColor(subject.color);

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
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
    >
      <Link
        href={`/subject/${subject.id}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-shadow duration-200 hover:border-neutral-300/90 hover:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
      >
        {/* Górny pasek w kolorze przedmiotu */}
        <div className={`h-1.5 w-full ${color.barClass}`} />

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl border ${color.softBgClass} ${color.borderClass} ${color.badgeTextClass}`}
              >
                <BookOpen className="h-5 w-5" strokeWidth={1.8} />
              </div>

              <span className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-all duration-200 group-hover:bg-neutral-100 group-hover:text-neutral-900">
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>

            <h2 className="line-clamp-2 text-lg font-semibold tracking-tight text-neutral-900">
              {subject.name}
            </h2>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-neutral-100 pt-4 text-xs font-medium text-neutral-500">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-neutral-400" />
              {formatNotesCount(subject.notes.length)}
            </span>

            <span className="inline-flex items-center gap-1.5 text-neutral-400">
              <span
                className={`h-2 w-2 rounded-full ${color.barClass}`}
                aria-hidden="true"
              />
              {color.label}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
