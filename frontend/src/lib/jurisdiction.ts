/**
 * Shared jurisdiction detection helpers (Bangladesh vs Saudi Arabia Phase 1 pack).
 * Pure TypeScript so both React components and Node unit tests import the exact same logic.
 */

const SAUDI_PACK_BANNER_RE = /সৌদি\s*আরবের\s*আইন\s*প্যাক|Saudi\s+Arabia\s+Law\s+Pack/i;
const SAUDI_CITATION_RE = /সৌদি|ইকামা|তাসাত্তুর|saudi|iqama|tasattur|نظام/i;

export function isSaudiPackText(text?: string | null): boolean {
  return SAUDI_PACK_BANNER_RE.test(text || "");
}

export function isSaudiCitation(
  act?: string | null,
  title?: string | null,
  fromSaudiMessage = false
): boolean {
  if (fromSaudiMessage) return true;
  return SAUDI_CITATION_RE.test(act || "") || SAUDI_CITATION_RE.test(title || "");
}

export function resolveStatuteJurisdiction(
  act?: string | null,
  title?: string | null,
  fromSaudiMessage = false
): "bd" | "sa" {
  return isSaudiCitation(act, title, fromSaudiMessage) ? "sa" : "bd";
}
