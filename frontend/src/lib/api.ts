/**
 * Central API client for ContractMind.
 * Uses the NEXT_PUBLIC_API_URL env var (falls back to live backend for production).
 * Automatically attaches Bearer token on every request.
 * On 401 responses (except login/register), clears auth and redirects to home.
 */
import { getToken, clearAuth } from "@/lib/auth";

const LIVE_BACKEND_URL = "https://legal-copilot-backend-088i.onrender.com";

// [UPDATED] FIX: Always fall back to the live backend URL if env var is missing.
// This prevents the frontend from accidentally hitting its own Vercel domain.
export const BASE_URL = process.env.NEXT_PUBLIC_API_URL || LIVE_BACKEND_URL;

type RequestMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface ApiOptions {
  method?: RequestMethod;
  body?: Record<string, unknown> | FormData;
  headers?: Record<string, string>;
  /** Skip JSON serialisation (for FormData uploads) */
  isFormData?: boolean;
  /** Optional external AbortSignal for user cancellation */
  signal?: AbortSignal;
  /** Custom timeout in milliseconds (default: 180s for contract audits/uploads, 90s for standard requests) */
  timeoutMs?: number;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public detail: string
  ) {
    super(detail);
    this.name = "ApiError";
  }
}

async function executeRequest(
  path: string,
  options: ApiOptions = {}
): Promise<Response> {
  const { method = "GET", body, headers = {}, isFormData = false, signal } = options;

  const token = getToken();
  const reqHeaders: Record<string, string> = { ...headers };

  if (token) {
    reqHeaders["Authorization"] = `Bearer ${token}`;
  }

  if (!isFormData) {
    reqHeaders["Content-Type"] = "application/json";
    reqHeaders["Accept"] = "application/json";
  }

  const fullUrl = `${BASE_URL}${path}`;
  
  // [UPDATED] SECURITY: Never log the request body (contains passwords, PII, and contract text)
  // Only log the URL in development mode.
  if (process.env.NODE_ENV === "development") {
    console.log(`[API Call] ${method} ${fullUrl}`);
  }

  let res: Response;
  const controller = new AbortController();
  let abortedByCaller = Boolean(signal?.aborted);
  const handleExternalAbort = () => {
    abortedByCaller = true;
    controller.abort();
  };
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener("abort", handleExternalAbort, { once: true });
    }
  }

  // Contract audits, document ingestion, and playbook parsing require extra headroom (up to 180s / 3 min)
  // to tolerate upstream LLM retries and fallback switches (e.g. Gemini 503 -> Z.ai / Groq).
  const isHeavyOperation =
    path.includes("/contracts/upload") ||
    path.includes("/contracts/") ||
    path.includes("/playbook") ||
    isFormData;
  const effectiveTimeout = options.timeoutMs ?? (isHeavyOperation ? 180000 : 90000);
  const timeoutId = setTimeout(() => controller.abort(), effectiveTimeout);

  try {
    res = await fetch(fullUrl, {
      method,
      headers: reqHeaders,
      signal: controller.signal,
      body:
        body !== undefined
          ? isFormData
            ? (body as FormData)
            : JSON.stringify(body)
          : undefined,
    });
  } catch (netErr: unknown) {
    const err = netErr as { name?: string };
    if (err?.name === "AbortError") {
      if (abortedByCaller || signal?.aborted) {
        throw new ApiError(499, "Request stopped by user.");
      }
      const timeoutSec = Math.round(effectiveTimeout / 1000);
      if (process.env.NODE_ENV === "development") {
        console.error(`[API Timeout] ${method} ${fullUrl} exceeded ${timeoutSec}s`);
      }
      throw new ApiError(408, `Request timed out after ${timeoutSec}s. AI model might be busy.`);
    }
    if (process.env.NODE_ENV === "development") {
      console.error(`[API Network Error] ${method} ${fullUrl}:`, netErr);
    }
    throw new ApiError(0, "Network connection error. Please verify backend connectivity.");
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", handleExternalAbort);
    }
  }

  // [UPDATED] FIX: Only clear auth if 401 occurs on a protected route (NOT login/register/demo-login).
  if (
    res.status === 401 &&
    !path.includes("/api/auth/login") &&
    !path.includes("/api/auth/register") &&
    !path.includes("/api/auth/demo-login")
  ) {
    const hasToken = typeof window !== "undefined" && Boolean(getToken());
    const isLocalDemo = typeof window !== "undefined" && Boolean(localStorage.getItem("app_auth_v2")) && !hasToken;
    if (!isLocalDemo) {
      clearAuth();
      throw new ApiError(401, "Session expired or unauthorized. Please log in.");
    }
    throw new ApiError(401, "Demo mode: Backend authentication pending.");
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    const contentType = res.headers.get("content-type") || "";
    try {
      const text = await res.text();
      if (text && (contentType.includes("application/json") || text.trim().startsWith("{") || text.trim().startsWith("["))) {
        const json = JSON.parse(text);
        const rawDetail = json?.detail ?? json?.message;
        if (typeof rawDetail === "string") {
          detail = rawDetail;
        } else if (Array.isArray(rawDetail)) {
          // Format Pydantic 422 errors: [{ loc: ['body', 'field'], msg: '...' }]
          detail = rawDetail
            .map((d: { loc?: (string | number)[]; msg?: string }) => {
              const field = Array.isArray(d.loc) ? d.loc[d.loc.length - 1] : "";
              return field ? `${field}: ${d.msg}` : d.msg || JSON.stringify(d);
            })
            .join("; ");
        } else if (rawDetail && typeof rawDetail === "object") {
          detail = JSON.stringify(rawDetail);
        }
      } else if (text && !contentType.includes("text/html") && text.trim().length < 240) {
        detail = `${detail}: ${text.trim()}`;
      }
    } catch {
      /* noop */
    }
    if (process.env.NODE_ENV === "development") {
      if (res.status >= 500) {
        console.error(`[API Error] ${res.status} ${fullUrl}:`, detail);
      } else {
        console.warn(`[API Notice ${res.status}] ${fullUrl}:`, detail);
      }
    }
    throw new ApiError(res.status, detail);
  }

  return res;
}

