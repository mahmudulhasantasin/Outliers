"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download, FileEdit, Printer, X } from "lucide-react";

const DRAFT_HEADER_RE =
  /(\[Your Name\]|\[নাম\]|Officer-in-Charge|অফিসার ইনচার্জ|ভারপ্রাপ্ত কর্মকর্তা|Subject:\s*(General Diary|First Information|Legal Notice)|বিষয়:\s*(সাধারণ ডায়েরি|এজাহার|আইনি নোটিশ))/i;

function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\[([^\]\n]{2,60})\]/g) || [];
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const raw of matches) {
    const inner = raw.slice(1, -1).trim();
    if (!inner || /^https?:/i.test(inner)) continue;
    if (!seen.has(inner)) {
      seen.add(inner);
      unique.push(inner);
    }
  }
  return unique.slice(0, 18);
}

export default function InlineDraftBuilder({
  assistantText,
  isBn,
  onNotifyInfo,
}: {
  assistantText: string;
  isBn: boolean;
  onNotifyInfo?: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const placeholders = useMemo(() => extractPlaceholders(assistantText), [assistantText]);
  const isDraft = DRAFT_HEADER_RE.test(assistantText) && placeholders.length >= 2;

  const filledText = useMemo(() => {
    let result = assistantText;
    for (const key of placeholders) {
      const val = values[key]?.trim();
      if (val) {
        result = result.split(`[${key}]`).join(val);
      }
    }
    return result;
  }, [assistantText, placeholders, values]);

  if (!isDraft) return null;

  const hasBn = /[\u0980-\u09FF]/.test(assistantText) || isBn;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(filledText);
      setCopied(true);
      onNotifyInfo?.(hasBn ? "পূরণকৃত খসড়া কপি করা হয়েছে।" : "Filled draft copied to clipboard.");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotifyInfo?.(hasBn ? "কপি করা যায়নি।" : "Could not copy draft.");
    }
  };

  const handleDownloadWord = () => {
    const escaped = filledText
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br/>");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Legal Draft</title><style>body{font-family:'Times New Roman','Kalpurush',serif;font-size:12pt;line-height:1.6;margin:1in;color:#111;}</style></head><body>${escaped}</body></html>`;
    const blob = new Blob(["\ufeff", html], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `legal-draft-${Date.now()}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    onNotifyInfo?.(hasBn ? "Word (.doc) ফাইল ডাউনলোড হয়েছে।" : "Word (.doc) draft downloaded.");
  };

  const handlePrint = () => {
    const escaped = filledText
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br/>");
    const win = window.open("", "_blank", "width=820,height=700");
    if (!win) return;
    win.document.write(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Print Legal Draft</title><style>body{font-family:'Times New Roman','Noto Sans Bengali',serif;font-size:12pt;line-height:1.65;margin:48px;color:#111;}@media print{body{margin:20mm;}}</style></head><body>${escaped}</body></html>`
    );
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="mt-3 pt-3 border-t border-(--text-primary)/8">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          <FileEdit className="w-3.5 h-3.5 shrink-0" />
          <span>
            {open
              ? hasBn
                ? "ফর্ম বন্ধ করুন"
                : "Close Draft Filler"
              : hasBn
              ? `ফর্ম পূরণ ও ডাউনলোড (${placeholders.length}টি ঘর)`
              : `Fill & Export Draft (${placeholders.length} fields)`}
          </span>
        </button>
      </div>

      {open && (
        <div className="mt-3 p-3.5 rounded-2xl bg-(--bg-surface) border border-(--text-primary)/12 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-(--text-primary)">
              {hasBn
                ? "তথ্য বসিয়ে খসড়া তৈরি ও ডাউনলোড করুন"
                : "Fill Placeholders & Export Document"}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {placeholders.map((field) => (
              <label key={field} className="block space-y-1">
                <span className="text-[11px] font-medium text-(--text-muted) block truncate">
                  {field}
                </span>
                <input
                  type="text"
                  value={values[field] || ""}
                  onChange={(e) => setValues((prev) => ({ ...prev, [field]: e.target.value }))}
                  placeholder={field}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-(--bg-primary) border border-(--text-primary)/12 text-xs text-(--text-primary) focus:outline-none focus:border-(--text-primary)/40"
                />
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-(--text-primary)/[0.06] hover:bg-(--text-primary)/[0.12] text-xs font-medium text-(--text-primary) cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{hasBn ? "কপি করুন" : "Copy Filled"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadWord}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{hasBn ? "Word (.doc) ডাউনলোড" : "Download Word (.doc)"}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-(--text-primary)/[0.06] hover:bg-(--text-primary)/[0.12] text-xs font-medium text-(--text-primary) cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{hasBn ? "প্রিন্ট / PDF" : "Print / Save PDF"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
