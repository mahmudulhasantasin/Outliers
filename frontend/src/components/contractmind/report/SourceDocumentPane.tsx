"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { FileText, Search, X } from "lucide-react";
import { SourcePageItem } from "@/lib/apiServices";

interface SourceDocumentPaneProps {
  pages: SourcePageItem[];
  activePage: number;
  onChangePage: (pageNum: number) => void;
  highlightQuote?: string | null;
  onClose: () => void;
  isBn: boolean;
  supportingDocuments?: string[] | null;
}

export default function SourceDocumentPane({
  pages,
  activePage,
  onChangePage,
  highlightQuote,
  onClose,
  isBn,
  supportingDocuments,
}: SourceDocumentPaneProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const markRef = useRef<HTMLElement | null>(null);

  const currentPageObj = useMemo(() => {
    if (!pages || pages.length === 0) return null;
    return pages.find((p) => p.page_number === activePage) || pages[0];
  }, [pages, activePage]);

  useEffect(() => {
    if (markRef.current) {
      markRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activePage, highlightQuote, searchQuery]);

  const renderedSegments = useMemo(() => {
    const rawText = currentPageObj?.text || "";
    if (!rawText) return [{ text: "", highlighted: false }];

    const needle = (searchQuery.trim() || highlightQuote?.trim() || "").trim();
    if (!needle || needle.length < 4) {
      return [{ text: rawText, highlighted: false }];
    }

    const lowerRaw = rawText.toLowerCase();
    // Try exact quote first, then fallback to first 60 chars of quote
    let probe = needle.toLowerCase();
    let idx = lowerRaw.indexOf(probe);
    if (idx === -1 && probe.length > 60) {
      probe = probe.slice(0, 60).trim();
      idx = lowerRaw.indexOf(probe);
    }
    if (idx === -1) {
      return [{ text: rawText, highlighted: false }];
    }

    const segments: Array<{ text: string; highlighted: boolean }> = [];
    let cursor = 0;
    while (idx !== -1) {
      if (idx > cursor) {
        segments.push({ text: rawText.slice(cursor, idx), highlighted: false });
      }
      segments.push({ text: rawText.slice(idx, idx + probe.length), highlighted: true });
      cursor = idx + probe.length;
      idx = searchQuery.trim() ? lowerRaw.indexOf(probe, cursor) : -1;
    }
    if (cursor < rawText.length) {
      segments.push({ text: rawText.slice(cursor), highlighted: false });
    }
    return segments;
  }, [currentPageObj, highlightQuote, searchQuery]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  if (!pages || pages.length === 0) return null;

  const panelContent = (
    <div className="rounded-2xl xl:rounded-2xl border border-(--text-primary)/12 bg-(--bg-card) flex flex-col h-full max-h-[100vh] xl:max-h-[82vh] overflow-hidden shadow-lg xl:shadow-xs">
      {/* Header */}
      <div className="px-4 py-3 border-b border-(--text-primary)/10 bg-(--bg-surface)/75 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-(--text-muted) shrink-0" />
          <div className="min-w-0">
            <h3 className="text-xs font-serif font-bold text-(--text-primary) truncate">
              {isBn ? "মূল চুক্তির উৎস টেক্সট" : "Source Contract Inspector"}
            </h3>
            <p className="text-[10px] font-mono text-(--text-muted)">
              {isBn ? `মোট ${pages.length} পৃষ্ঠা` : `${pages.length} page(s) indexed`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-(--text-muted) hover:text-(--text-primary) hover:bg-(--text-primary)/5 cursor-pointer"
          aria-label={isBn ? "উৎস টেক্সট বন্ধ করুন" : "Close source viewer"}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Supporting Docs Bundle Indicator */}
      {supportingDocuments && supportingDocuments.length > 0 && (
        <div className="px-4 py-2 border-b border-(--text-primary)/8 bg-(--bg-surface)/40 flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-(--text-muted)">
          <span>{isBn ? "সংযুক্ত নথি:" : "Bundle:"}</span>
          {supportingDocuments.map((docName, idx) => (
            <span
              key={idx}
              className="px-1.5 py-0.5 rounded bg-(--bg-card) border border-(--text-primary)/10 text-(--text-primary)"
            >
              {docName}
            </span>
          ))}
        </div>
      )}

      {/* Page Tabs & Search */}
      <div className="px-4 py-2.5 border-b border-(--text-primary)/10 space-y-2 shrink-0 bg-(--bg-card)">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {pages.map((p) => {
            const isSel = p.page_number === (currentPageObj?.page_number ?? 1);
            return (
              <button
                key={p.page_number}
                type="button"
                onClick={() => onChangePage(p.page_number)}
                className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold shrink-0 transition-colors cursor-pointer ${
                  isSel
                    ? "bg-(--accent-solid) text-(--accent-contrast)"
                    : "bg-(--bg-surface) text-(--text-muted) hover:text-(--text-primary) border border-(--text-primary)/10"
                }`}
              >
                {isBn ? `পৃষ্ঠা ${p.page_number}` : `p.${p.page_number}`}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-(--text-muted) absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isBn ? "এই পৃষ্ঠায় খুঁজুন..." : "Search inside this page..."}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-(--bg-surface) border border-(--text-primary)/10 text-xs text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none focus:ring-1 focus:ring-(--text-primary)/30"
          />
        </div>
      </div>

      {/* Extracted Page Body */}
      <div className="flex-1 overflow-y-auto p-4 text-xs leading-relaxed text-(--text-primary)/90 whitespace-pre-wrap font-sans">
        {renderedSegments.map((seg, i) =>
          seg.highlighted ? (
            <mark
              key={i}
              ref={i === renderedSegments.findIndex((s) => s.highlighted) ? markRef : undefined}
              className="bg-amber-300/60 dark:bg-amber-500/35 text-(--text-primary) px-0.5 rounded-xs font-medium"
            >
              {seg.text}
            </mark>
          ) : (
            <React.Fragment key={i}>{seg.text}</React.Fragment>
          )
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop xl+ Sticky Split Pane */}
      <aside className="hidden xl:block xl:sticky xl:top-6 print:hidden">
        {panelContent}
      </aside>

      {/* Laptop / Tablet / Mobile Slide-Over Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isBn ? "মূল চুক্তির উৎস টেক্সট" : "Source Contract Inspector"}
        className="xl:hidden fixed inset-0 z-50 flex justify-end print:hidden"
      >
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
          aria-hidden="true"
        />
        <aside className="relative z-10 w-full max-w-md h-full p-2 sm:p-3">
          {panelContent}
        </aside>
      </div>
    </>
  );
}