async function request<T>(
  path: string,
  options: ApiOptions = {}
): Promise<T> {
  const res = await executeRequest(path, options);

  // 204 No Content
  if (res.status === 204) {
    if (process.env.NODE_ENV === "development") {
      console.log(`[API Success] 204 No Content ${BASE_URL}${path}`);
    }
    return undefined as T;
  }

  const rawText = await res.text();
  if (!rawText || !rawText.trim()) {
    throw new ApiError(res.status || 502, "Empty response received from server.");
  }

  let data: unknown;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new ApiError(
      res.status || 502,
      "Unexpected server response format while parsing JSON payload."
    );
  }

  // [UPDATED] SECURITY: Never log response data in production (contains PII & legal text)
  if (process.env.NODE_ENV === "development") {
    console.log(`[API Success] ${res.status} ${BASE_URL}${path}`);
  }

  return data as T;
}

function parseErrorDetail(status: number, text: string, contentType: string): string {
  let detail = `HTTP ${status}`;
  try {
    if (
      text &&
      (contentType.includes("application/json") ||
        text.trim().startsWith("{") ||
        text.trim().startsWith("["))
    ) {
      const json = JSON.parse(text);
      const rawDetail = json?.detail ?? json?.message;
      if (typeof rawDetail === "string") {
        detail = rawDetail;
      } else if (Array.isArray(rawDetail)) {
        detail = rawDetail
          .map((d: { loc?: (string | number)[]; msg?: string }) => {
            const field = Array.isArray(d.loc) ? d.loc[d.loc.length - 1] : "";
            return field ? `${field}: ${d.msg}` : d.msg || JSON.stringify(d);
          })
          .join("; ");
      } else if (rawDetail && typeof rawDetail === "object") {
        detail = JSON.stringify(rawDetail);
      }
    } else if (text && !contentType.includes("text/html") && text.trim().length < 240) {
      detail = `${detail}: ${text.trim()}`;
    }
  } catch {
    /* noop */
  }
  return detail;
}

