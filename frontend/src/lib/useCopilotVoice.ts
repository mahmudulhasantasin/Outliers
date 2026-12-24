"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { synthesizeVoiceSpeech, transcribeVoiceAudio } from "@/lib/apiServices";
import type { PromptVoiceStatus } from "@/components/prompt/PromptBar";

const VOICE_MODE_STORAGE_KEY = "copilot_voice_mode";
const VOICE_LANG_STORAGE_KEY = "copilot_voice_lang";
const MAX_RECORDING_SECONDS = 90;
const MAX_FRONTEND_TTS_CHARS = 4000;
const VAD_SPEECH_RMS_THRESHOLD = 0.024;
const VAD_MIN_SPEECH_MS = 120;
const VAD_SILENCE_HOLD_MS = 1550;
const VAD_MIN_CAPTURE_MS = 900;
const MAX_CONSECUTIVE_EMPTY_LIVE_TURNS = 2;

const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

export type VoiceLanguage = "auto" | "bn" | "en";

interface SupportedAudioFormat {
  mimeType: string;
  ext: string;
}

function normalizeUploadMime(mime: string): string {
  const clean = mime.split(";")[0].trim().toLowerCase();
  if (clean === "video/mp4") return "audio/mp4";
  if (clean === "video/webm") return "audio/webm";
  return clean || "audio/webm";
}

function extFromMime(mime: string, fallbackExt: string): string {
  const clean = normalizeUploadMime(mime);
  if (clean === "audio/mp4" || clean === "audio/m4a" || clean === "audio/x-m4a" || clean === "audio/aac") {
    return "m4a";
  }
  if (clean === "audio/ogg" || clean === "application/ogg" || clean === "audio/opus") {
    return "ogg";
  }
  if (clean === "audio/webm") {
    return "webm";
  }
  if (clean === "audio/wav" || clean === "audio/x-wav" || clean === "audio/wave") {
    return "wav";
  }
  if (clean === "audio/mpeg" || clean === "audio/mp3") {
    return "mp3";
  }
  if (clean === "audio/flac") {
    return "flac";
  }
  return fallbackExt;
}

function pickSupportedAudioFormat(): SupportedAudioFormat | null {
  if (typeof MediaRecorder === "undefined") return null;
  if (typeof MediaRecorder.isTypeSupported !== "function") {
    return { mimeType: "", ext: "webm" };
  }
  const candidates: SupportedAudioFormat[] = [
    { mimeType: "audio/webm;codecs=opus", ext: "webm" },
    { mimeType: "audio/webm", ext: "webm" },
    { mimeType: "audio/ogg;codecs=opus", ext: "ogg" },
    { mimeType: "audio/mp4;codecs=mp4a.40.2", ext: "m4a" },
    { mimeType: "audio/mp4", ext: "m4a" },
    { mimeType: "video/mp4", ext: "m4a" },
  ];
  for (const item of candidates) {
    if (MediaRecorder.isTypeSupported(item.mimeType)) {
      return item;
    }
  }
  return { mimeType: "", ext: "webm" };
}

function stripMarkdownForSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/^\s*\|?[-:\s|]+\|?\s*$/gm, "")
    .replace(/\|/g, ", ")
    .replace(/(\*\*|__|\*|_|~~)/g, "")
    .replace(/([^\s.।!?:;,])\n+/g, "$1. ")
    .replace(/\n{2,}/g, ". ")
    .replace(/\s+/g, " ")
    .trim();
}

function prepareTtsInput(raw: string, maxChars: number = MAX_FRONTEND_TTS_CHARS): string {
  let cleaned = stripMarkdownForSpeech(raw);
  if (cleaned.length > maxChars) {
    let truncated = cleaned.slice(0, maxChars);
    const lastSpace = truncated.lastIndexOf(" ");
    if (lastSpace > maxChars / 2) {
      truncated = truncated.slice(0, lastSpace);
    }
    const stripped = truncated.replace(/[ ,;:-]+$/g, "");
    cleaned = /[.।!?]$/.test(stripped) ? stripped : `${stripped}.`;
  }
  return cleaned;
}

