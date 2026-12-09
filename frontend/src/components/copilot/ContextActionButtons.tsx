"use client";

import Link from "next/link";
import { FileText, MapPin, PhoneCall, Scale, ShieldAlert, UserCheck } from "lucide-react";

export interface ContextCitationRef {
  act: string;
  sectionNumber: string;
}

interface ContextActionButtonsProps {
  userQuery: string;
  assistantText: string;
  citations?: ContextCitationRef[];
  isBnUi: boolean;
  isBusy: boolean;
  onTriggerPrompt: (prompt: string) => void;
  onNotifyInfo?: (message: string) => void;
}

const EMERGENCY_RE =
  /\b(attack(?:s|ed|ing)?|vandal(?:ize[sd]?|ism)|trespass(?:ed|ing)?|assault(?:ed|ing)?|beat(?:en|ing)?|threat(?:en(?:ed|ing)?)?|extort(?:ion)?|rob(?:bery|bed)?|stole|stolen|theft|arson|fire|mischief|harass(?:ed|ing|ment)?|arrest(?:ed)?|evict(?:ed|ion)?)\b|425|426|427|441|447|448|323|354|506|হামলা|ভাঙচুর|ভাংচুর|অনধিকার|দখল|মারধর|হুমকি|চুরি|ডাকাতি|অগ্নিসংযোগ|আগুন|গ্রেপ্তার|থানা|জিডি|এজাহার/i;

