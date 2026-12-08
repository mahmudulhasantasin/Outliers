import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const preferredRegion = "iad1";
export const maxDuration = 60;

const UPSTREAM_ORIGIN = "https://generativelanguage.googleapis.com";
const FORWARDED_HEADERS = ["content-type", "x-goog-api-key", "x-goog-api-client", "accept"] as const;

function isSecretValid(provided: string | null, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const expectedSecret = (process.env.GEMINI_PROXY_SECRET || "").trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "GEMINI_PROXY_SECRET is not configured on proxy." },
      { status: 503 }
    );
  }

  const providedSecret = request.headers.get("x-proxy-secret");
  if (!isSecretValid(providedSecret, expectedSecret)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { path } = await context.params;
  const segments = (path || []).filter(Boolean);
  if (segments.some((seg) => seg === "." || seg === ".." || seg.includes("\\"))) {
    return NextResponse.json({ error: "Invalid upstream path" }, { status: 400 });
  }

  const targetUrl = `${UPSTREAM_ORIGIN}/${segments.join("/")}${request.nextUrl.search}`;
  const outHeaders = new Headers();
  for (const name of FORWARDED_HEADERS) {
    const val = request.headers.get(name);
    if (val) outHeaders.set(name, val);
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const bodyBuffer = hasBody ? await request.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers: outHeaders,
      body: bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
      cache: "no-store",
    });

    const respHeaders = new Headers();
    const contentType = upstream.headers.get("content-type");
    if (contentType) respHeaders.set("content-type", contentType);
    respHeaders.set("cache-control", "no-store");

    const respBuf = await upstream.arrayBuffer();
    return new NextResponse(respBuf, {
      status: upstream.status,
      headers: respHeaders,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Upstream proxy error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return handleProxy(req, ctx);
}
export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return handleProxy(req, ctx);
}
export async function PUT(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return handleProxy(req, ctx);
}
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return handleProxy(req, ctx);
}
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return handleProxy(req, ctx);
}
