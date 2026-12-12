// Smoke tests for the client-side sovereign PII masker.
// Runs on Node's built-in test runner (no extra deps):
//   npm test   ->   node --experimental-strip-types --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { maskPii } from "../src/lib/piiMasker.ts";

test("BD phone contiguous and dashed are redacted", () => {
  const r = maskPii("Call 01712345678 or +880 1712-345678", true);
  assert.ok(!r.redactedText.includes("01712345678"));
  assert.ok(!r.redactedText.includes("1712-345678"));
  assert.equal(r.stats.phonesCount, 2);
});

test("Bengali-digit phone and NID are redacted", () => {
  const r = maskPii("ফোন ০১৭১২৩৪৫৬৭৮, NID ১৯৯৮১২৩৪৫৬৭৮৯", true);
  assert.ok(!r.redactedText.includes("০১৭১২৩৪৫৬৭৮"));
  assert.ok(!r.redactedText.includes("১৯৯৮১২৩৪৫৬৭৮৯"));
  assert.equal(r.stats.phonesCount, 1);
  assert.equal(r.stats.nidsCount, 1);
});

test("NID lengths classify as NID (not phone)", () => {
  const r = maskPii("NID 1998123456789 and 1234567890", true);
  assert.equal(r.stats.nidsCount, 2);
  assert.equal(r.stats.phonesCount, 0);
});

test("financial card grouped form is redacted", () => {
  const r = maskPii("Card 4111 1111 1111 1111", true);
  assert.ok(!r.redactedText.includes("4111"));
  assert.equal(r.stats.totalRedactions, 1);
});

test("legal numbers and amounts are preserved", () => {
  const text =
    "Contract Act 1872 section 27, Labour Act 2006, amount 5000000 BDT, case 1234567";
  const r = maskPii(text, true);
  assert.equal(r.redactedText, text);
  assert.equal(r.stats.totalRedactions, 0);
});

test("disabled masker returns input untouched", () => {
  const r = maskPii("Call 01712345678", false);
  assert.equal(r.redactedText, "Call 01712345678");
  assert.equal(r.stats.totalRedactions, 0);
});
