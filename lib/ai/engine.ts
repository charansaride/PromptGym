import { GoogleGenAI, Type, type Schema } from '@google/genai';
import { AI_MODELS, type RoleModelConfig } from './models.ts';
import {
  findFallbackChallenge,
  LEVEL_LABELS,
  TRACKS,
  type ChallengeLevel,
  type GymChallenge,
  type TrackId,
} from '../../src/data/tracksAndChallenges.ts';

const INDIAN_COLLEGE_SEEDS = [
  'explaining UPI Lite or RuPay credit cards to a first-time user',
  'building a 4-day end-semester revision sprint for Engineering Mathematics or DBMS',
  'organizing an inter-college coding hackathon or tech fest with a ₹50,000 budget',
  'writing a cold message to a Bengaluru or Hyderabad startup founder for a summer internship',
  'comparing campus hostel mess vs nearby PG accommodation in Pune, Kota, or Chennai',
  'creating a study plan balancing GATE/CAT prep with final-year B.Tech project deadlines',
  'drafting a polite email to a college professor requesting a Letter of Recommendation (LOR)',
  'cleaning up chaotic WhatsApp club announcements into uniform event schedules',
  'debugging Python or JavaScript code for a campus canteen pre-order app',
  'validating Indian vehicle plates, PIN codes, or +91 phone numbers in a web form',
  'protecting student Aadhaar, roll numbers, and phone numbers before pasting resumes into AI',
  'designing an anti-cheat Socratic coding tutor for first-year C/Python lab assignments',
  'hardening a college hostel helpdesk or admission FAQ chatbot against prompt injection',
  'checking unit economics of a college campus midnight Maggi/chai delivery startup',
  'structuring a GitHub README for a Smart India Hackathon (SIH) prototype',
  'converting messy NPTEL lecture notes into active-recall exam flashcards',
];

export interface PromptMetrics {
  wordCount: number;
  sentenceCount: number;
  lineCount: number;
}

export interface JudgeResult {
  clarity: number;
  context: number;
  constraints: number;
  format: number;
  goalFit: number;
  total: number;
  passed: boolean;
  wordCount: number;
  sentenceCount: number;
  lineCount: number;
  feedback: string;
  tip: string;
}

export interface CoachResult {
  improvedPrompt: string;
  whatChanged: string[];
  whyItWorks: string;
}

export interface EvaluationResponsePayload {
  judge: JudgeResult;
  coach: CoachResult;
  learnerOutput: string;
  coachOutput: string;
  fallbackUsed: boolean;
  notice?: string;
  fallbackMessage?: string;
}

export interface ChallengeResponsePayload {
  challenge: GymChallenge;
  source: 'ai' | 'fallback';
  fallbackUsed: boolean;
  notice?: string;
  message?: string;
}

export interface SandboxResponsePayload {
  aiOutput: string;
  promptStrengthScore: number;
  tips: string[];
  fallbackUsed: boolean;
  notice?: string;
}