function resolveTtsLanguageHint(cleanText: string, voiceLang: VoiceLanguage): "auto" | "bn" | "en" {
  if (/[\u0980-\u09FF]/.test(cleanText)) {
    return "bn";
  }
  if (voiceLang === "en") {
    return "en";
  }
  return "auto";
}

export interface UseCopilotVoiceOptions {
  isBn: boolean;
  isBusy: boolean;
  turnLimitReached?: boolean;
  onTranscriptReady: (text: string, options: { autoSend: boolean }) => void;
  onError: (message: string) => void;
  onInfo?: (message: string) => void;
}

export function useCopilotVoice({
  isBn,
  isBusy,
  turnLimitReached = false,
  onTranscriptReady,
  onError,
  onInfo,
}: UseCopilotVoiceOptions) {
  const [voiceModeEnabled, setVoiceModeEnabled] = useState(false);
  const [liveVoiceActive, setLiveVoiceActive] = useState(false);
  const [voiceLanguage, setVoiceLanguageState] = useState<VoiceLanguage>("auto");
  const [voiceStatus, setVoiceStatus] = useState<PromptVoiceStatus>("idle");
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [ttsLoadingMsgId, setTtsLoadingMsgId] = useState<string | null>(null);

  const voiceModeRef = useRef(voiceModeEnabled);
  voiceModeRef.current = voiceModeEnabled;

  const liveVoiceActiveRef = useRef(liveVoiceActive);
  liveVoiceActiveRef.current = liveVoiceActive;

  const voiceLanguageRef = useRef<VoiceLanguage>(voiceLanguage);
  voiceLanguageRef.current = voiceLanguage;

  const voiceStatusRef = useRef<PromptVoiceStatus>(voiceStatus);
  voiceStatusRef.current = voiceStatus;

  const callbacksRef = useRef({
    isBn,
    isBusy,
    turnLimitReached,
    onTranscriptReady,
    onError,
    onInfo,
  });
  callbacksRef.current = {
    isBn,
    isBusy,
    turnLimitReached,
    onTranscriptReady,
    onError,
    onInfo,
  };

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const voiceDiscardRef = useRef(false);
  const transcribeAbortRef = useRef<AbortController | null>(null);
  const isLiveCaptureRef = useRef(false);
  const emptyLiveTurnsRef = useRef(0);
  const resumeLiveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const vadRafRef = useRef<number | null>(null);
  const vadMonitorReadyRef = useRef(false);
  const vadSpeechStartedRef = useRef(false);
  const vadSpeechMsRef = useRef(0);
  const vadLastTickAtRef = useRef(0);
  const vadLastSpeechAtRef = useRef(0);
  const vadStartedAtRef = useRef(0);

  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const ttsRequestSeqRef = useRef(0);

  const unlockAudioPlayback = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      if (!audioPlayerRef.current) {
        audioPlayerRef.current = new Audio();
      }
      const player = audioPlayerRef.current;
      // Only prime if nothing real is currently playing
      if (!player.src || player.paused) {
        player.muted = true;
        player.src = SILENT_WAV_DATA_URI;
        const p = player.play();
        if (p && typeof p.then === "function") {
          void p
            .then(() => {
              player.pause();
              player.currentTime = 0;
              player.muted = false;
            })
            .catch(() => {
              player.muted = false;
            });
        } else {
          player.muted = false;
        }
      }
    } catch {
      /* ignore browser audio unlock errors */
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(VOICE_MODE_STORAGE_KEY);
      if (saved === "1") {
        setVoiceModeEnabled(true);
      }
      const savedLang = localStorage.getItem(VOICE_LANG_STORAGE_KEY);
      if (savedLang === "auto" || savedLang === "bn" || savedLang === "en") {
        setVoiceLanguageState(savedLang);
      }
    } catch {
      /* ignore storage access errors */
    }
  }, []);

  const setVoiceLanguage = useCallback((lang: VoiceLanguage) => {
    setVoiceLanguageState(lang);
    try {
      localStorage.setItem(VOICE_LANG_STORAGE_KEY, lang);
    } catch {
      /* ignore storage access errors */
    }
  }, []);

  const cycleVoiceLanguage = useCallback(() => {
    setVoiceLanguageState((prev) => {
      const next: VoiceLanguage = prev === "auto" ? "bn" : prev === "bn" ? "en" : "auto";
      try {
        localStorage.setItem(VOICE_LANG_STORAGE_KEY, next);
      } catch {
        /* ignore storage access errors */
      }
      return next;
    });
  }, []);

  const stopVadMonitor = useCallback(() => {
    if (vadRafRef.current !== null) {
      cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        void audioCtxRef.current.close();
      } catch {
        /* ignore */
      }
      audioCtxRef.current = null;
    }
    vadMonitorReadyRef.current = false;
    setVoiceLevel(0);
  }, []);

  const cleanupMediaResources = useCallback(() => {
    stopVadMonitor();
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
  }, [stopVadMonitor]);

  const stopTtsPlayback = useCallback(() => {
    ttsRequestSeqRef.current += 1;
    ttsAbortRef.current?.abort();
    ttsAbortRef.current = null;

    if (audioPlayerRef.current) {
      audioPlayerRef.current.onended = null;
      audioPlayerRef.current.onerror = null;
      audioPlayerRef.current.pause();
      audioPlayerRef.current.muted = false;
      audioPlayerRef.current.removeAttribute("src");
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    }
    setTtsLoadingMsgId(null);
    setSpeakingMsgId(null);
  }, []);

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      try {
        recorder.stop();
      } catch {
        cleanupMediaResources();
        setVoiceStatus("idle");
        setRecordingSeconds(0);
      }
    }
  }, [cleanupMediaResources]);

  const cancelRecording = useCallback(() => {
    voiceDiscardRef.current = true;
    stopRecording();
  }, [stopRecording]);

  const startRecordingRef = useRef<(opts?: { live?: boolean }) => Promise<void>>(
    async () => {}
  );

  const scheduleNextLiveTurn = useCallback(() => {
    if (resumeLiveTimerRef.current) {
      clearTimeout(resumeLiveTimerRef.current);
      resumeLiveTimerRef.current = null;
    }
    if (!liveVoiceActiveRef.current) return;
    if (callbacksRef.current.turnLimitReached) {
      setLiveVoiceActive(false);
      return;
    }
    resumeLiveTimerRef.current = setTimeout(() => {
      resumeLiveTimerRef.current = null;
      if (
        liveVoiceActiveRef.current &&
        !callbacksRef.current.isBusy &&
        !callbacksRef.current.turnLimitReached &&
        voiceStatusRef.current === "idle"
      ) {
        void startRecordingRef.current({ live: true });
      }
    }, 350);
  }, []);

  const speakWithBrowserFallback = useCallback(
    (msgId: string, cleanText: string, reqSeq: number): boolean => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return false;
      }
      if (!cleanText) return false;

      const utterance = new SpeechSynthesisUtterance(cleanText.slice(0, 3500));
      const hasBengali = /[\u0980-\u09FF]/.test(cleanText);
      utterance.lang = hasBengali ? "bn-BD" : "en-US";

      try {
        const voices = window.speechSynthesis.getVoices();
        const prefix = hasBengali ? "bn" : "en";
        const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
        if (match) {
          utterance.voice = match;
        } else if (hasBengali && voices.length > 0) {
          return false;
        }
      } catch {
        /* ignore */
      }

      utterance.onstart = () => {
        if (ttsRequestSeqRef.current === reqSeq) {
          setSpeakingMsgId(msgId);
        }
      };
      utterance.onend = () => {
        if (ttsRequestSeqRef.current === reqSeq) {
          setSpeakingMsgId(null);
          if (liveVoiceActiveRef.current) {
            scheduleNextLiveTurn();
          }
        }
      };
      utterance.onerror = () => {
        if (ttsRequestSeqRef.current === reqSeq) {
          setSpeakingMsgId(null);
        }
      };

      setSpeakingMsgId(msgId);
      window.speechSynthesis.speak(utterance);
      return true;
    },
    [scheduleNextLiveTurn]
  );

  const toggleSpeakMessage = useCallback(
    async (msgId: string, rawText: string, options?: { isAuto?: boolean }) => {
      const { isBn: bn, onError: notifyError, onInfo: notifyInfo } = callbacksRef.current;
      const cleanSpeechText = prepareTtsInput(rawText);
      if (!cleanSpeechText) return;

      if (!options?.isAuto) {
        unlockAudioPlayback();
      }

      if (!options?.isAuto && (speakingMsgId === msgId || ttsLoadingMsgId === msgId)) {
        stopTtsPlayback();
        return;
      }

      stopTtsPlayback();
      const reqSeq = ttsRequestSeqRef.current;
      const controller = new AbortController();
      ttsAbortRef.current = controller;
      setTtsLoadingMsgId(msgId);

      try {
        const ttsLang = resolveTtsLanguageHint(cleanSpeechText, voiceLanguageRef.current);
        const audioBlob = await synthesizeVoiceSpeech({
          text: cleanSpeechText,
          language: ttsLang,
          signal: controller.signal,
        });

        if (ttsRequestSeqRef.current !== reqSeq) return;
        if (!audioBlob || audioBlob.size < 64) {
          throw new Error("Received empty audio stream.");
        }

        const objectUrl = URL.createObjectURL(audioBlob);
        const audio = audioPlayerRef.current || new Audio();
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.muted = false;
        audio.src = objectUrl;
        audioUrlRef.current = objectUrl;
        audioPlayerRef.current = audio;

        audio.onended = () => {
          if (ttsRequestSeqRef.current === reqSeq) {
            stopTtsPlayback();
            if (liveVoiceActiveRef.current) {
              scheduleNextLiveTurn();
            }
          }
        };
        audio.onerror = () => {
          if (ttsRequestSeqRef.current === reqSeq) {
            stopTtsPlayback();
            if (liveVoiceActiveRef.current) {
              scheduleNextLiveTurn();
            }
          }
        };

        setTtsLoadingMsgId(null);
        setSpeakingMsgId(msgId);

        try {
          await audio.play();
        } catch (playErr) {
          if (ttsRequestSeqRef.current !== reqSeq) return;
          stopTtsPlayback();
          const errName = playErr instanceof Error ? playErr.name : "";
          if (errName === "NotAllowedError") {
            notifyInfo?.(
              bn
                ? "অডিও শুনতে স্পিকার আইকনে ট্যাপ করুন।"
                : "Tap the speaker icon to hear the response."
            );
          } else {
            notifyError(bn ? "অডিও প্লে করা যায়নি।" : "Could not play voice audio.");
          }
        }
      } catch (err) {
        if (ttsRequestSeqRef.current !== reqSeq) return;
        if (err instanceof ApiError && err.status === 499) return;
        if (err instanceof Error && err.name === "AbortError") return;

        setTtsLoadingMsgId(null);
        const startedFallback = speakWithBrowserFallback(msgId, cleanSpeechText, reqSeq);
        if (!startedFallback && !options?.isAuto) {
          notifyError(
            bn
              ? "এই ডিভাইসে ভয়েস প্লেব্যাক পাওয়া যায়নি।"
              : "Voice playback is unavailable on this device."
          );
        } else if (!startedFallback && liveVoiceActiveRef.current) {
          scheduleNextLiveTurn();
        }
      }
    },
    [
      speakingMsgId,
      ttsLoadingMsgId,
      unlockAudioPlayback,
      stopTtsPlayback,
      scheduleNextLiveTurn,
      speakWithBrowserFallback,
    ]
  );

  const autoSpeakReply = useCallback(
    (msgId: string, text: string) => {
      if ((!voiceModeRef.current && !liveVoiceActiveRef.current) || !text.trim()) return;
      void toggleSpeakMessage(msgId, text, { isAuto: true });
    },
    [toggleSpeakMessage]
  );

  const startRecording = useCallback(
    async (opts?: { live?: boolean }) => {
      const isLive = Boolean(opts?.live);
      const { isBn: bn, isBusy: busy, turnLimitReached: limitHit, onError: notifyError } =
        callbacksRef.current;
      if (busy || limitHit || voiceStatusRef.current !== "idle") return;

      unlockAudioPlayback();
      stopTtsPlayback();

      const format = pickSupportedAudioFormat();
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia ||
        !format
      ) {
        if (isLive) setLiveVoiceActive(false);
        notifyError(
          bn
            ? "আপনার ব্রাউজারে মাইক্রোফোন রেকর্ডিং সমর্থিত নয় (HTTPS প্রয়োজন হতে পারে)।"
            : "Microphone recording is not supported in this browser (HTTPS may be required)."
        );
        return;
      }

      isLiveCaptureRef.current = isLive;

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
              channelCount: 1,
            },
          });
        } catch (constraintErr) {
          if (
            constraintErr instanceof Error &&
            (constraintErr.name === "OverconstrainedError" ||
              constraintErr.name === "ConstraintNotSatisfiedError")
          ) {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          } else {
            throw constraintErr;
          }
        }
        mediaStreamRef.current = stream;

        const recorder = format.mimeType
          ? new MediaRecorder(stream, { mimeType: format.mimeType })
          : new MediaRecorder(stream);

        mediaRecorderRef.current = recorder;
        audioChunksRef.current = [];
        voiceDiscardRef.current = false;
        setRecordingSeconds(0);

        // Setup Web Audio level meter + optional Live Mode silence detection (VAD)
        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (AudioCtx) {
            const ctx = new AudioCtx();
            if (ctx.state === "suspended") {
              void ctx.resume().catch(() => {});
            }
            const source = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 1024;
            source.connect(analyser);
            audioCtxRef.current = ctx;

            const data = new Uint8Array(analyser.fftSize);
            vadMonitorReadyRef.current = false;
            vadSpeechStartedRef.current = false;
            vadSpeechMsRef.current = 0;
            vadLastTickAtRef.current = 0;
            vadStartedAtRef.current = performance.now();
            vadLastSpeechAtRef.current = vadStartedAtRef.current;

            const tickVad = () => {
              if (!mediaRecorderRef.current || mediaRecorderRef.current.state !== "recording") {
                return;
              }
              const now = performance.now();
              if (ctx.state === "running") {
                vadMonitorReadyRef.current = true;
              }
              analyser.getByteTimeDomainData(data);
              let sumSq = 0;
              for (let i = 0; i < data.length; i += 1) {
                const norm = (data[i] - 128) / 128;
                sumSq += norm * norm;
              }
              const rms = Math.sqrt(sumSq / data.length);
              setVoiceLevel(Math.min(1, rms * 6));

              const dt =
                vadLastTickAtRef.current > 0
                  ? Math.min(200, Math.max(0, now - vadLastTickAtRef.current))
                  : 0;
              vadLastTickAtRef.current = now;

              if (rms > VAD_SPEECH_RMS_THRESHOLD) {
                vadSpeechMsRef.current += dt;
                vadLastSpeechAtRef.current = now;
                if (vadSpeechMsRef.current >= VAD_MIN_SPEECH_MS) {
                  vadSpeechStartedRef.current = true;
                }
              }

              if (
                isLiveCaptureRef.current &&
                liveVoiceActiveRef.current &&
                vadSpeechStartedRef.current &&
                now - vadStartedAtRef.current >= VAD_MIN_CAPTURE_MS &&
                now - vadLastSpeechAtRef.current >= VAD_SILENCE_HOLD_MS
              ) {
                stopRecording();
                return;
              }

              vadRafRef.current = requestAnimationFrame(tickVad);
            };
            vadRafRef.current = requestAnimationFrame(tickVad);
          }
        } catch {
          /* Web Audio meter is progressive enhancement; manual stop still works */
        }

        recorder.ondataavailable = (ev: BlobEvent) => {
          if (ev.data && ev.data.size > 0) {
            audioChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = async () => {
          const wasDiscarded = voiceDiscardRef.current;
          const wasLiveCapture = isLiveCaptureRef.current;
          const hadVadMonitor = vadMonitorReadyRef.current;
          const hadSpeech = vadSpeechMsRef.current >= VAD_MIN_SPEECH_MS;
          const chunks = audioChunksRef.current;
          const recMime = normalizeUploadMime(
            recorder.mimeType || format.mimeType || "audio/webm"
          );
          const resolvedExt = extFromMime(recMime, format.ext);
          audioChunksRef.current = [];
          cleanupMediaResources();

          if (wasDiscarded) {
            setVoiceStatus("idle");
            setRecordingSeconds(0);
            return;
          }

          const blob = new Blob(chunks, { type: recMime });
          if (blob.size < 128) {
            setVoiceStatus("idle");
            setRecordingSeconds(0);
            if (wasLiveCapture && liveVoiceActiveRef.current) {
              setLiveVoiceActive(false);
            }
            callbacksRef.current.onError(
              callbacksRef.current.isBn
                ? "অডিও রেকর্ড খুব ছোট ছিল, অনুগ্রহ করে আবার বলুন।"
                : "Recording was too short. Please try speaking again."
            );
            return;
          }

          if (hadVadMonitor && !hadSpeech) {
            setVoiceStatus("idle");
            setRecordingSeconds(0);
            if (wasLiveCapture && liveVoiceActiveRef.current) {
              emptyLiveTurnsRef.current += 1;
              if (emptyLiveTurnsRef.current <= MAX_CONSECUTIVE_EMPTY_LIVE_TURNS) {
                callbacksRef.current.onInfo?.(
                  callbacksRef.current.isBn
                    ? "শোনা যায়নি, আবার বলুন..."
                    : "No speech detected — listening again..."
                );
                scheduleNextLiveTurn();
              } else {
                setLiveVoiceActive(false);
                callbacksRef.current.onInfo?.(
                  callbacksRef.current.isBn
                    ? "কোনো কথা শনাক্ত না হওয়ায় লাইভ ভয়েস বন্ধ করা হয়েছে।"
                    : "Live voice paused after silence."
                );
              }
            } else {
              callbacksRef.current.onInfo?.(
                callbacksRef.current.isBn
                  ? "কোনো কথা শোনা যায়নি। অনুগ্রহ করে স্পষ্ট করে বলুন।"
                  : "No speech detected. Please speak clearly and try again."
              );
            }
            return;
          }

          setVoiceStatus("transcribing");
          const abortCtrl = new AbortController();
          transcribeAbortRef.current = abortCtrl;

          try {
            const res = await transcribeVoiceAudio(
              blob,
              `voice.${resolvedExt}`,
              voiceLanguageRef.current,
              abortCtrl.signal
            );
            const transcript = (res.text || "").trim();
            if (!transcript) {
              if (wasLiveCapture && liveVoiceActiveRef.current) {
                emptyLiveTurnsRef.current += 1;
                if (emptyLiveTurnsRef.current <= MAX_CONSECUTIVE_EMPTY_LIVE_TURNS) {
                  callbacksRef.current.onInfo?.(
                    callbacksRef.current.isBn
                      ? "শোনা যায়নি, আবার বলুন..."
                      : "No speech detected — listening again..."
                  );
                  scheduleNextLiveTurn();
                } else {
                  setLiveVoiceActive(false);
                  callbacksRef.current.onInfo?.(
                    callbacksRef.current.isBn
                      ? "কোনো কথা শনাক্ত না হওয়ায় লাইভ ভয়েস বন্ধ করা হয়েছে।"
                      : "Live voice paused after silence."
                  );
                }
              } else {
                callbacksRef.current.onInfo?.(
                  callbacksRef.current.isBn
                    ? "স্পষ্ট কথা শনাক্ত করা যায়নি। আবার চেষ্টা করুন।"
                    : "No clear speech detected. Please try again."
                );
              }
            } else {
              emptyLiveTurnsRef.current = 0;
              callbacksRef.current.onTranscriptReady(transcript, {
                autoSend: wasLiveCapture || liveVoiceActiveRef.current,
              });
            }
          } catch (err) {
            if (
              (err instanceof ApiError && err.status === 499) ||
              (err instanceof Error && err.name === "AbortError")
            ) {
              return;
            }
            if (wasLiveCapture) {
              setLiveVoiceActive(false);
            }
            const msg =
              err instanceof Error && err.message
                ? err.message
                : callbacksRef.current.isBn
                ? "ভয়েস টেক্সটে রূপান্তর করা যায়নি।"
                : "Could not transcribe voice recording.";
            callbacksRef.current.onError(msg);
          } finally {
            transcribeAbortRef.current = null;
            setVoiceStatus("idle");
            setRecordingSeconds(0);
          }
        };

        recorder.start(250);
        setVoiceStatus("recording");
        recordingTimerRef.current = setInterval(() => {
          setRecordingSeconds((prev) => {
            const next = prev + 1;
            if (next >= MAX_RECORDING_SECONDS) {
              stopRecording();
            }
            return next;
          });
        }, 1000);
      } catch (err) {
        cleanupMediaResources();
        setVoiceStatus("idle");
        setRecordingSeconds(0);
        if (isLive) setLiveVoiceActive(false);
        const errName = err instanceof Error ? err.name : "";
        if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
          notifyError(
            bn
              ? "মাইক্রোফোন ব্যবহারের অনুমতি পাওয়া যায়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন।"
              : "Microphone permission denied. Please allow microphone access."
          );
        } else if (errName === "NotFoundError") {
          notifyError(
            bn ? "কোনো মাইক্রোফোন ডিভাইস পাওয়া যায়নি।" : "No microphone device found."
          );
        } else {
          notifyError(
            bn ? "মাইক্রোফোন চালু করা যায়নি।" : "Failed to access microphone."
          );
        }
      }
    },
    [unlockAudioPlayback, stopTtsPlayback, cleanupMediaResources, stopRecording, scheduleNextLiveTurn]
  );

  startRecordingRef.current = startRecording;

  const stopLiveVoice = useCallback(() => {
    if (resumeLiveTimerRef.current) {
      clearTimeout(resumeLiveTimerRef.current);
      resumeLiveTimerRef.current = null;
    }
    setLiveVoiceActive(false);
    emptyLiveTurnsRef.current = 0;
    voiceDiscardRef.current = true;
    transcribeAbortRef.current?.abort();
    stopRecording();
    stopTtsPlayback();
  }, [stopRecording, stopTtsPlayback]);

  const startLiveVoice = useCallback(() => {
    const { isBusy: busy, turnLimitReached: limitHit, isBn: bn, onError: notifyError } =
      callbacksRef.current;
    if (limitHit) {
      notifyError(
        bn ? "এই সেশনের সীমা পূর্ণ হয়েছে। নতুন চ্যাট শুরু করুন।" : "Session turn limit reached."
      );
      return;
    }
    unlockAudioPlayback();
    emptyLiveTurnsRef.current = 0;
    setVoiceModeEnabled(true);
    try {
      localStorage.setItem(VOICE_MODE_STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setLiveVoiceActive(true);
    liveVoiceActiveRef.current = true;
    if (!busy && voiceStatusRef.current === "idle") {
      void startRecording({ live: true });
    }
  }, [unlockAudioPlayback, startRecording]);

  const toggleLiveVoice = useCallback(() => {
    if (liveVoiceActiveRef.current) {
      stopLiveVoice();
    } else {
      startLiveVoice();
    }
  }, [startLiveVoice, stopLiveVoice]);

  const interruptAndListen = useCallback(() => {
    if (!liveVoiceActiveRef.current) return;
    unlockAudioPlayback();
    stopTtsPlayback();
    if (!callbacksRef.current.isBusy && voiceStatusRef.current === "idle") {
      void startRecording({ live: true });
    }
  }, [unlockAudioPlayback, stopTtsPlayback, startRecording]);

  const toggleVoiceMode = useCallback(() => {
    setVoiceModeEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopLiveVoice();
      }
      try {
        localStorage.setItem(VOICE_MODE_STORAGE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }, [stopLiveVoice]);

  useEffect(() => {
    return () => {
      if (resumeLiveTimerRef.current) {
        clearTimeout(resumeLiveTimerRef.current);
      }
      voiceDiscardRef.current = true;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          /* ignore */
        }
      }
      cleanupMediaResources();
      transcribeAbortRef.current?.abort();
      stopTtsPlayback();
      audioPlayerRef.current = null;
    };
  }, [cleanupMediaResources, stopTtsPlayback]);

  return {
    voiceModeEnabled,
    liveVoiceActive,
    voiceLanguage,
    voiceStatus,
    recordingSeconds,
    voiceLevel,
    speakingMsgId,
    ttsLoadingMsgId,
    toggleVoiceMode,
    startLiveVoice,
    stopLiveVoice,
    toggleLiveVoice,
    interruptAndListen,
    setVoiceLanguage,
    cycleVoiceLanguage,
    startRecording,
    stopRecording,
    cancelRecording,
    toggleSpeakMessage,
    stopTtsPlayback,
    autoSpeakReply,
  };
}
