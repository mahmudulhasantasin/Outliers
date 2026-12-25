/**
 * Pure security & legal-draft parsing helpers shared across UI components and Node unit tests.
 */

export function escapeHtml(text: unknown): string {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Allow only http(s), mailto, relative path, or fragment links inside rendered Markdown. */
export function isSafeMarkdownHref(rawHref?: string | null): boolean {
  const trimmed = (rawHref || "").trim();
  return /^(https?:\/\/|mailto:|\/|#)/i.test(trimmed);
}

const DRAFT_HEADER_RE =
  /(\[Your Name\]|\[নাম\]|Officer-in-Charge|অফিসার ইনচার্জ|ভারপ্রাপ্ত কর্মকর্তা|Subject:\s*(General Diary|First Information|Legal Notice)|বিষয়:\s*(সাধারণ ডায়েরি|এজাহার|আইনি নোটিশ))/i;

export function extractDraftPlaceholders(text: string): string[] {
  const matches = (text || "").match(/\[([^\]\n]{2,60})\]/g) || [];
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

export function isLegalDraftText(text: string): boolean {
  return DRAFT_HEADER_RE.test(text || "") && extractDraftPlaceholders(text).length >= 2;
}
