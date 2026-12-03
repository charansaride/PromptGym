import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  BookMarked,
  Check,
  Compass,
  HelpCircle,
  LayoutList,
  Loader2,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';

/**
 * Counts words, sentences, and non-empty lines live as the learner edits.
 */
export function countPromptMetrics(text: string): {
  words: number;
  sentences: number;
  lines: number;
} {
  const trimmed = text.trim();
  if (!trimmed) {
    return { words: 0, sentences: 0, lines: 0 };
  }
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  const lines = Math.max(
    1,
    trimmed.split(/\r?\n/).filter((line) => line.trim().length > 0).length
  );
  const sentences = Math.max(
    1,
    trimmed
      .split(/[.!?।]+/)
      .map((part) => part.trim())
      .filter(Boolean).length
  );
  return { words, sentences, lines };
}

interface PromptBuilderChip {
  id: 'role' | 'context' | 'format' | 'constraints' | 'examples';
  label: string;
  template: string;
  description: string;
  pattern: RegExp;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const PROMPT_BUILDER_CHIPS: PromptBuilderChip[] = [
  {
    id: 'role',
    label: 'Role',
    template: 'Act as a [role].',
    description: 'Give the AI a clear persona, job, or perspective.',
    pattern:
      /\b(act as|you are|role:|assume the role|persona|as an?|pretend to be|behave like|mentor|tutor|coach|assistant)\b/i,
    icon: UserCheck,
  },
  {
    id: 'context',
    label: 'Context',
    template: 'Context: This is for [who / what situation].',
    description: 'Explain who the output is for and the real situation.',
    pattern:
      /\b(context:|audience|for a|for my|situation|background|college|student|grandma|beginner|internship|semester|hackathon|hostel|mess|budget|exam|india)\b/i,
    icon: Compass,
  },
  {
    id: 'format',
    label: 'Format',
    template: 'Output exactly [N] bullet points.',
    description: 'Specify structure such as bullets, JSON, table, or steps.',
    pattern:
      /\b(format:|bullet|points?|table|json|markdown|list|numbered|heading|columns?|email|steps?|paragraphs?|fields?|keys?)\b/i,
    icon: LayoutList,
  },
  {
    id: 'constraints',
    label: 'Constraints',
    template: 'Keep it under [N] words and avoid [what to skip].',
    description: 'Set word limits, tone boundaries, or things to avoid.',
    pattern:
      /\b(constraints?:|exactly|under \d+|max(?:imum)?|at most|at least|limit|avoid|do not|don't|must not|only|without|strictly|simple words|no jargon|keep it|never)\b/i,
    icon: ShieldCheck,
  },
  {
    id: 'examples',
    label: 'Examples',
    template: 'Example: [add a short sample or analogy].',
    description: 'Show a sample input/output or analogy to guide style.',
    pattern:
      /\b(examples?:|for example|e\.g\.|such as|sample|like this:|for instance|similar to|analogy)\b/i,
    icon: BookMarked,
  },
];

export interface AiPromptBoxProps {
  value: string;
  onChange: (nextValue: string) => void;
  onSend: (prompt: string) => void;
  isLoading?: boolean;
  loadingLabel?: string;
  placeholder?: string;
  maxLength?: number;
  submitTooltip?: string;
  submitAriaLabel?: string;
  disabled?: boolean;
  id?: string;
  ariaLabel?: string;
  /** Optional controls placed cleanly inside the bottom-left bar (e.g. Demo mode / Clear) */
  footerActions?: React.ReactNode;
  className?: string;
}

/**
 * Reusable dark violet-to-cyan AI prompt editor for Prompt Gym.
 * Features clickable prompt-builder chips that detect active prompt ideas,
 * live word/sentence/line counts, a Radix tooltip on the Run button,
 * and preserves text after sending so learners can iterate quickly.
 */
export function AiPromptBox({
  value,
  onChange,
  onSend,
  isLoading = false,
  loadingLabel = 'Running & Judging...',
  placeholder = 'Write your prompt here, or click a block above to start...',
  maxLength = 2000,
  submitTooltip = 'Run and judge',
  submitAriaLabel = 'Run and judge',
  disabled = false,
  id = 'ai-prompt-box-input',
  ariaLabel = 'Prompt editor',
  footerActions,
  className = '',
}: AiPromptBoxProps) {
  const prefersReducedMotion = useReducedMotion();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [lastInsertedId, setLastInsertedId] = useState<string | null>(null);

  const metrics = useMemo(() => countPromptMetrics(value), [value]);
  const hasContent = value.trim().length > 0;
  const canSend = hasContent && !isLoading && !disabled;

  // Detect which prompt-builder concepts are already represented in the prompt
  const activeChipMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const chip of PROMPT_BUILDER_CHIPS) {
      map[chip.id] = chip.pattern.test(value);
    }
    return map;
  }, [value]);

  const activeChipCount = useMemo(
    () => PROMPT_BUILDER_CHIPS.filter((chip) => activeChipMap[chip.id]).length,
    [activeChipMap]
  );

  // Auto-resize textarea height cleanly as content grows
  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(Math.max(el.scrollHeight, 136), 340);
    el.style.height = `${nextHeight}px`;
  }, []);

  useEffect(() => {
    resizeTextarea();
  }, [value, resizeTextarea]);

  // Insert a starter template line at cursor (or on a clean new line) and select its placeholder
  const handleInsertChip = (chip: PromptBuilderChip) => {
    if (isLoading || disabled) return;

    const el = textareaRef.current;
    const current = value;
    const cursorStart = el?.selectionStart ?? current.length;
    const cursorEnd = el?.selectionEnd ?? current.length;

    const before = current.slice(0, cursorStart);
    const after = current.slice(cursorEnd);

    const needsLeadingNewline = before.length > 0 && !before.endsWith('\n');
    const needsTrailingNewline = after.length > 0 && !after.startsWith('\n');

    const insertedChunk = `${needsLeadingNewline ? '\n' : ''}${chip.template}${
      needsTrailingNewline ? '\n' : ''
    }`;
    const combined = `${before}${insertedChunk}${after}`.slice(0, maxLength);

    onChange(combined);
    setLastInsertedId(chip.id);
    window.setTimeout(() => {
      setLastInsertedId((prev) => (prev === chip.id ? null : prev));
    }, 650);

    // Focus textarea and highlight the first [placeholder] so the student can type right over it
    requestAnimationFrame(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      const templateOffset = before.length + (needsLeadingNewline ? 1 : 0);
      const bracketStart = chip.template.indexOf('[');
      const bracketEnd = chip.template.indexOf(']');
      if (
        bracketStart !== -1 &&
        bracketEnd !== -1 &&
        templateOffset + bracketEnd + 1 <= combined.length
      ) {
        target.setSelectionRange(
          templateOffset + bracketStart,
          templateOffset + bracketEnd + 1
        );
      } else {
        const endPos = Math.min(templateOffset + chip.template.length, combined.length);
        target.setSelectionRange(endPos, endPos);
      }
    });
  };

  const triggerSend = () => {
    if (!canSend) return;
    // Deliberately do NOT clear `value` so the learner can refine and re-run.
    onSend(value.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      triggerSend();
    }
  };

  return (
    <TooltipPrimitive.Provider delayDuration={180}>
      <div
        className={`w-full rounded-2xl border bg-[#0b0818]/95 p-3.5 transition-all duration-200 sm:p-4 ${
          isFocused
            ? 'border-cyan-400/60 shadow-[0_0_28px_-8px_rgba(34,211,238,0.28)]'
            : 'border-white/15 hover:border-white/25'
        } ${className}`}
      >
        {/* Top Prompt-Builder Chips Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-400">
              Prompt blocks:
            </span>
            {PROMPT_BUILDER_CHIPS.map((chip) => {
              const Icon = chip.icon;
              const isActive = activeChipMap[chip.id];
              const justInserted = lastInsertedId === chip.id;

              return (
                <TooltipPrimitive.Root key={chip.id}>
                  <TooltipPrimitive.Trigger asChild>
                    <motion.button
                      type="button"
                      disabled={isLoading || disabled}
                      onClick={() => handleInsertChip(chip)}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                      animate={
                        justInserted && !prefersReducedMotion
                          ? { scale: [1, 1.05, 1] }
                          : undefined
                      }
                      transition={{ duration: 0.18 }}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-50 ${
                        isActive
                          ? 'border-cyan-400/55 bg-gradient-to-r from-violet-600/30 to-cyan-500/20 text-cyan-100'
                          : 'border-white/12 bg-[#141029] text-slate-300 hover:border-violet-400/55 hover:text-white'
                      }`}
                    >
                      {isActive ? (
                        <Check
                          className="h-3.5 w-3.5 text-cyan-300"
                          aria-hidden={true}
                        />
                      ) : (
                        <Icon
                          className="h-3.5 w-3.5 text-violet-300"
                          aria-hidden={true}
                        />
                      )}
                      <span>{chip.label}</span>
                    </motion.button>
                  </TooltipPrimitive.Trigger>
                  <TooltipPrimitive.Portal>
                    <TooltipPrimitive.Content
                      side="top"
                      sideOffset={6}
                      className="z-50 max-w-[230px] rounded-xl border border-white/15 bg-[#16112b] px-3 py-2 text-xs text-slate-200 shadow-xl"
                    >
                      <p className="font-semibold text-white">{chip.label}</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                        {chip.description}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-cyan-300">
                        Click to insert template
                      </p>
                    </TooltipPrimitive.Content>
                  </TooltipPrimitive.Portal>
                </TooltipPrimitive.Root>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="tabular-nums">
              {activeChipCount}/5 blocks
            </span>
            <DialogPrimitive.Root open={guideOpen} onOpenChange={setGuideOpen}>
              <DialogPrimitive.Trigger asChild>
                <button
                  type="button"
                  aria-label="Open prompt blocks guide"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#141029] text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </DialogPrimitive.Trigger>
              <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
                <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/15 bg-[#110d22] p-5 text-slate-100 shadow-2xl focus:outline-none sm:p-6">
                  <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <DialogPrimitive.Title className="text-base font-bold text-white">
                        How the 5 Prompt Blocks Work
                      </DialogPrimitive.Title>
                      <DialogPrimitive.Description className="mt-1 text-xs text-slate-400">
                        Click any chip in the editor to insert a starter line, then replace the brackets with your details.
                      </DialogPrimitive.Description>
                    </div>
                    <DialogPrimitive.Close asChild>
                      <button
                        type="button"
                        aria-label="Close guide"
                        className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </DialogPrimitive.Close>
                  </div>

                  <ul className="mt-4 flex flex-col gap-2.5">
                    {PROMPT_BUILDER_CHIPS.map((chip) => {
                      const Icon = chip.icon;
                      return (
                        <li
                          key={chip.id}
                          className="rounded-xl border border-white/10 bg-[#090714] p-3"
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                            <Icon className="h-3.5 w-3.5" aria-hidden={true} />
                            <span>{chip.label}</span>
                          </div>
                          <p className="mt-1 text-xs text-slate-300">{chip.description}</p>
                          <p className="mt-1 font-mono text-[11px] text-violet-300">
                            {chip.template}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
          </div>
        </div>

        {/* Main Editable Prompt Area */}
        <div className="mt-3">
          <textarea
            ref={textareaRef}
            id={id}
            aria-label={ariaLabel}
            rows={5}
            maxLength={maxLength}
            disabled={disabled}
            readOnly={isLoading}
            value={value}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full resize-none bg-transparent text-sm leading-relaxed text-white placeholder-slate-500 focus:outline-none disabled:opacity-60"
          />
        </div>

        {/* Loading indicator strip inside box when Runner & Judge are active */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
              transition={{ duration: 0.18 }}
              className="mt-2 flex items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-950/35 px-3 py-2 text-xs font-medium text-cyan-200"
              role="status"
              aria-live="polite"
            >
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-cyan-300" aria-hidden="true" />
              <span>{loadingLabel}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Stats + Action Bar */}
        <div className="mt-3 flex flex-col gap-3 border-t border-white/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Live word count + optional left footer controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start sm:gap-3">
            <div className="flex items-center gap-2 text-xs tabular-nums text-slate-300">
              <span className="font-semibold text-cyan-300">
                {metrics.words} {metrics.words === 1 ? 'word' : 'words'}
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-400">
                {metrics.sentences} {metrics.sentences === 1 ? 'sentence' : 'sentences'}
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-400">
                {metrics.lines} {metrics.lines === 1 ? 'line' : 'lines'}
              </span>
              <span className="hidden text-slate-600 sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="hidden text-slate-500 sm:inline">
                {value.length}/{maxLength}
              </span>
            </div>

            {footerActions && (
              <div className="flex flex-wrap items-center gap-2">{footerActions}</div>
            )}
          </div>

          {/* Send Button with Radix Tooltip */}
          <div className="flex items-center justify-end gap-2.5">
            <span className="hidden text-[11px] text-slate-500 md:inline">
              Ctrl/⌘ + Enter
            </span>

            <TooltipPrimitive.Root>
              <TooltipPrimitive.Trigger asChild>
                <motion.button
                  type="button"
                  disabled={!canSend}
                  onClick={triggerSend}
                  whileTap={canSend && !prefersReducedMotion ? { scale: 0.95 } : undefined}
                  aria-label={submitAriaLabel}
                  className={`inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all sm:w-auto whitespace-nowrap ${
                    canSend
                      ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-md hover:brightness-110'
                      : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
                  }`}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Working...</span>
                    </>
                  ) : (
                    <>
                      <span>{submitTooltip}</span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/15">
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </>
                  )}
                </motion.button>
              </TooltipPrimitive.Trigger>
              <TooltipPrimitive.Portal>
                <TooltipPrimitive.Content
                  side="top"
                  sideOffset={8}
                  className="z-50 rounded-lg border border-white/15 bg-[#16112b] px-3 py-1.5 text-xs font-medium text-white shadow-xl"
                >
                  {submitTooltip}
                </TooltipPrimitive.Content>
              </TooltipPrimitive.Portal>
            </TooltipPrimitive.Root>
          </div>
        </div>
      </div>
    </TooltipPrimitive.Provider>
  );
}
