"use client";

import { MessageSquarePlus } from "lucide-react";

export default function ClarificationChips({
  assistantText,
  isBn,
  isBusy,
  onSelect,
}: {
  assistantText: string;
  isBn: boolean;
  isBusy: boolean;
  onSelect: (reply: string) => void;
}) {
  const hasBn = /[\u0980-\u09FF]/.test(assistantText) || isBn;
  const lower = assistantText.toLowerCase();

  const chips: string[] = [];
  if (/contract|agreement|চুক্তি|নিয়োগপত্র|দলিল/i.test(lower)) {
    chips.push(
      hasBn ? "হ্যাঁ, আমার কাছে লিখিত চুক্তি/দলিল আছে।" : "Yes, I have a written contract/deed.",
      hasBn ? "না, কোনো লিখিত চুক্তি নেই (মৌখিক)।" : "No, there is no written contract (verbal)."
    );
  }
  if (/notice|নোটিশ|date|তারিখ|দিন|days|month/i.test(lower)) {
    chips.push(
      hasBn ? "ঘটনাটি ৩০ দিনের মধ্যে ঘটেছে।" : "It happened within the last 30 days.",
      hasBn ? "কোনো লিখিত নোটিশ এখনো পাঠানো হয়নি।" : "No written notice has been sent yet."
    );
  }
  if (/salary|wages|amount|টাকা|বেতন|চেক|cheque/i.test(lower)) {
    chips.push(
      hasBn ? "বকেয়া/ক্ষতির প্রমাণ (স্লিপ/মেসেজ) আমার কাছে আছে।" : "I have payment/dishonour proof (slip/messages)."
    );
  }

  if (chips.length === 0) {
    chips.push(
      hasBn ? "হ্যাঁ, আমার কাছে লিখিত প্রমাণ আছে।" : "Yes, I have written evidence.",
      hasBn ? "না, লিখিত প্রমাণ নেই — পরবর্তী করণীয় কী?" : "No written proof yet — what should I do?"
    );
  }

  return (
    <div className="mt-3 pt-2.5 border-t border-(--text-primary)/8 space-y-1.5">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-(--text-muted)">
        <MessageSquarePlus className="w-3.5 h-3.5" />
        <span>{hasBn ? "দ্রুত উত্তর দিন (১ ক্লিকে):" : "Quick Reply (1-tap):"}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {chips.slice(0, 4).map((chip, idx) => (
          <button
            key={idx}
            type="button"
            disabled={isBusy}
            onClick={() => onSelect(chip)}
            className="px-3 py-1.5 rounded-full border border-(--text-primary)/14 bg-(--bg-surface) hover:bg-(--text-primary)/[0.07] text-xs font-medium text-(--text-primary) transition-colors cursor-pointer disabled:opacity-45"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
