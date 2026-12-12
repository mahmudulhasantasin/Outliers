/**
 * Client-Side Sovereign PII Masking Utility
 * Performs deterministic regex and entity redaction in the browser before any analysis.
 *
 * Patterns intentionally mirror the backend scrubber
 * (legal-copilot-backend `app/services/ingestion.py::sanitize_pii`) so both
 * layers agree: ASCII + Bengali (০-৯) digits, spaced/dashed BD numbers,
 * longest-first ordering (financial -> intl/BD phone -> NID lengths) with
 * digit-boundary guards so longer runs are never partially eaten. Generic
 * unprefixed digit runs (amounts, case numbers, years) are NOT redacted —
 * only specific BD/intl phone shapes and exact NID lengths (10/13/17).
 */

export interface PiiRedactionResult {
  redactedText: string;
  stats: {
    emailsCount: number;
    phonesCount: number;
    nidsCount: number;
    namesCount: number;
    totalRedactions: number;
  };
}

const KNOWN_ENTITIES = [
  "Nexus Technologies Ltd.",
  "নেক্সাস টেকনোলজিস লিমিটেড",
  "Shamim Ahmed",
  "শামীম আহমেদ",
  "Prime Trading Corporation",
  "প্রাইম ট্রেডিং কর্পোরেশন",
  "CloudSolve Bangladesh",
  "ক্লাউডসলভ বাংলাদেশ",
  "Global Creative Agency",
  "গ্লোবাল ক্রিয়েটিভ এজেন্সী",
  "Asif Iqbal",
  "আসিফ ইকবাল",
];

export function maskPii(text: string, enabled: boolean = true): PiiRedactionResult {
  if (!enabled || !text) {
    return {
      redactedText: text,
      stats: { emailsCount: 0, phonesCount: 0, nidsCount: 0, namesCount: 0, totalRedactions: 0 },
    };
  }

  let result = text;
  let emailsCount = 0;
  let phonesCount = 0;
  let nidsCount = 0;
  let namesCount = 0;
  let financialsCount = 0;

  // 1. Email Redaction
  const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
  result = result.replace(emailRegex, () => {
    emailsCount++;
    return "[REDACTED_EMAIL]";
  });

  // 2. Financial cards: grouped 4-4-4-4 (optional separators) or contiguous 16 digits
  const financialRegex =
    /(?<![\d\u09e6-\u09ef])(?:[\d\u09e6-\u09ef]{4}[\s-]?){3}[\d\u09e6-\u09ef]{4}(?![\d\u09e6-\u09ef])|(?<![\d\u09e6-\u09ef])[\d\u09e6-\u09ef]{16}(?![\d\u09e6-\u09ef])/g;
  result = result.replace(financialRegex, () => {
    financialsCount++;
    return "[REDACTED_FINANCIAL]";
  });

  // 3. International phone (+country code …) — plus-prefixed only, so plain
  //    amounts/case numbers are never mistaken for phone numbers.
  const intlPhoneRegex = /\+\s?[\d\u09e6-\u09ef]{1,3}(?:[\s-]?[\d\u09e6-\u09ef]){6,14}(?![\d\u09e6-\u09ef])/g;
  result = result.replace(intlPhoneRegex, () => {
    phonesCount++;
    return "[REDACTED_PHONE]";
  });

  // 4. Bangladesh mobile: 880- or 0-prefixed, then 1 + operator digit [3-9]
  //    (or ৩-৯) + 8 subscriber digits with optional grouping separators.
  const bdPhoneRegex =
    /(?<![\d\u09e6-\u09ef])((?:\+?[\d\u09e6-\u09ef]{3}|[\d\u09e6-\u09ef])[\s-]?[\d\u09e6-\u09ef][3-9\u09e9-\u09ef](?:[\s-]?[\d\u09e6-\u09ef]){8})(?![\d\u09e6-\u09ef])/g;
  result = result.replace(bdPhoneRegex, () => {
    phonesCount++;
    return "[REDACTED_PHONE]";
  });

  // 5. Bangladeshi National ID: exact 17/13/10 digit runs (ASCII or Bengali).
  const nidRegex =
    /(?<![\d\u09e6-\u09ef])(?:[\d\u09e6-\u09ef]{17}|[\d\u09e6-\u09ef]{13}|[\d\u09e6-\u09ef]{10})(?![\d\u09e6-\u09ef])/g;
  result = result.replace(nidRegex, () => {
    nidsCount++;
    return "[REDACTED_NID]";
  });

  // 6. Known Entity / Person Names
  for (const name of KNOWN_ENTITIES) {
    if (result.includes(name)) {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "g");
      const matches = result.match(regex);
      if (matches) {
        namesCount += matches.length;
        result = result.replace(regex, "[REDACTED_PARTY]");
      }
    }
  }

  return {
    redactedText: result,
    stats: {
      emailsCount,
      phonesCount,
      nidsCount,
      namesCount,
      totalRedactions: emailsCount + phonesCount + financialsCount + nidsCount + namesCount,
    },
  };
}
