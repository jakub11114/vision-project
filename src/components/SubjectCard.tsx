"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen, FileText } from "lucide-react";
import { Subject, formatNotesCount } from "@/types/study";

interface SubjectCardProps {
  subject: Subject;
  index: number;
}

export function SubjectCard({ subject, index }: SubjectCardProps) {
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
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101015]/90 backdrop-blur-md shadow-[0_8px_30px_-12px_rgba(0,0,0,0.75)] transition-all duration-200 hover:border-amber-400/35 hover:bg-[#14141b] hover:shadow-[0_14px_38px_-14px_rgba(220,38,38,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070709]"
      >
        {/* Spójny czerwono-złoty akcent górny */}
        <div className="h-[2px] w-full bg-gradient-to-r from-red-700 via-amber-400/85 to-red-800/40 opacity-80 transition-opacity duration-200 group-hover:opacity-100" />

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/25 bg-gradient-to-br from-red-500/15 to-amber-500/10 text-amber-300 transition-colors duration-200 group-hover:border-amber-400/45 group-hover:text-amber-200">
                <BookOpen className="h-5 w-5" strokeWidth={1.8} />
              </div>

              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-zinc-500 transition-all duration-200 group-hover:border-amber-400/25 group-hover:bg-amber-400/10 group-hover:text-amber-300">
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>

            <h2 className="line-clamp-2 text-lg font-semibold tracking-tight text-zinc-100 transition-colors group-hover:text-white">
              {subject.name}
            </h2>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs font-medium text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-amber-400/75" />
              {formatNotesCount(subject.notes.length)}
            </span>

            <span className="text-zinc-500 transition-colors duration-200 group-hover:text-amber-300">
              Otwórz
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
