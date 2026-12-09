"use client";

import { useEffect, useState } from "react";
import { Check, CheckSquare, ChevronDown, ChevronRight, ClipboardList, Clock } from "lucide-react";

function extractDeadlineBadge(text: string): string | null {
  const m = text.match(
    /\b(\d+\s*(?:hours?|days?|weeks?|months?|years?))\b|([০-৯\d]+\s*(?:ঘণ্টা|ঘন্টা|দিন|সপ্তাহ|মাস|বছর))/i
  );
  return m ? m[0] : null;
}

function usePersistedChecked(storageKey: string): [Record<number, boolean>, (idx: number) => void] {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        setChecked(JSON.parse(raw) as Record<number, boolean>);
      }
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  const toggle = (idx: number) => {
    setChecked((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
      }
      return next;
    });
  };

  return [checked, toggle];
}

export function InteractiveActionSteps({
  steps,
  isBn,
  defaultOpen = false,
  storageKey,
}: {
  steps: string[];
  isBn: boolean;
  defaultOpen?: boolean;
  storageKey: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [checked, toggle] = usePersistedChecked(`advotech_steps_${storageKey}`);

  if (!steps.length) return null;

  const hasBengaliSteps = steps.some((s) => /[\u0980-\u09FF]/.test(s));
  const labelBn = hasBengaliSteps || isBn;
  const completedCount = steps.filter((_, idx) => Boolean(checked[idx])).length;

  return (
    <div className="mt-3 pt-3 border-t border-(--text-primary)/8">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 text-left py-1 text-xs font-semibold text-(--text-primary)/80 hover:text-(--text-primary) transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5 flex-wrap">
          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>
            {labelBn
              ? `পরবর্তী করণীয় পদক্ষেপ (${completedCount}/${steps.length})`
              : `Action Checklist (${completedCount}/${steps.length})`}
          </span>
        </span>
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-(--text-muted)" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-(--text-muted)" />
        )}
      </button>

      {open && (
        <ul className="mt-2 space-y-1.5 pl-0.5">
          {steps.map((step, idx) => {
            const done = Boolean(checked[idx]);
            const deadline = extractDeadlineBadge(step);
            return (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full flex items-start gap-2.5 text-left py-1 px-1.5 rounded-lg hover:bg-(--text-primary)/[0.04] transition-colors cursor-pointer"
                >
                  <span
                    className={`mt-1 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "border-(--text-primary)/25 bg-transparent"
                    }`}
                  >
                    {done && <Check className="w-3 h-3" strokeWidth={2.5} />}
                  </span>
                  <span
                    className={`flex-1 text-[13.5px] leading-[1.6] wrap-break-word ${
                      done ? "line-through text-(--text-muted)" : "text-(--text-primary)/88"
                    }`}
                  >
                    {step}
                    {deadline && (
                      <span className="inline-flex items-center gap-1 ml-2 px-1.5 py-0.5 rounded-md bg-amber-500/12 text-amber-700 dark:text-amber-300 text-[11px] font-medium align-middle">
                        <Clock className="w-2.5 h-2.5" />
                        {deadline}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

interface EvidenceCategory {
  id: string;
  re: RegExp;
  titleEn: string;
  titleBn: string;
  itemsEn: string[];
  itemsBn: string[];
}

const EVIDENCE_CATEGORIES: EvidenceCategory[] = [
  {
    id: "cheque",
    re: /\b(cheque\s*(?:bounce|dishonou?r)|138|negotiable\s*instrument)\b|চেক\s*ডিজঅনার|১৩৮/i,
    titleEn: "Cheque Dishonour Evidence Checklist",
    titleBn: "চেক ডিজঅনার মামলার প্রমাণ চেকলিস্ট",
    itemsEn: [
      "Original dishonoured cheque (check signature & date)",
      "Bank Return Memo / Dishonour Slip with bank seal & date",
      "Written Legal Notice sent within 30 days of dishonour",
      "Registered Post with A/D receipt or courier tracking proof",
    ],
    itemsBn: [
      "মূল ডিজঅনার্ড চেক (স্বাক্ষর ও তারিখ যাচাইকৃত)",
      "ব্যাংকের সিল ও তারিখসহ ডিজঅনার স্লিপ / রিটার্ন মেমো",
      "ডিজঅনারের ৩০ দিনের মধ্যে পাঠানো লিখিত লিগ্যাল নোটিশ",
      "রেজিস্টার্ড ডাক ও এডি (A/D) রসিদ বা ডেলিভারি প্রমাণ",
    ],
  },
  {
    id: "property",
    re: /\b(land|property|khatian|deed|trespass|evict|boundary|possession)\b|জমি|দলিল|খতিয়ান|দখল|উচ্ছেদ|সীমানা/i,
    titleEn: "Property & Land Dispute Documents",
    titleBn: "জমি ও সম্পত্তি বিরোধের কাগজপত্র",
    itemsEn: [
      "Registered Sale Deed (Kabala) / Title Deed & Chain of Title",
      "Updated Khatian (CS / SA / RS / BS / City Jorip)",
      "Up-to-date Land Development Tax (Khajna) receipt & Mutation (Namjari)",
      "Timestamped photos/videos of boundary, damage, or encroachment",
    ],
    itemsBn: [
      "রেজিস্টার্ড সাফ-কবলা দলিল ও পূর্ববর্তী বায়া দলিল",
      "সর্বশেষ খতিয়ান (CS / SA / RS / BS / সিটি জরিপ)",
      "হালনাগাদ ভূমি উন্নয়ন কর (খাজনা) রসিদ ও নামজারি পর্চা",
      "সীমানা, দখল বা ক্ষয়ক্ষতির তারিখ-সময়যুক্ত ছবি ও ভিডিও",
    ],
  },
  {
    id: "labour",
    re: /\b(terminat|salary|wages|gratuity|labour\s*act|dismiss|fired)\b|চাকরি|বেতন|মজুরি|বরখাস্ত|ছাঁটাই|শ্রম\s*আইন/i,
    titleEn: "Employment Dispute Documents",
    titleBn: "চাকরি ও শ্রম বিরোধের কাগজপত্র",
    itemsEn: [
      "Appointment letter / Employment contract / Service book",
      "Salary slips or bank statements showing last drawn wages",
      "Termination / dismissal letter, email, or WhatsApp notice",
      "Written grievance/demand letter sent to employer",
    ],
    itemsBn: [
      "নিয়োগপত্র (Appointment Letter) বা সার্ভিস বুক",
      "বেতন স্লিপ বা সর্বশেষ বেতনের ব্যাংক স্টেটমেন্ট",
      "চাকরিচ্যুতি বা বরখাস্তের চিঠি / ইমেইল / মেসেজ",
      "প্রতিষ্ঠানের নিকট পাঠানো লিখিত অভিযোগ বা দাবি পত্র",
    ],
  },
  {
    id: "women_cyber",
    re: /\b(domestic\s*violence|dowry|harass|cyber|blackmail|assault|threat|gd|fir)\b|নারী|যৌতুক|হয়রানি|সাইবার|হুমকি|মারধর|জিডি|এজাহার/i,
    titleEn: "Safety & Incident Evidence Checklist",
    titleBn: "ঘটনা ও নিরাপত্তার প্রমাণ চেকলিস্ট",
    itemsEn: [
      "Medical / injury certificate from Govt. hospital (if physical harm)",
      "Unedited screenshots with URL/phone number & timestamps",
      "Copy of GD / FIR submitted at Thana with tracking number",
      "Names and contact info of at least 2 independent witnesses",
    ],
    itemsBn: [
      "শারীরিক আঘাত থাকলে সরকারি হাসপাতালের মেডিকেল সার্টিফিকেট",
      "তারিখ, ফোন নম্বর বা URL-সহ অক্ষত স্ক্রিনশট/কল রেকর্ড",
      "থানায় দায়েরকৃত জিডি (GD) বা এজাহারের কপি ও নম্বর",
      "ঘটনার প্রত্যক্ষদর্শী কমপক্ষে ২ জন সাক্ষীর নাম ও নম্বর",
    ],
  },
];

export function EvidenceReadinessChecklist({
  userQuery,
  assistantText,
  isBn,
  storageKey,
}: {
  userQuery: string;
  assistantText: string;
  isBn: boolean;
  storageKey: string;
}) {
  const [open, setOpen] = useState(false);
  const [checked, toggle] = usePersistedChecked(`advotech_evidence_${storageKey}`);

  const combined = `${userQuery}\n${assistantText}`;
  const category = EVIDENCE_CATEGORIES.find((c) => c.re.test(combined));
  if (!category) return null;

  const hasBn = /[\u0980-\u09FF]/.test(assistantText) || isBn;
  const items = hasBn ? category.itemsBn : category.itemsEn;
  const title = hasBn ? category.titleBn : category.titleEn;
  const readyCount = items.filter((_, idx) => Boolean(checked[idx])).length;

  return (
    <div className="mt-2.5 pt-2.5 border-t border-(--text-primary)/8">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 text-left py-1 text-xs font-semibold text-(--text-primary)/80 hover:text-(--text-primary) transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5">
          <ClipboardList className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          <span>
            {title} ({readyCount}/{items.length})
          </span>
        </span>
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-(--text-muted)" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-(--text-muted)" />
        )}
      </button>

      {open && (
        <ul className="mt-2 space-y-1.5 pl-0.5">
          {items.map((item, idx) => {
            const done = Boolean(checked[idx]);
            return (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full flex items-start gap-2.5 text-left py-1 px-1.5 rounded-lg hover:bg-(--text-primary)/[0.04] transition-colors cursor-pointer"
                >
                  <CheckSquare
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      done ? "text-sky-600 dark:text-sky-400" : "text-(--text-muted)/60"
                    }`}
                  />
                  <span
                    className={`flex-1 text-[13px] leading-[1.55] ${
                      done ? "line-through text-(--text-muted)" : "text-(--text-primary)/85"
                    }`}
                  >
                    {item}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
