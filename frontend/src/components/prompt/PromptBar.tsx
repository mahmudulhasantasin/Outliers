'use client';

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent
} from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Mic01Icon } from '@hugeicons/core-free-icons';
import { ArrowUp, AudioLines, Loader2, Mic, Square, X } from 'lucide-react';

export interface PromptBarCommand {
  key: string;
  name: string;
  description?: string;
}

export type PromptVoiceStatus = 'idle' | 'recording' | 'transcribing';

export interface PromptBarProps {
  placeholder?: string;
  commands?: PromptBarCommand[];
  busy?: boolean;
  onSend?: (text: string, detail?: { attachments?: string[] }) => void;
  onStop?: () => void;
  onDictate?: () => string | void | Promise<string | void>;
  voiceStatus?: PromptVoiceStatus;
  recordingSeconds?: number;
  voiceLevel?: number;
  liveVoiceActive?: boolean;
  voiceSpeaking?: boolean;
  voiceTtsLoading?: boolean;
  onVoiceStart?: () => void;
  onVoiceStop?: () => void;
  onVoiceCancel?: () => void;
  onLiveVoiceToggle?: () => void;
  onLiveInterrupt?: () => void;
  insertedText?: { seq: number; text: string } | null;
  voiceLabel?: string;
  transcribingLabel?: string;
  voiceModeEnabled?: boolean;
  onToggleVoiceMode?: () => void;
  voiceModeTitle?: string;
  liveVoiceLabel?: string;
  liveSpeakingLabel?: string;
  liveThinkingLabel?: string;
  background?: string;
  color?: string;
  menuBackground?: string;
  width?: number;
  radius?: number;
  maxRows?: number;
  morphDuration?: number;
  squash?: number;
  tilt?: number;
  pressScale?: number;
  className?: string;
}

type Token = { kind: 'slash'; query: string; start: number };
type Latest = Pick<
  PromptBarProps,
  | 'onSend'
  | 'onStop'
  | 'onDictate'
  | 'onVoiceStart'
  | 'onVoiceStop'
  | 'onVoiceCancel'
  | 'onLiveVoiceToggle'
  | 'onLiveInterrupt'
>;

const LINE = 22;