function uploadWithProgress<T>(
  path: string,
  formData: FormData,
  signal?: AbortSignal,
  timeoutMs: number = 180000,
  onUploadProgress?: (pct: number) => void
): Promise<T> {
  if (typeof XMLHttpRequest === "undefined") {
    return request<T>(path, {
      method: "POST",
      body: formData,
      isFormData: true,
      signal,
      timeoutMs,
    });
  }

  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const fullUrl = `${BASE_URL}${path}`;
    const token = getToken();

    if (signal?.aborted) {
      const abortErr = new Error("Request stopped by user.");
      abortErr.name = "AbortError";
      reject(abortErr);
      return;
    }

    const handleAbort = () => {
      xhr.abort();
    };
    signal?.addEventListener("abort", handleAbort, { once: true });

    const cleanup = () => {
      signal?.removeEventListener("abort", handleAbort);
    };

    xhr.open("POST", fullUrl, true);
    xhr.timeout = timeoutMs;
    if (token) {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }

    if (onUploadProgress) {
      xhr.upload.onprogress = (ev: ProgressEvent) => {
        if (ev.lengthComputable && ev.total > 0) {
          onUploadProgress(Math.min(100, Math.round((ev.loaded / ev.total) * 100)));
        }
      };
    }

    xhr.onload = () => {
      cleanup();
      if (xhr.status === 401) {
        const hasToken = typeof window !== "undefined" && Boolean(getToken());
        const isLocalDemo =
          typeof window !== "undefined" && Boolean(localStorage.getItem("app_auth_v2")) && !hasToken;
        if (!isLocalDemo) {
          clearAuth();
          reject(new ApiError(401, "Session expired or unauthorized. Please log in."));
          return;
        }
        reject(new ApiError(401, "Demo mode: Backend authentication pending."));
        return;
      }

      const contentType = xhr.getResponseHeader("content-type") || "";
      const text = xhr.responseText || "";

      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new ApiError(xhr.status, parseErrorDetail(xhr.status, text, contentType)));
        return;
      }

      if (!text.trim()) {
        reject(new ApiError(xhr.status || 502, "Empty response received from server."));
        return;
      }

      try {
        resolve(JSON.parse(text) as T);
      } catch {
        reject(
          new ApiError(
            xhr.status || 502,
            "Unexpected server response format while parsing JSON payload."
          )
        );
      }
    };

    xhr.onerror = () => {
      cleanup();
      reject(new ApiError(0, "Network connection error. Please verify backend connectivity."));
    };

    xhr.ontimeout = () => {
      cleanup();
      const timeoutSec = Math.round(timeoutMs / 1000);
      reject(new ApiError(408, `Request timed out after ${timeoutSec}s. AI model might be busy.`));
    };

    xhr.onabort = () => {
      cleanup();
      const abortErr = new Error("Request stopped by user.");
      abortErr.name = "AbortError";
      reject(abortErr);
    };

    xhr.send(formData);
  });
}

// ─── Convenience wrappers ───────────────────────────────────────────────────

export const api = {
  get: <T>(path: string, extraHeaders?: Record<string, string>, signal?: AbortSignal) =>
    request<T>(path, { method: "GET", headers: extraHeaders, signal }),

  post: <T>(
    path: string,
    body?: Record<string, unknown>,
    extraHeaders?: Record<string, string>,
    signal?: AbortSignal
  ) => request<T>(path, { method: "POST", body, headers: extraHeaders, signal }),

  patch: <T>(
    path: string,
    body?: Record<string, unknown>,
    extraHeaders?: Record<string, string>,
    signal?: AbortSignal
  ) => request<T>(path, { method: "PATCH", body, headers: extraHeaders, signal }),

  put: <T>(
    path: string,
    body?: Record<string, unknown>,
    extraHeaders?: Record<string, string>,
    signal?: AbortSignal
  ) => request<T>(path, { method: "PUT", body, headers: extraHeaders, signal }),

  delete: <T>(path: string, extraHeaders?: Record<string, string>, signal?: AbortSignal) =>
    request<T>(path, { method: "DELETE", headers: extraHeaders, signal }),

  upload: <T>(
    path: string,
    formData: FormData,
    signal?: AbortSignal,
    timeoutMs?: number,
    onUploadProgress?: (pct: number) => void
  ) =>
    onUploadProgress
      ? uploadWithProgress<T>(path, formData, signal, timeoutMs ?? 180000, onUploadProgress)
      : request<T>(path, {
          method: "POST",
          body: formData,
          isFormData: true,
          signal,
          timeoutMs: timeoutMs ?? 180000,
        }),

  postBlob: async (
    path: string,
    body?: Record<string, unknown>,
    signal?: AbortSignal,
    timeoutMs?: number
  ): Promise<Blob> => {
    const res = await executeRequest(path, {
      method: "POST",
      body,
      headers: { Accept: "audio/mpeg, audio/wav, audio/*, application/octet-stream" },
      signal,
      timeoutMs: timeoutMs ?? 45000,
    });
    return res.blob();
  },

  downloadBlob: async (path: string): Promise<Blob> => {
    const res = await executeRequest(path, { method: "GET" });
    return res.blob();
  },
};

export default api;

