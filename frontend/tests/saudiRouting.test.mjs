// Unit tests for Saudi Arabia Phase 1 vs Bangladesh jurisdiction detection & popup routing.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isSaudiPackText,
  isSaudiCitation,
  resolveStatuteJurisdiction,
} from "../src/lib/jurisdiction.ts";

test("isSaudiPackText detects Bengali and English Saudi banners", () => {
  assert.equal(
    isSaudiPackText("> **[সৌদি আরবের আইন প্যাক — Phase 1 | অনানুষ্ঠানিক বাংলা অনুবাদ; চূড়ান্ত পাঠ আরবি]**\nওভারটাইম ৫০%"),
    true
  );
  assert.equal(
    isSaudiPackText("> **[Saudi Arabia Law Pack — Phase 1 | Unofficial translation]**\nOvertime 50%"),
    true
  );
});

test("isSaudiPackText returns false for normal Bangladesh answers", () => {
  assert.equal(
    isSaudiPackText("বাংলাদেশ শ্রম (সংশোধন) আইন, ২০২৬ অনুযায়ী প্রসূতিকালীন ছুটি ১২০ দিন।"),
    false
  );
  assert.equal(
    isSaudiPackText("Under Section 138 of The Negotiable Instruments Act, 1881..."),
    false
  );
  assert.equal(isSaudiPackText(""), false);
});

test("resolveStatuteJurisdiction routes Saudi acts and Arabic names to 'sa'", () => {
  assert.equal(resolveStatuteJurisdiction("সৌদি শ্রম আইন", "ওভারটাইম মজুরি"), "sa");
  assert.equal(resolveStatuteJurisdiction("ইকামা (বসবাস) আইন", "ইকামার মেয়াদ"), "sa");
  assert.equal(resolveStatuteJurisdiction("বেনামি ব্যবসা (তাসাত্তুর) দমন আইন", ""), "sa");
  assert.equal(resolveStatuteJurisdiction("نظام العمل", "Article 107"), "sa");
});

test("resolveStatuteJurisdiction honors fromSaudiMessage for all 10 Saudi laws", () => {
  // Laws whose names don't include 'সৌদি'/'ইকামা'/'তাসাত্তুর'
  assert.equal(resolveStatuteJurisdiction("ফৌজদারি কার্যবিধি আইন", "Article 55", true), "sa");
  assert.equal(resolveStatuteJurisdiction("সাইবার অপরাধ দমন আইন", "Article 6", true), "sa");
  assert.equal(resolveStatuteJurisdiction("ঘুষবিরোধী আইন", "Article 1", true), "sa");
  assert.equal(resolveStatuteJurisdiction("মানবপাচার অপরাধ দমন আইন", "Article 2", true), "sa");
  // Same generic name without Saudi message stays 'bd'
  assert.equal(resolveStatuteJurisdiction("ফৌজদারি কার্যবিধি", "Section 498", false), "bd");
});

test("isSaudiCitation keeps standard Bangladesh statutes on 'bd'", () => {
  assert.equal(isSaudiCitation("The Contract Act, 1872", "Section 27", false), false);
  assert.equal(isSaudiCitation("বাংলাদেশ শ্রম (সংশোধন) আইন, ২০২৬", "ধারা ২৭", false), false);
  assert.equal(isSaudiCitation("The Negotiable Instruments Act, 1881", "138", false), false);
});
