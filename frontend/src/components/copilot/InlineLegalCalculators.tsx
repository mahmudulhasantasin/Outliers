"use client";

import { useMemo, useState } from "react";
import { Calculator, Calendar, ChevronDown, ChevronRight } from "lucide-react";
import { isSaudiPackText } from "@/lib/jurisdiction";

const CHEQUE_RE = /\b(cheque\s*(?:bounce|dishonou?r)|138|negotiable\s*instrument)\b|চেক\s*ডিজঅনার|১৩৮/i;
const LABOUR_RE =
  /\b(terminat|gratuity|severance|notice\s*pay|labour\s*act|wages|salary\s*due)\b|বরখাস্ত|ছাঁটাই|গ্র্যাচুইটি|শ্রম\s*আইন|নোটিশ\s*পে/i;
const STAMP_RE =
  /\b(stamp\s*duty|court\s*fee|agreement\s*value|lease\s*value|suit\s*valuation)\b|স্ট্যাম্প\s*(?:ডিউটি|ফি)|কোর্ট\s*ফি|চুক্তির\s*মূল্য/i;

function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "-";
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function InlineLegalCalculators({
  userQuery,
  assistantText,
  isBn,
}: {
  userQuery: string;
  assistantText: string;
  isBn: boolean;
}) {
  const combined = `${userQuery}\n${assistantText}`;
  const isSaudiPack = isSaudiPackText(assistantText);
  const isCheque = CHEQUE_RE.test(combined);
  const isLabour = LABOUR_RE.test(combined);
  const isStamp = STAMP_RE.test(combined);

  const [open, setOpen] = useState(false);
  const [dishonourDate, setDishonourDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [basicSalary, setBasicSalary] = useState("25000");
  const [serviceYears, setServiceYears] = useState("4");
  const [claimAmount, setClaimAmount] = useState("500000");

  const labourCalc = useMemo(() => {
    const salary = Math.max(0, Number(basicSalary) || 0);
    const years = Math.max(0, Number(serviceYears) || 0);
    const noticePay120 = Math.round((salary / 30) * 120);
    const gratuityDaysPerYear = years > 10 ? 45 : 30;
    const gratuity = years >= 1 ? Math.round((salary / 30) * gratuityDaysPerYear * Math.floor(years)) : 0;
    return { noticePay120, gratuity, gratuityDaysPerYear };
  }, [basicSalary, serviceYears]);

  const stampCalc = useMemo(() => {
    const val = Math.max(0, Number(claimAmount) || 0);
    const estCourtFee = Math.min(50000, Math.max(300, Math.round(val * 0.02)));
    return { val, estCourtFee };
  }, [claimAmount]);

  if (isSaudiPack || (!isCheque && !isLabour && !isStamp)) return null;

  const hasBn = /[\u0980-\u09FF]/.test(assistantText) || isBn;

  return (
    <div className="mt-2.5 pt-2.5 border-t border-(--text-primary)/8">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-2 text-left py-1 text-xs font-semibold text-(--text-primary)/80 hover:text-(--text-primary) transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5">
          <Calculator className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
          <span>
            {isCheque
              ? hasBn
                ? "চেক ডিজঅনার (ধারা ১৩৮) সময়সীমা ক্যালকুলেটর"
                : "NI Act s.138 Deadline Calculator"
              : isLabour
              ? hasBn
                ? "শ্রম আইন প্রাপ্য ও গ্র্যাচুইটি ক্যালকুলেটর"
                : "Labour Act Severance & Gratuity Estimator"
              : hasBn
              ? "স্ট্যাম্প ও কোর্ট ফি এস্টিমেটর"
              : "Court Fee & Stamp Estimator"}
          </span>
        </span>
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-(--text-muted)" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-(--text-muted)" />
        )}
      </button>

      {open && (
        <div className="mt-2 p-3 rounded-xl bg-(--bg-surface) border border-violet-500/20 space-y-2.5 text-xs">
          {isCheque && (
            <div className="space-y-2">
              <label className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 font-medium text-(--text-primary)">
                  <Calendar className="w-3.5 h-3.5 text-violet-500" />
                  {hasBn ? "চেক ডিজঅনারের তারিখ:" : "Cheque Dishonour Date:"}
                </span>
                <input
                  type="date"
                  value={dishonourDate}
                  onChange={(e) => setDishonourDate(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-(--bg-primary) border border-(--text-primary)/15 text-(--text-primary)"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="p-2 rounded-lg bg-(--bg-primary) border border-(--text-primary)/10">
                  <div className="text-[10.5px] text-(--text-muted)">
                    {hasBn ? "লিগ্যাল নোটিশের শেষ দিন (+৩০ দিন)" : "Legal Notice Deadline (+30d)"}
                  </div>
                  <div className="font-semibold text-(--text-primary) mt-0.5">
                    {addDays(dishonourDate, 30)}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-(--bg-primary) border border-(--text-primary)/10">
                  <div className="text-[10.5px] text-(--text-muted)">
                    {hasBn ? "পরিশোধের সময়সীমা (+৬০ দিন অনুমান)" : "Waiting Period End (+60d est.)"}
                  </div>
                  <div className="font-semibold text-(--text-primary) mt-0.5">
                    {addDays(dishonourDate, 60)}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-(--bg-primary) border border-(--text-primary)/10">
                  <div className="text-[10.5px] text-(--text-muted)">
                    {hasBn ? "মামলা দায়েরের শেষ সময় (+৯০ দিন)" : "Case Filing Window (+90d est.)"}
                  </div>
                  <div className="font-semibold text-rose-600 dark:text-rose-400 mt-0.5">
                    {addDays(dishonourDate, 90)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {isLabour && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-[11px] text-(--text-muted)">
                    {hasBn ? "মূল বেতন (BDT)" : "Basic Salary (BDT)"}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={basicSalary}
                    onChange={(e) => setBasicSalary(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg bg-(--bg-primary) border border-(--text-primary)/15 text-(--text-primary)"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-(--text-muted)">
                    {hasBn ? "চাকরির মেয়াদ (বছর)" : "Service Years"}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={serviceYears}
                    onChange={(e) => setServiceYears(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg bg-(--bg-primary) border border-(--text-primary)/15 text-(--text-primary)"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="p-2 rounded-lg bg-(--bg-primary) border border-(--text-primary)/10">
                  <div className="text-[10.5px] text-(--text-muted)">
                    {hasBn ? "নোটিশ পে (১২০ দিন / ধারা ২৬)" : "Notice Pay (120 days / s.26)"}
                  </div>
                  <div className="font-semibold text-(--text-primary) mt-0.5">
                    BDT {labourCalc.noticePay120.toLocaleString()}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-(--bg-primary) border border-(--text-primary)/10">
                  <div className="text-[10.5px] text-(--text-muted)">
                    {hasBn
                      ? `গ্র্যাচুইটি (${labourCalc.gratuityDaysPerYear} দিন/বছর / ধারা ২৭)`
                      : `Gratuity (${labourCalc.gratuityDaysPerYear}d/yr / s.27)`}
                  </div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    BDT {labourCalc.gratuity.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {isStamp && !isCheque && !isLabour && (
            <div className="space-y-2">
              <label className="flex flex-wrap items-center gap-2">
                <span className="text-(--text-muted)">
                  {hasBn ? "দাবি বা চুক্তির মূল্যমান (BDT):" : "Claim / Contract Value (BDT):"}
                </span>
                <input
                  type="number"
                  min={0}
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-(--bg-primary) border border-(--text-primary)/15 text-(--text-primary)"
                />
              </label>
              <div className="p-2 rounded-lg bg-(--bg-primary) border border-(--text-primary)/10">
                <div className="text-[10.5px] text-(--text-muted)">
                  {hasBn
                    ? "আনুমানিক অ্যাড-ভ্যালোরেম কোর্ট ফি (~২%, সর্বোচ্চ ৫০,০০০ টাকা)"
                    : "Estimated Ad-Valorem Court Fee (~2%, capped at BDT 50,000)"}
                </div>
                <div className="font-semibold text-(--text-primary) mt-0.5">
                  ~ BDT {stampCalc.estCourtFee.toLocaleString()}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
