export interface StructuredAuditError {
  code: string;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  nextStepsEn: string[];
  nextStepsBn: string[];
  canRetry: boolean;
  technicalDetails?: string;
  httpStatus?: number;
  stage?: string;
}

function sanitizeDiagnostic(raw: string): string {
  return raw
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED]")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 420);
}

export function classifyAuditError(
  error: unknown,
  context?: { stage?: string; fileName?: string }
): StructuredAuditError {
  const errObj = error as { status?: number; detail?: string; message?: string; name?: string } | null;
  const status = typeof errObj?.status === "number" ? errObj.status : undefined;
  const rawMessage =
    typeof error === "string"
      ? error
      : errObj?.detail || errObj?.message || "Unknown audit processing error.";
  const safeDiag = sanitizeDiagnostic(rawMessage);
  const lower = rawMessage.toLowerCase();

  // 1. Unsupported format / oversized client validation
  if (
    lower.includes("unsupported file") ||
    lower.includes("file format") ||
    lower.includes("exceeds the 20") ||
    lower.includes("20mb") ||
    lower.includes("empty file") ||
    status === 413 ||
    status === 415
  ) {
    return {
      code: "FILE_VALIDATION_ERROR",
      titleEn: "Document cannot be accepted for intake",
      titleBn: "ডকুমেন্টটি গ্রহণের উপযুক্ত নয়",
      summaryEn:
        lower.includes("20") || status === 413
          ? "The selected file exceeds the 20 MB maximum upload limit."
          : "The selected file format is unsupported or the document appears empty.",
      summaryBn:
        lower.includes("20") || status === 413
          ? "নির্বাচিত ফাইলটি সর্বোচ্চ ২০ মেগাবাইট সীমা অতিক্রম করেছে।"
          : "নির্বাচিত ফাইল ফরম্যাট সমর্থিত নয় অথবা ফাইলটি খালি।",
      nextStepsEn: [
        "Upload a .pdf, .docx, .doc, .txt, .png, or .jpg agreement under 20 MB.",
        "If exporting from Word or Google Docs, save cleanly as standard PDF or DOCX.",
      ],
      nextStepsBn: [
        "২০ মেগাবাইটের কম আকারের .pdf, .docx, .doc, .txt, .png বা .jpg ফাইল দিন।",
        "Word বা Google Docs থেকে এক্সপোর্ট করলে স্ট্যান্ডার্ড PDF বা DOCX হিসেবে সেভ করুন।",
      ],
      canRetry: false,
      technicalDetails: safeDiag,
      httpStatus: status,
      stage: context?.stage,
    };
  }

  // 2. Malformed / unreadable JSON or parser / HTML proxy payload
  if (
    lower.includes("expecting value") ||
    lower.includes("jsondecodeerror") ||
    lower.includes("unexpected token") ||
    lower.includes("unexpected server response") ||
    lower.includes("empty response") ||
    lower.includes("invalid json")
  ) {
    return {
      code: "RESPONSE_PARSE_ERROR",
      titleEn: "Document parsing returned an incomplete response",
      titleBn: "ডকুমেন্ট বিশ্লেষণ থেকে অসম্পূর্ণ সাড়া পাওয়া গেছে",
      summaryEn:
        "The analysis service returned a non-JSON or partially formatted payload while processing this agreement.",
      summaryBn:
        "চুক্তিপত্রটি প্রসেস করার সময় অডিট সার্ভার থেকে অসম্পূর্ণ বা অপ্রত্যাশিত ডেটা পাওয়া গেছে।",
      nextStepsEn: [
        "Retry the audit — transient upstream interruptions usually resolve on a second run.",
        "Verify the document is not password-protected, encrypted, or corrupted before uploading.",
        "If uploading an image-heavy scan, export a clean PDF or DOCX copy and try again.",
      ],
      nextStepsBn: [
        "পুনরায় অডিট চেষ্টা করুন — সাময়িক সার্ভার ত্রুটি দ্বিতীয় চেষ্টায় ঠিক হয়ে যায়।",
        "ফাইলটি পাসওয়ার্ড-সুরক্ষিত বা ক্ষতিগ্রস্ত নয় তা নিশ্চিত করুন।",
        "স্ক্যান করা ছবি হলে পরিষ্কার PDF বা DOCX হিসেবে আপলোড করে দেখুন।",
      ],
      canRetry: true,
      technicalDetails: safeDiag,
      httpStatus: status,
      stage: context?.stage,
    };
  }

  // 3. Unreadable / unextractable text inside document
  if (
    lower.includes("could not read text") ||
    lower.includes("no extractable text") ||
    lower.includes("ocr") ||
    lower.includes("encrypted pdf") ||
    lower.includes("password")
  ) {
    return {
      code: "TEXT_EXTRACTION_ERROR",
      titleEn: "Unable to extract readable contract text",
      titleBn: "চুক্তিপত্র থেকে পাঠযোগ্য টেক্সট উদ্ধার করা যায়নি",
      summaryEn:
        "The ingestion pipeline could not read selectable text or clear OCR characters from the uploaded document.",
      summaryBn:
        "আপলোড করা নথি থেকে পরিষ্কার টেক্সট বা OCR অক্ষর শনাক্ত করা সম্ভব হয়নি।",
      nextStepsEn: [
        "Ensure PDF files are unlocked and not password-protected.",
        "Upload a higher-contrast scan or the editable .docx version of the contract.",
      ],
      nextStepsBn: [
        "PDF ফাইলটি পাসওয়ার্ড-মুক্ত ও আনলক করা আছে কিনা দেখুন।",
        "উচ্চ-মানের স্ক্যান বা মূল .docx ফাইল আপলোড করুন।",
      ],
      canRetry: true,
      technicalDetails: safeDiag,
      httpStatus: status,
      stage: context?.stage,
    };
  }

  // 4. Authentication required / expired
  if (status === 401 || lower.includes("unauthorized") || lower.includes("session expired")) {
    return {
      code: "AUTH_REQUIRED",
      titleEn: "Authentication session expired",
      titleBn: "লগইন সেশনের মেয়াদ শেষ হয়েছে",
      summaryEn: "Your session is no longer active or requires re-authentication before running an audit.",
      summaryBn: "চুক্তি অডিট শুরু করার পূর্বে আপনার অ্যাকাউন্টে পুনরায় সাইন ইন করা প্রয়োজন।",
      nextStepsEn: [
        "Sign in again to resume auditing private agreements.",
        "You can inspect any interactive sample audit below with zero credits.",
      ],
      nextStepsBn: [
        "ব্যক্তিগত চুক্তি অডিট করতে পুনরায় সাইন ইন করুন।",
        "সাইন ইন ছাড়াই নিচের ইন্টারেক্টিভ নমুনা অডিটগুলো (০ ক্রেডিট) দেখতে পারেন।",
      ],
      canRetry: false,
      technicalDetails: safeDiag,
      httpStatus: status ?? 401,
      stage: context?.stage,
    };
  }

  // 5. Credit or quota limit reached
  if (
    status === 402 ||
    status === 429 ||
    lower.includes("credit") ||
    lower.includes("quota") ||
    lower.includes("insufficient")
  ) {
    return {
      code: "CREDIT_OR_QUOTA_LIMIT",
      titleEn: "Insufficient credits or quota limit reached",
      titleBn: "পর্যাপ্ত ক্রেডিট নেই বা কোটা সীমা পূর্ণ হয়েছে",
      summaryEn:
        "This workspace currently lacks sufficient audit credits or has reached its temporary request quota.",
      summaryBn:
        "এই মুহূর্তে আপনার অ্যাকাউন্টে পর্যাপ্ত অডিট ক্রেডিট নেই অথবা সাময়িক কোটা সীমা অতিক্রম করেছে।",
      nextStepsEn: [
        "Review your available credit balance under Pricing & Packages.",
        "Explore the 0-credit interactive sample audits in the library below.",
      ],
      nextStepsBn: [
        "প্রাইসিং ও প্যাকেজ পেজ থেকে আপনার ক্রেডিট ব্যালেন্স দেখুন।",
        "নিচের লাইব্রেরি থেকে ০-ক্রেডিটের নমুনা অডিট পর্যালোচনা করুন।",
      ],
      canRetry: false,
      technicalDetails: safeDiag,
      httpStatus: status,
      stage: context?.stage,
    };
  }

  // 6. Network / Timeout / Upstream busy
  if (
    status === 0 ||
    status === 408 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    lower.includes("timed out") ||
    lower.includes("network") ||
    lower.includes("failed to fetch")
  ) {
    return {
      code: "CONNECTIVITY_TIMEOUT",
      titleEn: "Analysis connection interrupted or timed out",
      titleBn: "সার্ভার সংযোগ বিচ্ছিন্ন হয়েছে বা সময় শেষ হয়েছে",
      summaryEn:
        "The legal audit pipeline took longer than expected or lost connectivity while verifying statutory citations.",
      summaryBn:
        "সংবিধিবদ্ধ ধারা যাচাইয়ের সময় সার্ভার সংযোগ বিচ্ছিন্ন হয়েছে অথবা নির্ধারিত সময় শেষ হয়েছে।",
      nextStepsEn: [
        "Verify your internet connection and click Retry Audit.",
        "Long contracts (20+ pages) may take up to 2 minutes during peak hours.",
      ],
      nextStepsBn: [
        "ইন্টারনেট সংযোগ নিশ্চিত করে আবার চেষ্টা করুন।",
        "দীর্ঘ চুক্তিপত্র (২০+ পৃষ্ঠা) প্রক্রিয়াকরণে ১-২ মিনিট সময় লাগতে পারে।",
      ],
      canRetry: true,
      technicalDetails: safeDiag,
      httpStatus: status,
      stage: context?.stage,
    };
  }

  // 7. Generic safe fallback (never surfaces raw stack trace as headline)
  return {
    code: "AUDIT_PROCESSING_ERROR",
    titleEn: "Contract audit could not be completed",
    titleBn: "চুক্তিপত্র অডিট সম্পন্ন করা যায়নি",
    summaryEn:
      rawMessage && !/[{}\[\]]|line \d+ column \d+/i.test(rawMessage)
        ? sanitizeDiagnostic(rawMessage)
        : "An unexpected issue occurred during agreement analysis.",
    summaryBn:
      "চুক্তিপত্র বিশ্লেষণের সময় একটি অপ্রত্যাশিত সমস্যা দেখা দিয়েছে।",
    nextStepsEn: [
      "Retry the audit with the currently staged document.",
      "If the issue persists, choose another file format (.pdf or .docx) or open diagnostic details below.",
    ],
    nextStepsBn: [
      "নির্বাচিত নথি দিয়ে পুনরায় অডিট চেষ্টা করুন।",
      "সমস্যা চলতে থাকলে অন্য ফরম্যাট (.pdf বা .docx) ব্যবহার করুন অথবা ডায়াগনস্টিক বিবরণ দেখুন।",
    ],
    canRetry: true,
    technicalDetails: safeDiag,
    httpStatus: status,
    stage: context?.stage,
  };
}
