import { ThinkingLevel } from '@google/genai';

export interface RoleModelConfig {
  id: string;
  label: string;
  model: string;
  fallbackModels: readonly string[];
  thinkingLevel?: ThinkingLevel;
  seed?: number;
  description: string;
}

/**
 * Single source of truth for all Gemini models used by Prompt Gym.
 * Uses Free-Tier compatible models (`gemini-3.1-flash-lite` and `gemini-4-hydrogen`)
 * with automatic fallback across models on any failure, timeout, or quota limit.
 */
export const AI_MODELS = {
  questionMaker: {
    id: 'questionMaker',
    label: 'Question Maker',
    model: 'gemini-3.1-flash-lite',
    fallbackModels: ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
    description:
      'Fast Free-Tier Gemini model for generating fresh Indian-college prompt challenges.',
  },
  runner: {
    id: 'runner',
    label: 'Runner',
    model: 'gemini-3.1-flash-lite',
    fallbackModels: ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
    description:
      'Fast Free-Tier Gemini model that executes only the learner prompt or improved prompt.',
  },
  judge: {
    id: 'judge',
    label: 'Judge',
    model: 'gemini-4-hydrogen',
    fallbackModels: ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
    thinkingLevel: ThinkingLevel.LOW,
    seed: 42,
    description:
      'Gemini 4 Hydrogen configured for low-latency consistent rubric scoring, with fallback to Flash Lite.',
  },
  coach: {
    id: 'coach',
    label: 'Coach',
    model: 'gemini-4-hydrogen',
    fallbackModels: ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
    thinkingLevel: ThinkingLevel.LOW,
    description:
      'Gemini 4 Hydrogen configured to rewrite prompts and explain improvements, with fallback to Flash Lite.',
  },
} as const satisfies Record<string, RoleModelConfig>;
