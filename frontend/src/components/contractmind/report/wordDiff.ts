export interface DiffSegment {
  type: "equal" | "remove" | "add";
  text: string;
}

/**
 * Pure TypeScript word-level LCS diff between original clause text and proposed amendment.
 * Preserves whitespace cleanly for inline Track-Changes rendering.
 */
export function computeWordDiff(originalText: string, proposedText: string): DiffSegment[] {
  const orig = (originalText || "").trim();
  const prop = (proposedText || "").trim();
  if (!orig) return prop ? [{ type: "add", text: prop }] : [];
  if (!prop) return orig ? [{ type: "remove", text: orig }] : [];

  const a = orig.match(/\S+\s*/g) || [orig];
  const b = prop.match(/\S+\s*/g) || [prop];

  // Guard against extreme token lengths in O(N*M) DP
  if (a.length * b.length > 60000) {
    return [
      { type: "remove", text: orig },
      { type: "add", text: prop },
    ];
  }

  const m = a.length;
  const n = b.length;
  const dp: Uint16Array[] = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i].trim() === b[j].trim()) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const raw: DiffSegment[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i].trim() === b[j].trim()) {
      raw.push({ type: "equal", text: b[j] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      raw.push({ type: "remove", text: a[i] });
      i++;
    } else {
      raw.push({ type: "add", text: b[j] });
      j++;
    }
  }
  while (i < m) {
    raw.push({ type: "remove", text: a[i++] });
  }
  while (j < n) {
    raw.push({ type: "add", text: b[j++] });
  }

  // Coalesce adjacent segments of identical type
  const merged: DiffSegment[] = [];
  for (const seg of raw) {
    const last = merged[merged.length - 1];
    if (last && last.type === seg.type) {
      last.text += seg.text;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}

export function normalizeFindingSeverity(raw: unknown, isCompliant?: boolean): "CRITICAL" | "HIGH" | "MODERATE" | "LOW" | "NOT_ANALYZED" | "COMPLIANT" {
  const s = String(raw || "").toUpperCase().replace(/\s+/g, "_");
  if (s === "NOT_ANALYZED") return "NOT_ANALYZED";
  if (isCompliant || s === "COMPLIANT") return "COMPLIANT";
  if (s === "CRITICAL") return "CRITICAL";
  if (["HIGH", "HIGH_RISK", "VOID", "NON_COMPLIANT"].includes(s)) return "HIGH";
  if (["MODERATE", "MEDIUM", "REVIEW_NEEDED", "AMBIGUOUS"].includes(s)) return "MODERATE";
  return "LOW";
}