export function getServerGeminiApiKey(): string | null {
  const raw = (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return raw;
}

function getAiClient(): GoogleGenAI {
  const apiKey = getServerGeminiApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY / API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function countPromptMetrics(promptText: string): PromptMetrics {
  const trimmed = promptText.trim();
  if (!trimmed) {
    return { wordCount: 0, sentenceCount: 0, lineCount: 0 };
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  const lines = trimmed.split(/\r?\n/).filter((line) => line.trim().length > 0);
  const sentences = trimmed
    .split(/[.!?।]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  return {
    wordCount: words.length,
    sentenceCount: Math.max(1, sentences.length),
    lineCount: Math.max(1, lines.length),
  };
}

function buildModelConfig(
  role: RoleModelConfig,
  modelName: string,
  extras: {
    systemInstruction?: string;
    responseMimeType?: string;
    responseSchema?: Schema;
  } = {},
  minimalMode = false
): Record<string, unknown> {
  const config: Record<string, unknown> = {};
  if (extras.systemInstruction) config.systemInstruction = extras.systemInstruction;
  if (extras.responseMimeType) config.responseMimeType = extras.responseMimeType;
  if (extras.responseSchema) config.responseSchema = extras.responseSchema;

  // In minimalMode, omit optional params (thinkingConfig/seed) in case a model rejects them.
  if (!minimalMode && modelName.startsWith('gemini-4-')) {
    if (role.thinkingLevel) {
      config.thinkingConfig = { thinkingLevel: role.thinkingLevel };
    }
    if (typeof role.seed === 'number') {
      config.seed = role.seed;
    }
  }
  return config;
}

function getErrorText(err: unknown): string {
  if (err instanceof Error) return err.message;
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

// Short in-memory cooldown map so failing/quota-exhausted models are skipped temporarily
const modelCooldownUntil = new Map<string, number>();
const QUOTA_COOLDOWN_MS = 5 * 60 * 1000;
const MODEL_CALL_TIMEOUT_MS = 20_000;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`));
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function isModelOrParamError(err: unknown): {
  isParamIssue: boolean;
  isModelUnavailable: boolean;
  isQuotaExceeded: boolean;
  isAuthKeyError: boolean;
} {
  const msg = getErrorText(err).toLowerCase();
  const isAuthKeyError =
    msg.includes('api key not valid') ||
    msg.includes('api_key_invalid') ||
    msg.includes('not configured');
  const isParamIssue =
    msg.includes('temperature') ||
    msg.includes('thinkingconfig') ||
    msg.includes('thinkinglevel') ||
    msg.includes('seed') ||
    msg.includes('unknown name') ||
    msg.includes('invalid argument') ||
    msg.includes('400');
  const isQuotaExceeded =
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota');
  const isModelUnavailable =
    !isAuthKeyError &&
    (isQuotaExceeded ||
      msg.includes('404') ||
      msg.includes('403') ||
      msg.includes('500') ||
      msg.includes('502') ||
      msg.includes('503') ||
      msg.includes('504') ||
      msg.includes('unavailable') ||
      msg.includes('timed out') ||
      msg.includes('deadline') ||
      msg.includes('empty') ||
      msg.includes('not_found') ||
      msg.includes('not found') ||
      msg.includes('permission_denied') ||
      msg.includes('permission denied') ||
      msg.includes('not supported'));
  return { isParamIssue, isModelUnavailable, isQuotaExceeded, isAuthKeyError };
}

function getActiveCandidateModels(role: RoleModelConfig): string[] {
  const allCandidates = Array.from(new Set([role.model, ...role.fallbackModels]));
  const now = Date.now();
  const active = allCandidates.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);
  return active.length > 0 ? active : allCandidates;
}

/**
 * Calls ai.models.generateContent for a specific model, stripping rejected params if needed.
 */
async function callSingleModel(
  ai: GoogleGenAI,
  role: RoleModelConfig,
  modelName: string,
  contents: string,
  extras: {
    systemInstruction?: string;
    responseMimeType?: string;
    responseSchema?: Schema;
  } = {}
): Promise<string> {
  try {
    const response = await withTimeout(
      ai.models.generateContent({
        model: modelName,
        contents,
        config: buildModelConfig(role, modelName, extras, false),
      }),
      MODEL_CALL_TIMEOUT_MS,
      `${role.label} (${modelName})`
    );
    const text = (response.text ?? '').trim();
    if (!text) {
      throw new Error(`${role.label} (${modelName}) returned an empty response.`);
    }
    return text;
  } catch (err) {
    const { isParamIssue, isModelUnavailable, isQuotaExceeded, isAuthKeyError } =
      isModelOrParamError(err);

    if (isQuotaExceeded) {
      modelCooldownUntil.set(modelName, Date.now() + QUOTA_COOLDOWN_MS);
    }

    if (isParamIssue && !isAuthKeyError && !isModelUnavailable) {
      const minimalConfig = buildModelConfig(role, modelName, extras, true);
      const retryRes = await withTimeout(
        ai.models.generateContent({
          model: modelName,
          contents,
          config: minimalConfig,
        }),
        MODEL_CALL_TIMEOUT_MS,
        `${role.label} (${modelName} minimal)`
      );
      const retryText = (retryRes.text ?? '').trim();
      if (!retryText) {
        throw new Error(`${role.label} (${modelName}) returned an empty response.`);
      }
      return retryText;
    }

    throw err;
  }
}

/**
 * Calls ai.models.generateContent with automatic model fallback across `role.fallbackModels`.
 */
async function generateContentResilient(
  ai: GoogleGenAI,
  role: RoleModelConfig,
  contents: string,
  extras: {
    systemInstruction?: string;
    responseMimeType?: string;
    responseSchema?: Schema;
  } = {}
): Promise<string> {
  const candidateModels = getActiveCandidateModels(role);
  let lastError: unknown;

  for (const modelName of candidateModels) {
    try {
      return await callSingleModel(ai, role, modelName, contents, extras);
    } catch (err) {
      lastError = err;
      const { isAuthKeyError } = isModelOrParamError(err);
      if (isAuthKeyError) {
        throw err;
      }
      console.warn(
        `[${role.label}] Model "${modelName}" failed (${getErrorText(err).slice(0, 140)}), trying next model...`
      );
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`${role.label} failed across all candidate models.`);
}

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

async function generateValidatedJson<T>(
  ai: GoogleGenAI,
  role: RoleModelConfig,
  contents: string,
  systemInstruction: string,
  responseSchema: Schema,
  validate: (obj: unknown) => obj is T
): Promise<T> {
  const candidateModels = getActiveCandidateModels(role);
  let lastError: unknown;

  for (const modelName of candidateModels) {
    // Allow 1 JSON retry only if the model returned non-JSON or schema mismatch (not API error).
    for (let jsonAttempt = 0; jsonAttempt < 2; jsonAttempt++) {
      const promptToSend =
        jsonAttempt === 0
          ? contents
          : `${contents}\n\nIMPORTANT: Return strictly valid JSON matching all required fields with non-empty values.`;

      let rawText: string;
      try {
        rawText = await callSingleModel(ai, role, modelName, promptToSend, {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
        });
      } catch (apiErr) {
        lastError = apiErr;
        const { isAuthKeyError } = isModelOrParamError(apiErr);
        if (isAuthKeyError) throw apiErr;
        console.warn(
          `[${role.label}] API call on "${modelName}" failed (${getErrorText(apiErr).slice(0, 140)}), moving to fallback model...`
        );
        break; // Move directly to next model instead of retrying failed API call
      }

      try {
        const text = stripMarkdownFences(rawText);
        const parsed: unknown = JSON.parse(text);
        if (!validate(parsed)) {
          throw new Error(`${role.label} JSON failed schema validation.`);
        }
        return parsed;
      } catch (parseErr) {
        lastError = parseErr;
        console.warn(
          `[${role.label}] Invalid JSON from "${modelName}" (attempt ${jsonAttempt + 1}): ${getErrorText(parseErr).slice(0, 120)}`
        );
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error(`${role.label} failed across all models.`);
}

async function runPromptOnly(ai: GoogleGenAI, promptText: string): Promise<string> {
  return generateContentResilient(ai, AI_MODELS.runner, promptText);
}

function clamp(n: unknown, min: number, max: number): number {
  const num = typeof n === 'number' && Number.isFinite(n) ? Math.round(n) : min;
  return Math.max(min, Math.min(max, num));
}

function isNonEmptyString(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

function isStringArray(val: unknown, minLen = 1): val is string[] {
  return (
    Array.isArray(val) &&
    val.length >= minLen &&
    val.every((item) => typeof item === 'string' && item.trim().length > 0)
  );
}

function formatFriendlyFallbackReason(err: unknown): string {
  const raw = getErrorText(err);
  const lower = raw.toLowerCase();
  if (
    lower.includes('not configured') ||
    lower.includes('api_key') ||
    lower.includes('api key')
  ) {
    return 'Gemini API key is missing or invalid';
  }
  if (lower.includes('429') || lower.includes('quota') || lower.includes('resource_exhausted')) {
    return 'Gemini Free Tier daily request quota reached (you can switch to a billing-enabled key in Settings > Secrets for higher limits)';
  }
  if (
    lower.includes('404') ||
    lower.includes('403') ||
    lower.includes('permission') ||
    lower.includes('access_denied')
  ) {
    return 'Gemini model access is currently unavailable';
  }
  return 'Gemini AI is temporarily unavailable';
}

// ============================================================================
// 1. QUESTION MAKER (POST /api/challenge)
// ============================================================================
interface RawGeneratedChallenge {
  title: string;
  goal: string;
  rules: string[];
  hint: string;
  hintHi: string;
  hintTe: string;
  exampleStrongPrompt: string;
  demoPrompt: string;
  skill: string;
}

function validateGeneratedChallenge(obj: unknown): obj is RawGeneratedChallenge {
  if (!obj || typeof obj !== 'object') return false;
  const r = obj as Record<string, unknown>;
  return (
    isNonEmptyString(r.title) &&
    isNonEmptyString(r.goal) &&
    isStringArray(r.rules, 3) &&
    r.rules.length <= 5 &&
    isNonEmptyString(r.hint) &&
    isNonEmptyString(r.hintHi) &&
    isNonEmptyString(r.hintTe) &&
    isNonEmptyString(r.exampleStrongPrompt) &&
    isNonEmptyString(r.demoPrompt) &&
    isNonEmptyString(r.skill)
  );
}

export async function generateChallenge(
  trackId: TrackId,
  level: ChallengeLevel,
  recentTitles: string[] = []
): Promise<ChallengeResponsePayload> {
  const track = TRACKS.find((t) => t.id === trackId) || TRACKS[0];
  const safeLevel: ChallengeLevel = [1, 2, 3, 4].includes(level) ? level : 1;

  try {
    const ai = getAiClient();
    const seedA = INDIAN_COLLEGE_SEEDS[Math.floor(Math.random() * INDIAN_COLLEGE_SEEDS.length)];
    const seedB = INDIAN_COLLEGE_SEEDS[Math.floor(Math.random() * INDIAN_COLLEGE_SEEDS.length)];
    const avoidList = recentTitles.slice(0, 12).join(' | ');

    const systemInstruction = `You are the Question Maker for "Prompt Gym", an encouraging AI prompt-engineering learning game for college students and beginners in India.
Create ONE fresh, practical prompt-writing challenge for the specified Track and Difficulty Level.
Requirements:
- Ground it in realistic Indian college life (hostels, semester exams, placements, hackathons, UPI/budgeting, coding labs, college fests, internships).
- Difficulty calibration:
  * Level 1 (Easy): 3 simple rules, friendly everyday task.
  * Level 2 (Medium): 3 rules requiring specific context, tone, or structure.
  * Level 3 (Hard): 3-4 rules with clear constraints, edge cases, or formatting.
  * Level 4 (Boss): 4 demanding rules combining multi-step reasoning, strict output, or safety defense.
- Provide hints in 3 languages: English (hint), natural Hindi in Devanagari (hintHi), and natural Telugu in Telugu script (hintTe).
- Provide a weak 4-8 word starter in demoPrompt and a crisp model answer in exampleStrongPrompt.
- Never repeat any title from the recent titles list.`;

    const contents = `Track: ${track.name} (${track.subtitle})
Focus Skills: ${track.focusSkills}
Difficulty: ${LEVEL_LABELS[safeLevel]}
Random Scenario Inspiration (pick one or blend creatively): ${seedA}; ${seedB}
Recent Challenge Titles to AVOID repeating: ${avoidList || 'None'}`;

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        skill: { type: Type.STRING },
        goal: { type: Type.STRING },
        rules: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        hint: { type: Type.STRING },
        hintHi: { type: Type.STRING },
        hintTe: { type: Type.STRING },
        exampleStrongPrompt: { type: Type.STRING },
        demoPrompt: { type: Type.STRING },
      },
      required: [
        'title',
        'skill',
        'goal',
        'rules',
        'hint',
        'hintHi',
        'hintTe',
        'exampleStrongPrompt',
        'demoPrompt',
      ],
    };

    const generated = await generateValidatedJson(
      ai,
      AI_MODELS.questionMaker,
      contents,
      systemInstruction,
      schema,
      validateGeneratedChallenge
    );

    const idSlug = `ai-${track.id}-${safeLevel}-${Date.now().toString(36)}`;
    const challenge: GymChallenge = {
      id: idSlug,
      trackId: track.id,
      level: safeLevel,
      skill: generated.skill.trim().slice(0, 60),
      title: generated.title.trim().slice(0, 100),
      goal: generated.goal.trim().slice(0, 400),
      rules: generated.rules.slice(0, 4).map((r) => r.trim().slice(0, 180)),
      hint: generated.hint.trim().slice(0, 350),
      hintHi: generated.hintHi.trim().slice(0, 350),
      hintTe: generated.hintTe.trim().slice(0, 350),
      exampleStrongPrompt: generated.exampleStrongPrompt.trim().slice(0, 1000),
      demoPrompt: generated.demoPrompt.trim().slice(0, 200),
    };

    return { challenge, source: 'ai', fallbackUsed: false };
  } catch (err) {
    const friendly = formatFriendlyFallbackReason(err);
    console.warn(`[POST /api/challenge] Using 20-challenge fallback (${friendly}).`);
    const fallback = findFallbackChallenge(track.id, safeLevel, recentTitles);
    const notice = `${friendly} — loaded a hand-crafted mission from our built-in 20-challenge bank.`;
    return {
      challenge: fallback,
      source: 'fallback',
      fallbackUsed: true,
      notice,
      message: notice,
    };
  }
}

// ============================================================================
// 2. EVALUATE PIPELINE (Runner -> Judge -> Coach -> Coach Runner)
// ============================================================================
interface RawJudgeResponse {
  clarity: number;
  context: number;
  constraints: number;
  format: number;
  goalFit: number;
  feedback: string;
  tip: string;
}

interface RawCoachResponse {
  improvedPrompt: string;
  whatChanged: string[];
  whyItWorks: string;
}

function validateJudgeResponse(obj: unknown): obj is RawJudgeResponse {
  if (!obj || typeof obj !== 'object') return false;
  const r = obj as Record<string, unknown>;
  return (
    typeof r.clarity === 'number' &&
    typeof r.context === 'number' &&
    typeof r.constraints === 'number' &&
    typeof r.format === 'number' &&
    typeof r.goalFit === 'number' &&
    isNonEmptyString(r.feedback) &&
    isNonEmptyString(r.tip)
  );
}

function validateCoachResponse(obj: unknown): obj is RawCoachResponse {
  if (!obj || typeof obj !== 'object') return false;
  const r = obj as Record<string, unknown>;
  return (
    isNonEmptyString(r.improvedPrompt) &&
    isStringArray(r.whatChanged, 2) &&
    isNonEmptyString(r.whyItWorks)
  );
}

export interface EvaluateChallengeContext {
  id: string;
  trackId: TrackId;
  level: ChallengeLevel;
  title: string;
  goal: string;
  rules: string[];
  skill: string;
  exampleStrongPrompt?: string;
}

export function buildOfflineFallbackEvaluation(
  promptText: string,
  challenge: EvaluateChallengeContext,
  metrics: PromptMetrics,
  friendlyReason: string
): EvaluationResponsePayload {
  const lower = promptText.toLowerCase();
  const hasLength = metrics.wordCount >= 18;
  const hasDetail = metrics.wordCount >= 32;
  const hasContext = /(student|college|b\.?tech|intern|grandma|beginner|act as|you are|for a|audience|context:)/i.test(lower);
  const hasConstraints = /(under|words|lines|bullet|table|json|only|avoid|never|max|minutes|steps|scale|constraints?:|exactly)/i.test(lower);
  const hasFormat = /(list|table|json|bullet|step|paragraph|section|format|columns|points)/i.test(lower);

  const clarity = metrics.wordCount === 0 ? 0 : hasLength ? (hasDetail ? 16 : 13) : 8;
  const context = metrics.wordCount === 0 ? 0 : hasContext ? 16 : 7;
  const constraints = metrics.wordCount === 0 ? 0 : hasConstraints ? 16 : 7;
  const format = metrics.wordCount === 0 ? 0 : hasFormat ? 15 : 8;
  const goalFit = metrics.wordCount === 0 ? 0 : hasLength && (hasContext || hasConstraints) ? 15 : 9;
  const total = clarity + context + constraints + format + goalFit;

  const improvedPrompt =
    challenge.exampleStrongPrompt ||
    `Act as an expert guide. ${challenge.goal} Follow these rules: ${challenge.rules.join('; ')}. Keep the output clear and structured.`;

  const notice = `${friendlyReason} — switched to the offline rubric evaluator and built-in Coach example so you can keep practicing without interruption.`;

  return {
    judge: {
      clarity,
      context,
      constraints,
      format,
      goalFit,
      total,
      passed: total >= 70,
      wordCount: metrics.wordCount,
      sentenceCount: metrics.sentenceCount,
      lineCount: metrics.lineCount,
      feedback:
        metrics.wordCount === 0
          ? 'Your prompt is empty—use the prompt blocks above to add a role, context, and output format.'
          : total >= 70
          ? 'Solid structure! Your prompt includes clear direction and useful constraints for this mission.'
          : 'Good start—your prompt is a bit short or missing explicit context, format, or guardrails from the mission rules.',
      tip: !hasContext
        ? 'Add who the audience is or assign AI a clear role in your first sentence.'
        : !hasConstraints
        ? 'Add a specific word count, tone rule, or output format like bullets, table, or JSON.'
        : 'Double-check every bullet in the Rules Checklist and address each explicitly.',
    },
    coach: {
      improvedPrompt,
      whatChanged: [
        'Defined an explicit role and target audience upfront.',
        'Added concrete output format and length guardrails.',
        'Covered every mission rule unambiguously.',
      ],
      whyItWorks:
        'Giving AI the exact reader, tone, and structure removes guesswork so the first reply is immediately usable.',
    },
    learnerOutput:
      metrics.wordCount === 0
        ? 'No prompt submitted yet.'
        : `Offline preview for your ${metrics.wordCount}-word prompt:\n• Goal detected: ${challenge.title}\n• Tip: Compare your prompt side-by-side with the Coach example on the right.`,
    coachOutput:
      'Built-in Coach preview: Structured prompts with clear Role, Context, Format, and Constraints consistently earn 80+ rubric scores and produce cleaner, copy-paste-ready AI replies.',
    fallbackUsed: true,
    notice,
    fallbackMessage: notice,
  };
}

export async function evaluatePromptPipeline(
  rawPrompt: string,
  challenge: EvaluateChallengeContext
): Promise<EvaluationResponsePayload> {
  const promptText = rawPrompt.trim();
  const metrics = countPromptMetrics(promptText);

  if (!promptText) {
    return buildOfflineFallbackEvaluation(
      '',
      challenge,
      { wordCount: 0, sentenceCount: 0, lineCount: 0 },
      'Prompt input was empty'
    );
  }

  try {
    const ai = getAiClient();

    const judgeSystem = `You are the impartial Judge for "Prompt Gym", scoring a college student's prompt against a mission's goal and rules.
Score each of the 5 criteria strictly from 0 to 20:
- clarity (0-20): Is the ask clear and unambiguous?
- context (0-20): Did the learner provide audience, role, or realistic background context?
- constraints (0-20): Did they include helpful boundaries (length, tone, exclusions, edge cases)?
- format (0-20): Did they specify how the output should look (bullets, table, JSON, steps)?
- goalFit (0-20): How well does the prompt satisfy ALL listed mission rules?

Calibration guide:
- Very short 1-line vague prompt (<8 words): total around 20-45.
- Decent beginner prompt covering 1-2 rules: total around 55-68.
- Solid prompt covering most rules with context & format: total 72-86.
- Exceptional prompt covering every rule cleanly: total 88-98.
Provide 1-2 encouraging sentences in "feedback" and 1 high-impact next step in "tip".`;

    const judgeContents = `Mission Title: ${challenge.title}
Skill Focus: ${challenge.skill}
Mission Goal: ${challenge.goal}
Mission Rules:
${challenge.rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}

Verified Prompt Measurements: ${metrics.wordCount} words, ${metrics.sentenceCount} sentences, ${metrics.lineCount} lines.

Learner's Prompt:
"""
${promptText}
"""`;

    const judgeSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        clarity: { type: Type.INTEGER },
        context: { type: Type.INTEGER },
        constraints: { type: Type.INTEGER },
        format: { type: Type.INTEGER },
        goalFit: { type: Type.INTEGER },
        feedback: { type: Type.STRING },
        tip: { type: Type.STRING },
      },
      required: ['clarity', 'context', 'constraints', 'format', 'goalFit', 'feedback', 'tip'],
    };

    const coachSystem = `You are the encouraging Prompt Coach for "Prompt Gym".
Rewrite the learner's prompt into a noticeably stronger prompt that satisfies the mission goal and every rule while preserving the learner's intent.
Keep the rewritten prompt practical and concise (under 140 words).
Return:
- improvedPrompt: the upgraded prompt text
- whatChanged: 2 to 3 crisp bullet strings explaining exact edits made
- whyItWorks: 1-2 sentences explaining why these changes make AI output much better.`;

    const coachContents = `Mission Title: ${challenge.title}
Mission Goal: ${challenge.goal}
Mission Rules:
${challenge.rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}

Learner's Original Prompt:
"""
${promptText}
"""`;

    const coachSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        improvedPrompt: { type: Type.STRING },
        whatChanged: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        whyItWorks: { type: Type.STRING },
      },
      required: ['improvedPrompt', 'whatChanged', 'whyItWorks'],
    };

    // Run Runner (learner prompt), Judge, and Coach in parallel
    const [learnerOutput, rawJudge, rawCoach] = await Promise.all([
      runPromptOnly(ai, promptText),
      generateValidatedJson(
        ai,
        AI_MODELS.judge,
        judgeContents,
        judgeSystem,
        judgeSchema,
        validateJudgeResponse
      ),
      generateValidatedJson(
        ai,
        AI_MODELS.coach,
        coachContents,
        coachSystem,
        coachSchema,
        validateCoachResponse
      ),
    ]);

    // Run Coach's improved prompt through Runner so both outputs appear side by side
    const coachOutput = await runPromptOnly(ai, rawCoach.improvedPrompt.trim());

    const clarity = clamp(rawJudge.clarity, 0, 20);
    const context = clamp(rawJudge.context, 0, 20);
    const constraints = clamp(rawJudge.constraints, 0, 20);
    const format = clamp(rawJudge.format, 0, 20);
    const goalFit = clamp(rawJudge.goalFit, 0, 20);
    const total = clarity + context + constraints + format + goalFit;

    return {
      judge: {
        clarity,
        context,
        constraints,
        format,
        goalFit,
        total,
        passed: total >= 70,
        wordCount: metrics.wordCount,
        sentenceCount: metrics.sentenceCount,
        lineCount: metrics.lineCount,
        feedback: rawJudge.feedback.trim().slice(0, 500),
        tip: rawJudge.tip.trim().slice(0, 400),
      },
      coach: {
        improvedPrompt: rawCoach.improvedPrompt.trim().slice(0, 1500),
        whatChanged: rawCoach.whatChanged.slice(0, 4).map((item) => item.trim()),
        whyItWorks: rawCoach.whyItWorks.trim().slice(0, 500),
      },
      learnerOutput: learnerOutput.slice(0, 2500),
      coachOutput: coachOutput.slice(0, 2500),
      fallbackUsed: false,
    };
  } catch (err) {
    const friendly = formatFriendlyFallbackReason(err);
    console.warn(`[POST /api/evaluate] Using offline rubric evaluator (${friendly}).`);
    return buildOfflineFallbackEvaluation(promptText, challenge, metrics, friendly);
  }
}

export async function runSandboxPrompt(promptText: string): Promise<SandboxResponsePayload> {
  const trimmed = promptText.trim();
  const metrics = countPromptMetrics(trimmed);

  try {
    const ai = getAiClient();
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        aiOutput: { type: Type.STRING },
        promptStrengthScore: { type: Type.INTEGER },
        tips: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ['aiOutput', 'promptStrengthScore', 'tips'],
    };

    interface SandboxRaw {
      aiOutput: string;
      promptStrengthScore: number;
      tips: string[];
    }

    const validator = (obj: unknown): obj is SandboxRaw => {
      if (!obj || typeof obj !== 'object') return false;
      const r = obj as Record<string, unknown>;
      return (
        isNonEmptyString(r.aiOutput) &&
        typeof r.promptStrengthScore === 'number' &&
        isStringArray(r.tips, 1)
      );
    };

    const result = await generateValidatedJson(
      ai,
      AI_MODELS.coach,
      `User Prompt:\n"""\n${trimmed}\n"""`,
      `You are Prompt Gym's Sandbox Assistant.
1. Answer the user's prompt directly and helpfully (keep response concise unless more detail is requested).
2. Rate the prompt strength 0-100 and give 2 quick, actionable tips to make it stronger.`,
      schema,
      validator
    );

    return {
      aiOutput: result.aiOutput.trim(),
      promptStrengthScore: clamp(result.promptStrengthScore, 0, 100),
      tips: result.tips.slice(0, 3).map((t) => t.trim()),
      fallbackUsed: false,
    };
  } catch (err) {
    const friendly = formatFriendlyFallbackReason(err);
    console.warn(`[POST /api/sandbox] Using offline structure check (${friendly}).`);
    const hasRole = /\b(act as|you are|role:|mentor|tutor)\b/i.test(trimmed);
    const hasFormat = /\b(bullet|table|json|list|steps|format)\b/i.test(trimmed);
    const score = Math.min(90, 35 + (metrics.wordCount >= 15 ? 20 : 5) + (hasRole ? 15 : 0) + (hasFormat ? 15 : 0));

    return {
      aiOutput: `${friendly}, so Sandbox ran an offline structure check on your ${metrics.wordCount}-word prompt instead of a live reply.`,
      promptStrengthScore: score,
      tips: [
        hasRole
          ? 'Nice persona framing—try adding a specific word or bullet limit next.'
          : 'Click the Role chip to tell AI who to act as (for example, "Act as a senior Python tutor.").',
        hasFormat
          ? 'Great job specifying an output format—add an Example block if you want tighter style control.'
          : 'Click the Format chip to ask for bullet points, a Markdown table, or JSON.',
      ],
      fallbackUsed: true,
      notice: `${friendly} — showing offline prompt strength tips.`,
    };
  }
}
