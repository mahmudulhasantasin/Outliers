// Unit tests for ContractMind Track-Changes word diff and finding severity normalizer.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computeWordDiff,
  normalizeFindingSeverity,
} from "../src/components/contractmind/report/wordDiff.ts";

test("computeWordDiff handles empty and identical inputs", () => {
  assert.deepEqual(computeWordDiff("", ""), []);
  assert.deepEqual(computeWordDiff("", "Added clause"), [{ type: "add", text: "Added clause" }]);
  assert.deepEqual(computeWordDiff("Removed clause", ""), [{ type: "remove", text: "Removed clause" }]);
  assert.deepEqual(computeWordDiff("Payment within 30 days", "Payment within 30 days"), [
    { type: "equal", text: "Payment within 30 days" },
  ]);
});

test("computeWordDiff produces coalesced add/remove/equal segments", () => {
  const diff = computeWordDiff(
    "Late fee shall be 5% per day.",
    "Late fee shall be 1% per month."
  );
  const removed = diff.filter((d) => d.type === "remove").map((d) => d.text.trim()).join(" ");
  const added = diff.filter((d) => d.type === "add").map((d) => d.text.trim()).join(" ");
  assert.ok(removed.includes("5%"));
  assert.ok(removed.includes("day."));
  assert.ok(added.includes("1%"));
  assert.ok(added.includes("month."));
  // No adjacent identical types
  for (let i = 1; i < diff.length; i++) {
    assert.notEqual(diff[i].type, diff[i - 1].type);
  }
});

test("computeWordDiff supports Bengali clauses cleanly", () => {
  const diff = computeWordDiff(
    "কর্মীকে নোটিশ ছাড়া বরখাস্ত করা যাবে।",
    "কর্মীকে ৬০ দিনের নোটিশ দিয়ে অবসান করা যাবে।"
  );
  assert.ok(diff.some((d) => d.type === "remove" && d.text.includes("ছাড়া")));
  assert.ok(diff.some((d) => d.type === "add" && d.text.includes("৬০")));
});

test("computeWordDiff guards against extreme token lengths", () => {
  const hugeA = Array(300).fill("alpha").join(" ");
  const hugeB = Array(300).fill("beta").join(" ");
  const diff = computeWordDiff(hugeA, hugeB);
  assert.equal(diff.length, 2);
  assert.equal(diff[0].type, "remove");
  assert.equal(diff[1].type, "add");
});

test("normalizeFindingSeverity maps all backend statuses accurately", () => {
  assert.equal(normalizeFindingSeverity("NOT_ANALYZED"), "NOT_ANALYZED");
  assert.equal(normalizeFindingSeverity("HIGH", true), "COMPLIANT");
  assert.equal(normalizeFindingSeverity("compliant"), "COMPLIANT");
  assert.equal(normalizeFindingSeverity("CRITICAL"), "CRITICAL");
  assert.equal(normalizeFindingSeverity("HIGH RISK"), "HIGH");
  assert.equal(normalizeFindingSeverity("VOID"), "HIGH");
  assert.equal(normalizeFindingSeverity("NON_COMPLIANT"), "HIGH");
  assert.equal(normalizeFindingSeverity("MEDIUM"), "MODERATE");
  assert.equal(normalizeFindingSeverity("REVIEW NEEDED"), "MODERATE");
  assert.equal(normalizeFindingSeverity("AMBIGUOUS"), "MODERATE");
  assert.equal(normalizeFindingSeverity("UNKNOWN_VALUE"), "LOW");
});