const WOMEN_CHILD_RE =
  /\b(domestic\s*violence|dowry|eve[\s-]*teasing|stalk(?:ing|ed|er)|sexual\s*(?:harass|assault|abuse|violence)|rape|acid\s*(?:throw|attack)|child\s*(?:abuse|marriage|labour|labor)|wife\s*(?:beat|assault|torture)|husband\s*(?:torture|beat|abuse)|nari\s*o\s*shishu|women(?:'s)?\s*(?:helpline|safety|violence|abuse)|cyber\s*(?:bully|harass|blackmail))\b|নারী\s*নির্যাতন|শিশু\s*নির্যাতন|পারিবারিক\s*সহিংসতা|যৌতুক|ইভ\s*টিজিং|ইভটিজিং|ধর্ষণ|যৌন\s*(?:হয়রানি|নির্যাতন)|এসিড|বাল্যবিবাহ|স্ত্রী\s*নির্যাতন|স্বামী\s*নির্যাতন|সাইবার\s*হয়রানি|ব্ল্যাকমেইল|১০৯|109/i;

const LEGAL_AID_RE =
  /\b(legal\s*aid|free\s*lawyer|cannot\s*afford|nlaso|16430)\b|আইনি\s*সহায়তা|লিগ্যাল\s*এইড|বিনামূল্যে\s*আইনি|টাকা\s*নেই|অসহায়|১৬৪৩০/i;

const PROPERTY_RE =
  /\b(land|property|plot|tree(?:s)?|fruit|crop(?:s)?|fence|boundary|orchard|garden|tenant|landlord|evict(?:ion)?|possession)\b|জমি|ভূমি|বাগান|গাছ|ফসল|সীমানা|দখল|ভাড়াটিয়া|উচ্ছেদ/i;

const NOTICE_DISPUTE_RE =
  /\b(cheque\s*(?:bounce|dishonou?r)|dishonou?r(?:ed)?|bounced|terminat(?:ed|ion)\s+without|wrongful(?:ly)?\s+terminat|fired\b|dismiss(?:ed)?\s+without|unpaid\s+(?:salary|wages|dues)|hasn['’]t\s+paid|not\s+paid\s+(?:my|the)\s+(?:salary|wages)|withheld\s+(?:salary|wages)|salary\s+due|breach\s+of\s+contract|scam(?:med)?|defraud(?:ed)?|serve\s+a?\s*legal\s+notice)\b|চেক\s*ডিজঅনার|বিনা\s*নোটিশে\s*(?:বরখাস্ত|ছাঁটাই|চাকরি)|চাকরি\s*থেকে\s*(?:বাদ|বরখাস্ত)|বেতন\s*(?:দেয়নি|আটকে|বকেয়া)|মজুরি\s*বকেয়া|চুক্তি\s*ভঙ্গ|লিগ্যাল\s*নোটিশ\s*(?:পাঠা|দিতে)/i;

const CONTRACT_RE =
  /\b(contract|agreement|clause|nda|lease|offer letter|service agreement|memorandum)\b|চুক্তি|অ্যাগ্রিমেন্ট|ধারা|চুক্তিপত্র/i;

const ALREADY_DRAFT_RE =
  /(\[Your Name\]|\[নাম\]|Officer-in-Charge|অফিসার ইনচার্জ|ভারপ্রাপ্ত কর্মকর্তা|Subject:\s*(General Diary|First Information|Legal Notice)|বিষয়:\s*(সাধারণ ডায়েরি|এজাহার|আইনি নোটিশ))/i;

function summarizeCitations(citations: ContextCitationRef[] | undefined, useEnglish: boolean): string {
  if (!citations || citations.length === 0) {
    return useEnglish ? "applicable Bangladesh statutory provisions" : "বাংলাদেশের প্রযোজ্য আইন ও ধারা";
  }
  const unique = citations
    .slice(0, 4)
    .map((c) => (useEnglish ? `${c.act} Section ${c.sectionNumber}` : `${c.act}-এর ধারা ${c.sectionNumber}`));
  return unique.join(", ");
}

export function isEmergencyScenario(userQuery: string, assistantText: string): boolean {
  const combined = `${userQuery}\n${assistantText}`;
  return EMERGENCY_RE.test(combined) || WOMEN_CHILD_RE.test(combined);
}

export default function ContextActionButtons({
  userQuery,
  assistantText,
  citations,
  isBnUi,
  isBusy,
  onTriggerPrompt,
  onNotifyInfo,
}: ContextActionButtonsProps) {
  const trimmedAssistant = assistantText.trim();
  if (!trimmedAssistant || ALREADY_DRAFT_RE.test(trimmedAssistant)) {
    return null;
  }

  const combined = `${userQuery}\n${assistantText}`;
  const userOnly = userQuery.trim();
  const isWomenChild = WOMEN_CHILD_RE.test(combined);
  const isEmergency = EMERGENCY_RE.test(combined) || isWomenChild;
  const isLegalAid = LEGAL_AID_RE.test(combined);
  const isProperty = PROPERTY_RE.test(combined);
  const isNoticeDispute = NOTICE_DISPUTE_RE.test(userOnly) || NOTICE_DISPUTE_RE.test(combined);
  const isContract = CONTRACT_RE.test(userOnly);

  // Skip action clutter on pure academic/definition lookups without a real dispute or emergency
  if (!isEmergency && !isNoticeDispute && !isLegalAid) {
    return null;
  }

  // Match button & auto-filled prompt language to the assistant reply's actual language
  const hasBengaliReply = /[\u0980-\u09FF]/.test(trimmedAssistant);
  const useEnglish = !hasBengaliReply || (!isBnUi && !/[\u0980-\u09FF]/.test(userQuery));

  const cleanContextSnippet = (userQuery || trimmedAssistant).replace(/\s+/g, " ").trim().slice(0, 220);
  const citationSummary = summarizeCitations(citations, useEnglish);

  const handleDraftGdOrNotice = () => {
    if (isBusy) return;
    if (isEmergency) {
      const prompt = useEnglish
        ? `Based on my situation ("${cleanContextSnippet}") and the verified statutes (${citationSummary}), draft a complete, filing-ready GD / FIR complaint template addressed to the Officer-in-Charge (OC) of my local Thana. Include placeholders for my name, NID, address, exact date/time, land/location details, itemized damage value in BDT (noting >= BDT 50 threshold for Section 427 if property damage applies), and witness names.`
        : `আমার উল্লিখিত ঘটনা ("${cleanContextSnippet}") এবং যাচাইকৃত আইন (${citationSummary}) অনুযায়ী নিকটস্থ থানার ভারপ্রাপ্ত কর্মকর্তার (OC) বরাবর দাখিলযোগ্য একটি পূর্ণাঙ্গ জিডি (GD) / এজাহার (FIR) খসড়া তৈরি করে দিন। খসড়ায় নাম, এনআইডি, তারিখ ও সময়, ঘটনাস্থল/জমির তফসিল, ক্ষয়ক্ষতির আনুমানিক আর্থিক পরিমাণ (টাকায়) এবং সাক্ষীদের তথ্যের জন্য স্পষ্ট ঘর রাখুন।`;
      onTriggerPrompt(prompt);
      return;
    }

    const prompt = useEnglish
      ? `Based on my situation ("${cleanContextSnippet}") and the verified statutes (${citationSummary}), draft a formal, Registered Post with A/D Legal Notice template tailored for Bangladesh practice, including clear factual chronology placeholders, statutory demand, compliance deadline, and legal consequences.`
      : `আমার উল্লিখিত বিষয় ("${cleanContextSnippet}") এবং যাচাইকৃত আইন (${citationSummary}) অনুযায়ী রেজিস্টার্ড ডাক ও এডি (Registered Post with A/D)-তে পাঠানোর উপযোগী একটি পেশাদার লিগ্যাল নোটিশের খসড়া তৈরি করে দিন।`;
    onTriggerPrompt(prompt);
  };

  const handlePrepLawyerBrief = () => {
    if (isBusy) return;
    const specialistEn = isProperty
      ? "property & criminal lawyer"
      : isEmergency
      ? "criminal lawyer"
      : "advocate";
    const specialistBn = isProperty
      ? "সম্পত্তি ও ফৌজদারি আইনজীবীর"
      : isEmergency
      ? "ফৌজদারি আইনজীবীর"
      : "অভিজ্ঞ আইনজীবীর";

    const prompt = useEnglish
      ? `Prepare a crisp 1-page consultation brief and evidence checklist so I can brief a Bangladesh ${specialistEn} immediately on this issue ("${cleanContextSnippet}"). List the exact documents to bring, key questions the advocate will ask, and realistic legal timelines.`
      : `এই বিষয়ে ("${cleanContextSnippet}") একজন বাংলাদেশি ${specialistBn} সাথে কথা বলার জন্য ১ পাতার একটি সংক্ষিপ্ত কনসালটেশন ব্রিফ ও প্রয়োজনীয় প্রমাণ/কাগজপত্রের চেকলিস্ট তৈরি করে দিন (কী কী দলিল, ছবি বা প্রমাণ সাথে নিতে হবে এবং পরবর্তী সময়সীমা কী)।`;
    onTriggerPrompt(prompt);
  };

  const handleHelplineClick = (number: string, messageEn: string, messageBn: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(number).catch(() => {});
    }
    onNotifyInfo?.(useEnglish ? messageEn : messageBn);
  };

  return (
    <div
      className="mt-3 pt-3 border-t border-(--text-primary)/8 space-y-2"
      aria-label={useEnglish ? "Immediate legal actions" : "তাৎক্ষণিক আইনি পদক্ষেপ"}
    >
      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-(--text-muted)">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{useEnglish ? "Quick Actions" : "তাৎক্ষণিক পদক্ষেপ"}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {(isEmergency || isNoticeDispute) && (
          <button
            type="button"
            disabled={isBusy}
            onClick={handleDraftGdOrNotice}
            className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-xs font-semibold shadow-2xs hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {isEmergency
                ? useEnglish
                  ? "Draft My GD / FIR"
                  : "জিডি / এজাহার খসড়া করুন"
                : useEnglish
                ? "Draft Legal Notice"
                : "লিগ্যাল নোটিশ খসড়া করুন"}
            </span>
          </button>
        )}

        {isEmergency && (
          <>
            <a
              href="tel:999"
              onClick={() =>
                handleHelplineClick(
                  "999",
                  "National Emergency Service 999 — opens phone dialer on mobile (999 copied).",
                  "জাতীয় জরুরি সেবা ৯৯৯ — মোবাইলে সরাসরি ডায়ালার খুলবে (৯৯৯ কপি করা হয়েছে)।"
                )
              }
              aria-label={useEnglish ? "Call 999 national emergency helpline" : "৯৯৯ জরুরি সেবায় কল করুন"}
              className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/30 bg-rose-500/8 text-rose-700 dark:text-rose-300 hover:bg-rose-500/15 text-xs font-semibold transition-colors cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">{useEnglish ? "Call 999" : "কল ৯৯৯"}</span>
            </a>

            {isWomenChild && (
              <a
                href="tel:109"
                onClick={() =>
                  handleHelplineClick(
                    "109",
                    "Women & Children Helpline 109 — opens phone dialer on mobile (109 copied).",
                    "নারী ও শিশু নির্যাতন প্রতিরোধ হেল্পলাইন ১০৯ — মোবাইলে ডায়ালার খুলবে (১০৯ কপি করা হয়েছে)।"
                  )
                }
                aria-label={
                  useEnglish
                    ? "Call 109 women and children helpline"
                    : "নারী ও শিশু সহায়তায় ১০৯-এ কল করুন"
                }
                className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/8 text-fuchsia-700 dark:text-fuchsia-300 hover:bg-fuchsia-500/15 text-xs font-semibold transition-colors cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">
                  {useEnglish ? "Call 109 (Women)" : "নারী ও শিশু ১০৯"}
                </span>
              </a>
            )}

            <a
              href="https://www.google.com/maps/search/?api=1&query=police+station+near+me"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={
                useEnglish ? "Find nearest police station in Google Maps" : "গুগল ম্যাপে নিকটস্থ থানা খুঁজুন"
              }
              className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-xl bg-(--text-primary)/[0.05] hover:bg-(--text-primary)/[0.10] border border-(--text-primary)/10 text-(--text-primary) text-xs font-medium transition-colors cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0 text-(--text-muted)" aria-hidden="true" />
              <span className="whitespace-nowrap">
                {useEnglish ? "Find Nearest Thana" : "নিকটস্থ থানা খুঁজুন"}
              </span>
            </a>
          </>
        )}

        {(isEmergency || isLegalAid) && (
          <a
            href="tel:16430"
            onClick={() =>
              handleHelplineClick(
                "16430",
                "National Legal Aid Helpline 16430 — free government legal aid (16430 copied).",
                "জাতীয় আইনগত সহায়তা হেল্পলাইন ১৬৪৩০ — সরকারি বিনামূল্যে আইনি সেবা (১৬৪৩০ কপি করা হয়েছে)।"
              )
            }
            aria-label={
              useEnglish ? "Call 16430 national legal aid helpline" : "১৬৪৩০ সরকারি আইনি সহায়তায় কল করুন"
            }
            className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/8 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 text-xs font-medium transition-colors cursor-pointer"
          >
            <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {useEnglish ? "Legal Aid 16430" : "আইনি সহায়তা ১৬৪৩০"}
            </span>
          </a>
        )}

        <button
          type="button"
          disabled={isBusy}
          onClick={handlePrepLawyerBrief}
          className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-xl bg-(--text-primary)/[0.05] hover:bg-(--text-primary)/[0.10] border border-(--text-primary)/10 text-(--text-primary) text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Scale className="w-3.5 h-3.5 shrink-0 text-(--text-muted)" aria-hidden="true" />
          <span className="whitespace-nowrap">
            {isProperty
              ? useEnglish
                ? "Prep Property Lawyer Brief"
                : "আইনজীবীর জন্য ব্রিফ ও চেকলিস্ট"
              : useEnglish
              ? "Prep Lawyer Brief"
              : "আইনজীবীর জন্য ব্রিফ তৈরি করুন"}
          </span>
        </button>

        <Link
          href="/contractmind?from=copilot"
          onClick={() => {
            if (typeof window !== "undefined") {
              try {
                window.localStorage.setItem(
                  "advotech_lawyer_handoff_context",
                  JSON.stringify({
                    summary: cleanContextSnippet,
                    citations: citationSummary,
                    timestamp: Date.now(),
                  })
                );
              } catch {
                // Ignore storage errors
              }
            }
          }}
          className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-500/30 bg-indigo-500/8 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/15 text-xs font-medium transition-colors cursor-pointer"
        >
          <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">
            {useEnglish ? "Verified Lawyer Review" : "ভেরিফায়েড আইনজীবী রিভিউ"}
          </span>
        </Link>

        {isContract && (
          <Link
            href="/contractmind"
            className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-2 rounded-xl bg-(--text-primary)/[0.05] hover:bg-(--text-primary)/[0.10] border border-(--text-primary)/10 text-(--text-primary) text-xs font-medium transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 shrink-0 text-(--text-muted)" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {useEnglish ? "Audit Contract" : "চুক্তি অডিট করুন"}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
