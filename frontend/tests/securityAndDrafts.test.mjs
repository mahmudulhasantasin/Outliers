// Unit tests for XSS/HTML guards and legal notice/GD draft placeholder extraction.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  escapeHtml,
  isSafeMarkdownHref,
  extractDraftPlaceholders,
  isLegalDraftText,
} from "../src/lib/textGuards.ts";

test("escapeHtml neutralizes HTML and quote characters", () => {
  assert.equal(escapeHtml(null), "");
  assert.equal(escapeHtml(undefined), "");
  assert.equal(
    escapeHtml(`<script>alert("xss" & '1')</script>`),
    "&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;1&#39;)&lt;/script&gt;"
  );
});

test("isSafeMarkdownHref allows only safe link schemes", () => {
  assert.equal(isSafeMarkdownHref("https://riyadh.mofa.gov.bd"), true);
  assert.equal(isSafeMarkdownHref("http://bdlaws.minlaw.gov.bd"), true);
  assert.equal(isSafeMarkdownHref("mailto:mission.riyadh@mofa.gov.bd"), true);
  assert.equal(isSafeMarkdownHref("/docs"), true);
  assert.equal(isSafeMarkdownHref("#features"), true);

  assert.equal(isSafeMarkdownHref("javascript:alert(1)"), false);
  assert.equal(isSafeMarkdownHref("data:text/html,<script>alert(1)</script>"), false);
  assert.equal(isSafeMarkdownHref("vbscript:msgbox(1)"), false);
  assert.equal(isSafeMarkdownHref(""), false);
});

test("extractDraftPlaceholders deduplicates and skips URLs", () => {
  const text =
    "To: [Recipient Name]\nAddress: [Recipient Address]\nRepeat: [Recipient Name]\nRef: [https://example.com]";
  assert.deepEqual(extractDraftPlaceholders(text), ["Recipient Name", "Recipient Address"]);
});

test("isLegalDraftText recognizes English and Bengali legal drafts", () => {
  const enNotice =
    "Subject: Legal Notice\nFrom: [Your Name]\nTo: [Recipient Name]\nAmount: [Amount in BDT]";
  const bnNotice =
    "বিষয়: আইনি নোটিশ\nপ্রেরক: [নাম]\nপ্রাপক: [প্রাপকের নাম ও ঠিকানা]";
  const normalAnswer = "Under Section 138 of the NI Act, send notice within 30 days.";

  assert.equal(isLegalDraftText(enNotice), true);
  assert.equal(isLegalDraftText(bnNotice), true);
  assert.equal(isLegalDraftText(normalAnswer), false);
});