const DEFAULT_COMMANDS: PromptBarCommand[] = [
  { key: 'audit', name: '/audit', description: 'Run complete compliance check' },
  { key: 'memo', name: '/memo', description: 'Generate verified legal memorandum' },
  { key: 'redline', name: '/redline', description: 'Propose balanced clause edits' }
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const pathAt = (a: number[], b: number[], t: number) => {
  let d = '';
  for (let i = 0; i < a.length; i += 2) {
    d += `${i ? 'L' : 'M'}${mix(a[i], b[i], t).toFixed(2)} ${mix(a[i + 1], b[i + 1], t).toFixed(2)}`;
  }
  return `${d}Z`;
};

const parseToken = (draft: string): Token | null => {
  const m = /(^|\s)([/])([\w-]*)$/.exec(draft);
  if (!m) return null;
  return { kind: 'slash', query: m[3].toLowerCase(), start: m.index + m[1].length };
};

/** Paper-plane send icon (busy: rounded stop square), inherits currentColor. */
function SendGlyph({ busy }: { busy: boolean }) {
  return busy ? (
    <svg
      className="block h-6 w-6 sm:h-7 sm:w-7 animate-in fade-in duration-150"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
    >
      <rect x="6.5" y="6.5" width="11" height="11" rx="2.5" />
    </svg>
  ) : (
    <svg
      className="block h-6.5 w-6.5 sm:h-7 sm:w-7 animate-in fade-in duration-150"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="0.8"
      strokeLinejoin="round"
    >
      {/* Left wing */}
      <path d="M19 4.1 4.1 10.4l6.4 3.2Z" />
      {/* Right wing */}
      <path d="M20.3 5.3 11.2 14.2l2.7 6.1Z" />
    </svg>
  );
}

const STYLE = `
@keyframes prompt-bar-pop { from { opacity: 0; transform: translateY(4px) scale(0.98); } }
@keyframes prompt-bar-eq { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
@keyframes prompt-bar-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.prompt-bar-input::placeholder {
  color: var(--text-muted);
  opacity: 0.8;
}
`;

const formatDuration = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const PromptBar: React.FC<PromptBarProps> = ({
  placeholder = 'Ask anything',
  commands = DEFAULT_COMMANDS,
  busy = false,
  onSend,
  onStop,
  onDictate,
  voiceStatus = 'idle',
  recordingSeconds = 0,
  voiceLevel = 0,
  liveVoiceActive = false,
  voiceSpeaking = false,
  voiceTtsLoading = false,
  onVoiceStart,
  onVoiceStop,
  onVoiceCancel,
  onLiveVoiceToggle,
  onLiveInterrupt,
  insertedText = null,
  voiceLabel = 'Listening…',
  transcribingLabel = 'Transcribing voice…',
  voiceModeEnabled = false,
  onToggleVoiceMode,
  voiceModeTitle = 'Voice Mode',
  liveVoiceLabel = 'Live Voice Mode — listening…',
  liveSpeakingLabel = 'Speaking reply…',
  liveThinkingLabel = 'Thinking…',
  background = 'var(--bg-card)',
  color = 'var(--text-primary)',
  menuBackground = 'var(--bg-card)',
  width = 640,
  radius = 28,
  maxRows = 5,
  pressScale = 0.96,
  className = ''
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastOpen = useRef<string | null>(null);
  const dictation = useRef(0);
  const lastInsertedSeq = useRef<number | null>(null);
  const latest = useRef<Latest>({});
  latest.current = {
    onSend,
    onStop,
    onDictate,
    onVoiceStart,
    onVoiceStop,
    onVoiceCancel,
    onLiveVoiceToggle,
    onLiveInterrupt,
  };

  const [draft, setDraft] = useState('');
  const [dismissed, setDismissed] = useState(false);
  const [active, setActive] = useState(0);
  const [listening, setListening] = useState(false);

  const hasControlledVoice = Boolean(onVoiceStart && onVoiceStop);
  const isRecording = hasControlledVoice ? voiceStatus === 'recording' : listening;
  const isTranscribing = hasControlledVoice && voiceStatus === 'transcribing';
  const showMicButton = hasControlledVoice || Boolean(onDictate);

  const token = dismissed ? null : parseToken(draft);
  const open = token?.kind ?? null;
  const query = token?.query ?? '';

  const list = useMemo(() => {
    if (open === 'slash') return commands.filter(c => c.name.replace(/^\//, '').toLowerCase().startsWith(query));
    return [];
  }, [open, query, commands]);

  const cursor = Math.min(active, Math.max(0, list.length - 1));
  const canSend = draft.trim().length > 0 && !isTranscribing;
  const armed = busy || canSend;

  const focusInput = () => inputRef.current?.focus({ preventScroll: true });
  const closeMenus = useCallback(() => {
    // No menus to close manually now
  }, []);

  useLayoutEffect(() => {
    const glow = glowRef.current;
    if (!glow || !open) return;
    const row = rowRefs.current[cursor];
    if (!row) {
      glow.style.opacity = '0';
      return;
    }
    const fresh = lastOpen.current !== open;
    lastOpen.current = open;
    if (fresh) glow.style.transition = 'none';
    glow.style.top = `${row.offsetTop}px`;
    glow.style.height = `${row.offsetHeight}px`;
    glow.style.opacity = '1';
    if (fresh) {
      void glow.offsetHeight;
      glow.style.transition = '';
    }
  }, [open, cursor, list]);

  useEffect(() => {
    if (!open) lastOpen.current = null;
  }, [open]);

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = '0px';
    const max = LINE * maxRows;
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
  }, [draft, maxRows]);

  useEffect(() => {
    if (!insertedText || insertedText.seq === lastInsertedSeq.current) return;
    lastInsertedSeq.current = insertedText.seq;
    const text = insertedText.text.trim();
    if (!text) return;
    setDraft(d => (d.trim() ? `${d.trimEnd()} ${text}` : text));
    setDismissed(false);
    focusInput();
  }, [insertedText]);

  useEffect(
    () => () => {
      dictation.current += 1;
    },
    []
  );

  const pick = (row: PromptBarCommand) => {
    const head = token ? draft.slice(0, token.start) : draft;
    setDraft(`${head}${row.name} `);
    setDismissed(false);
    focusInput();
  };

  const send = () => {
    if (!canSend || busy) return;
    latest.current.onSend?.(draft.trim());
    setDraft('');
    setDismissed(false);
    focusInput();
  };

  const toggleListen = () => {
    if (hasControlledVoice) {
      if (isTranscribing) return;
      if (isRecording) {
        latest.current.onVoiceStop?.();
      } else if (!busy) {
        latest.current.onVoiceStart?.();
      }
      return;
    }

    if (listening) {
      dictation.current += 1;
      setListening(false);
      return;
    }
    const seq = ++dictation.current;
    setListening(true);
    Promise.resolve(latest.current.onDictate?.()).then(
      text => {
        if (seq !== dictation.current) return;
        setListening(false);
        if (text) setDraft(d => (d.trim() ? `${d.trimEnd()} ${text}` : text));
        focusInput();
      },
      () => {
        if (seq === dictation.current) setListening(false);
      }
    );
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (open && list.length) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setActive((cursor + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length);
        return;
      }
      if ((e.key === 'Enter' && !e.shiftKey) || e.key === 'Tab') {
        e.preventDefault();
        pick(list[cursor]);
        return;
      }
    }
    if (e.key === 'Escape') {
      if (isRecording && hasControlledVoice) {
        e.preventDefault();
        latest.current.onVoiceCancel?.();
        return;
      }
      if (open) {
        e.preventDefault();
        setDismissed(true);
      }
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  const activePlaceholder = isRecording
    ? voiceLabel
    : isTranscribing
    ? transcribingLabel
    : placeholder;

  return (
    <div
      ref={rootRef}
      className={`group relative text-[14px] leading-5.5 w-full [color:var(--pb-ink)]${className ? ` ${className}` : ''}`}
      data-busy={busy ? '' : undefined}
      style={
        {
          '--pb-bg': background,
          '--pb-ink': color,
          '--pb-menu': menuBackground,
          // [UPDATED] FIX: width: 100% and maxWidth for responsive mobile support
          width: '100%',
          maxWidth: `${width}px`,
          '--pb-radius': `${radius}px`,
          '--pb-press': pressScale
        } as CSSProperties
      }
    >
      <style>{STYLE}</style>
      
      {/* Command Menu (Slash commands) */}
      {open ? (
        <div
          className="absolute inset-x-0 bottom-[calc(100%+8px)] z-20 origin-bottom rounded-2xl p-1.5 shadow-[0_12px_36px_-8px_rgba(0,0,0,0.18)] dark:shadow-[0_12px_36px_-8px_rgba(0,0,0,0.5)] dark:border dark:border-white/10 animate-[prompt-bar-pop_180ms_cubic-bezier(0.23,1,0.32,1)_both] [background:var(--pb-menu)] motion-reduce:animate-none border-0"
          role="listbox"
          aria-label="Commands"
        >
          <span
            ref={glowRef}
            className="pointer-events-none absolute inset-x-1.5 rounded-xl opacity-0 [background:rgba(0,0,0,0.05)] dark:[background:rgba(255,255,255,0.08)] [transition:top_220ms_cubic-bezier(0.23,1,0.32,1),height_220ms_cubic-bezier(0.23,1,0.32,1),opacity_150ms_ease] motion-reduce:[transition:opacity_150ms_ease]"
            aria-hidden="true"
          />
          {list.map((row, i) => (
            <button
              key={row.key}
              ref={el => {
                rowRefs.current[i] = el;
              }}
              type="button"
              role="option"
              aria-selected={i === cursor}
              className="relative z-1 flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl border-0 bg-transparent px-3 text-left text-inherit outline-none font-sans"
              onMouseDown={e => e.preventDefault()}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(row)}
            >
              <span className="flex-none text-[13px] font-semibold">{row.name}</span>
              {row.description ? (
                <span className="min-w-0 flex-auto truncate text-[12px] opacity-60">
                  {row.description}
                </span>
              ) : null}
            </button>
          ))}
          {list.length === 0 ? (
            <div className="flex h-9 items-center px-3 text-[12px] opacity-60 font-sans">
              No matches for “{query}”
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Rotating Conic Gradient Border Container */}
      <div
        className="relative w-full p-0.5 overflow-hidden transition-all duration-300"
        style={{ borderRadius: 'calc(var(--pb-radius) + 2px)' }}
      >
        {/* ১. রোটেটিং কনিক গ্রেডিয়েন্ট বর্ডার (busy হলে দেখাবে) */}
        <div
          className={`pointer-events-none absolute inset-[-200%] animate-[prompt-bar-spin_4s_linear_infinite] transition-opacity duration-500 ${
            busy || isRecording || isTranscribing || liveVoiceActive ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background:
              isRecording
                ? 'conic-gradient(from 0deg, #f43f5e, #fb7185, #f97316, #f43f5e)'
                : liveVoiceActive
                ? 'conic-gradient(from 0deg, #6366f1, #38bdf8, #a855f7, #6366f1)'
                : 'conic-gradient(from 0deg, #38bdf8, #818cf8, #c084fc, #f472b6, #fb923c, #38bdf8)'
          }}
        />

        {/* ২. ভেতরের মূল বডি (Inner Content) - Flex Row, Centered Layout */}
        <div
          className="relative isolate flex cursor-text items-center gap-2 py-1.5 sm:py-2 pl-3 pr-1.5 sm:pl-4 sm:pr-2 [background:var(--pb-bg)] shadow-[0_4px_16px_rgba(79,70,229,0.03)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.2)] dark:border dark:border-white/10 border-0"
          style={{ borderRadius: 'var(--pb-radius)' }}
          role="presentation"
          onPointerDown={e => {
            if (!liveVoiceActive && (e.target === e.currentTarget || e.target === inputRef.current)) {
              closeMenus();
            }
          }}
          onClick={() => {
            if (!liveVoiceActive) focusInput();
          }}
        >
          {liveVoiceActive ? (
            <div className="flex w-full items-center justify-between gap-2 py-0.5 cursor-default">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-500">
                  {isTranscribing || busy || voiceTtsLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <span className="flex h-3.5 items-center gap-[2px]">
                      {[0.65, 1.0, 0.75, 0.9].map((factor, idx) => {
                        const scale = isRecording
                          ? Math.max(0.28, Math.min(1, 0.28 + voiceLevel * factor))
                          : voiceSpeaking
                          ? 0.75
                          : 0.35;
                        return (
                          <i
                            key={idx}
                            className={`block h-full w-[2.5px] rounded-full bg-indigo-500 transition-transform duration-75 ${
                              voiceSpeaking ? 'animate-[prompt-bar-eq_0.75s_ease-in-out_infinite]' : ''
                            }`}
                            style={
                              voiceSpeaking
                                ? { animationDelay: `${idx * 0.14}s` }
                                : { transform: `scaleY(${scale})` }
                            }
                          />
                        );
                      })}
                    </span>
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-[13px] font-medium text-(--text-primary)">
                    {isTranscribing
                      ? transcribingLabel
                      : busy
                      ? liveThinkingLabel
                      : voiceSpeaking || voiceTtsLoading
                      ? liveSpeakingLabel
                      : liveVoiceLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {isRecording ? (
                  <>
                    <span className="text-[11px] font-mono font-semibold tabular-nums text-rose-500 px-1">
                      {formatDuration(recordingSeconds)}
                    </span>
                    <button
                      type="button"
                      onMouseDown={e => e.preventDefault()}
                      onClick={() => latest.current.onVoiceStop?.()}
                      aria-label="Send recorded voice turn"
                      title="Send now"
                      className="inline-flex h-8 items-center gap-1 rounded-full bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 px-3 text-xs font-semibold cursor-pointer hover:opacity-90 transition-opacity"
                    >
                      <Square className="h-2.5 w-2.5 fill-current" />
                      <span>Send</span>
                    </button>
                  </>
                ) : (voiceSpeaking || voiceTtsLoading) && onLiveInterrupt ? (
                  <button
                    type="button"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => latest.current.onLiveInterrupt?.()}
                    aria-label="Interrupt and speak"
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-indigo-600 text-white px-3 text-xs font-semibold cursor-pointer hover:bg-indigo-500 transition-colors"
                  >
                    <Mic className="h-3.5 w-3.5" />
                    <span>Speak</span>
                  </button>
                ) : busy ? (
                  <button
                    type="button"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => latest.current.onStop?.()}
                    aria-label="Stop response"
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-(--bg-surface) text-(--text-primary) px-3 text-xs font-semibold cursor-pointer hover:opacity-85"
                  >
                    <Square className="h-2.5 w-2.5 fill-current" />
                  </button>
                ) : null}

                <button
                  type="button"
                  onMouseDown={e => e.preventDefault()}
                  onClick={() => (latest.current.onLiveVoiceToggle || onToggleVoiceMode)?.()}
                  aria-label="End live voice mode"
                  title="End Live Voice Mode"
                  className="inline-grid h-8 w-8 flex-none cursor-pointer place-items-center rounded-full border-0 bg-(--bg-surface) text-(--text-muted) hover:text-(--text-primary) transition-colors outline-none"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <textarea
                ref={inputRef}
                className="prompt-bar-input block w-full resize-none border-0 bg-transparent py-1 sm:py-1.5 text-[16px] sm:text-[15px] leading-5 sm:leading-5.5 outline-none font-sans flex-1 self-center"
                style={{
                  color: "var(--text-primary)",
                  caretColor: "var(--text-primary)"
                }}
                rows={1}
                value={draft}
                placeholder={activePlaceholder}
                aria-label="Prompt"
                onChange={e => {
                  setDraft(e.target.value);
                  setDismissed(false);
                  closeMenus();
                  setActive(0);
                }}
                onFocus={closeMenus}
                onKeyDown={onKeyDown}
              />

              <div className="flex items-center gap-1 shrink-0 self-center">
                {isRecording && hasControlledVoice && onVoiceCancel ? (
                  <button
                    type="button"
                    className="inline-grid h-9 w-9 flex-none cursor-pointer place-items-center rounded-full border-0 outline-none transition-colors hover:bg-(--text-primary)/8"
                    style={{ color: "var(--text-muted)" }}
                    aria-label="Cancel voice recording"
                    title="Cancel"
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => latest.current.onVoiceCancel?.()}
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}

                {showMicButton ? (
                  <button
                    type="button"
                    disabled={(busy && !isRecording) || isTranscribing}
                    className={
                      isRecording
                        ? "inline-flex h-9 flex-none cursor-pointer items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/12 px-3 text-rose-600 dark:text-rose-400 outline-none transition-colors hover:bg-rose-500/20"
                        : "inline-grid h-9 w-9 flex-none cursor-pointer place-items-center rounded-full border-0 bg-transparent text-(--text-muted) hover:text-(--text-primary) hover:bg-(--text-primary)/8 outline-none transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                    }
                    aria-label={
                      isTranscribing
                        ? 'Transcribing voice'
                        : isRecording
                        ? 'Stop voice recording'
                        : 'Voice to text'
                    }
                    title={
                      isTranscribing
                        ? transcribingLabel
                        : isRecording
                        ? 'Stop recording'
                        : 'Voice to text'
                    }
                    aria-pressed={isRecording}
                    onMouseDown={e => e.preventDefault()}
                    onClick={toggleListen}
                  >
                    {isTranscribing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isRecording ? (
                      <>
                        <span className="flex h-3 items-center gap-[2px] [&>i]:block [&>i]:h-full [&>i]:w-[2px] [&>i]:rounded-full [&>i]:bg-rose-500">
                          <i className="animate-[prompt-bar-eq_0.8s_ease-in-out_infinite]" />
                          <i className="animate-[prompt-bar-eq_0.8s_ease-in-out_0.2s_infinite]" />
                          <i className="animate-[prompt-bar-eq_0.8s_ease-in-out_0.4s_infinite]" />
                        </span>
                        <span className="text-[11px] font-mono font-semibold tabular-nums">
                          {formatDuration(recordingSeconds)}
                        </span>
                        <Square className="h-2.5 w-2.5 fill-current" />
                      </>
                    ) : (
                      <HugeiconsIcon icon={Mic01Icon} size={18} strokeWidth={1.8} />
                    )}
                  </button>
                ) : null}

                {/* Live / Voice Mode Button (when idle & empty) OR Stop / Smart Send Button */}
                {!busy && draft.trim().length === 0 && (onLiveVoiceToggle || onToggleVoiceMode) ? (
                  <button
                    type="button"
                    disabled={isRecording || isTranscribing}
                    aria-pressed={voiceModeEnabled}
                    aria-label={voiceModeTitle}
                    title={voiceModeTitle}
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => (latest.current.onLiveVoiceToggle || onToggleVoiceMode)?.()}
                    className={`relative inline-grid h-9 w-9 flex-none cursor-pointer place-items-center rounded-full border-0 outline-none transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
                      voiceModeEnabled
                        ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-xs hover:opacity-90'
                        : 'bg-(--text-primary)/8 text-(--text-primary) hover:bg-(--text-primary)/14'
                    }`}
                  >
                    <AudioLines className={`h-4.5 w-4.5 ${voiceModeEnabled ? 'animate-pulse' : ''}`} />
                    {voiceModeEnabled && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-(--bg-card)" />
                      </span>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`relative inline-grid h-9 w-9 flex-none cursor-pointer place-items-center rounded-full border-0 transition-all outline-none active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                      busy
                        ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:opacity-90'
                        : armed
                        ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:scale-105 shadow-xs'
                        : 'bg-(--text-primary)/10 text-(--text-muted)'
                    }`}
                    disabled={!armed}
                    aria-label={busy ? 'Stop' : 'Send'}
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => {
                      if (busy) latest.current.onStop?.();
                      else send();
                    }}
                  >
                    {busy ? (
                      <Square className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <ArrowUp className="h-4.5 w-4.5" strokeWidth={2.25} />
                    )}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PromptBar;