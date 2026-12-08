"use client";

import React from "react";
import { CalendarClock, ExternalLink } from "lucide-react";
import { DeadlineTimelineItem } from "@/lib/apiServices";

interface TimelineSectionProps {
  items: DeadlineTimelineItem[];
  isBn: boolean;
  onJumpToPage?: (pageNum: number) => void;
}

export default function TimelineSection({
  items,
  isBn,
  onJumpToPage,
}: TimelineSectionProps) {
  if (!items || items.length === 0) return null;

  return (
    <section className="rounded-2xl border border-(--text-primary)/10 bg-(--bg-card) p-5 sm:p-6 space-y-4 print:border-neutral-300">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-(--text-primary)/10">
        <div className="flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-(--text-muted)" />
          <h2 className="text-base font-serif font-bold text-(--text-primary)">
            {isBn ? "সময়সীমা ও দায়িত্বের টাইমলাইন" : "Obligation & Deadline Timeline"}
          </h2>
        </div>
        <span className="text-[11px] font-mono text-(--text-muted)">
          {items.length} {isBn ? "টি টাইম-উইন্ডো" : "WINDOWS"}
        </span>
      </div>

      <div className="divide-y divide-(--text-primary)/8">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <div className="flex items-start gap-3 min-w-0">
              <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase bg-(--bg-surface) border border-(--text-primary)/12 text-(--text-primary) shrink-0 mt-0.5">
                {item.window}
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-[13px] font-medium text-(--text-primary) leading-snug">
                  {item.title}
                </p>
                <p className="text-[11px] font-mono text-(--text-muted) mt-0.5">
                  {item.category}
                  {item.source_clause ? ` · ${item.source_clause}` : ""}
                </p>
              </div>
            </div>

            {item.page_number && onJumpToPage ? (
              <button
                type="button"
                onClick={() => onJumpToPage(item.page_number!)}
                className="inline-flex items-center gap-1 self-start sm:self-center px-2 py-1 rounded-lg bg-(--bg-surface) border border-(--text-primary)/10 text-[10px] font-mono text-(--text-muted) hover:text-(--text-primary) cursor-pointer shrink-0 print:hidden"
              >
                <span>{isBn ? `পৃষ্ঠা ${item.page_number}` : `p.${item.page_number}`}</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
