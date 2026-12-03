import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  buildOfflineFallbackEvaluation,
  countPromptMetrics,
  evaluatePromptPipeline,
  generateChallenge,
  getServerGeminiApiKey,
  runSandboxPrompt,
} from './lib/ai/engine.ts';
import {
  FALLBACK_CHALLENGES,
  TRACKS,
  type ChallengeLevel,
  type TrackId,
} from './src/data/tracksAndChallenges.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;

interface ChallengeRequestBody {
  trackId?: string;
  level?: number;
  recentTitles?: string[];
}

interface EvaluateRequestBody {
  promptText?: string;
  challenge?: {
    id?: string;
    trackId?: string;
    level?: number;
    title?: string;
    goal?: string;
    rules?: string[];
    skill?: string;
    exampleStrongPrompt?: string;
  };
}

interface SandboxRequestBody {
  promptText?: string;
}

const VALID_TRACK_IDS = new Set<string>(TRACKS.map((t) => t.id));

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(getServerGeminiApiKey());
    res.json({
      ok: true,
      status: 'ok',
      hasKey,
    });
  });

  app.post('/api/challenge', async (req, res) => {
    try {
      const body = (req.body || {}) as ChallengeRequestBody;
      const trackId: TrackId =
        typeof body.trackId === 'string' && VALID_TRACK_IDS.has(body.trackId)
          ? (body.trackId as TrackId)
          : 'basics';
      const rawLevel = Number(body.level);
      const level: ChallengeLevel =
        rawLevel === 1 || rawLevel === 2 || rawLevel === 3 || rawLevel === 4 ? rawLevel : 1;
      const recentTitles = Array.isArray(body.recentTitles)
        ? body.recentTitles.filter((t): t is string => typeof t === 'string').slice(0, 20)
        : [];

      const result = await generateChallenge(trackId, level, recentTitles);
      res.status(200).json(result);
    } catch (err) {
      console.error('[POST /api/challenge] Unexpected handler error:', err);
      const notice =
        'Loaded a hand-crafted mission from our built-in 20-challenge bank.';
      res.status(200).json({
        challenge: FALLBACK_CHALLENGES[0],
        source: 'fallback',
        fallbackUsed: true,
        notice,
        message: notice,
      });
    }
  });

  app.post('/api/evaluate', async (req, res) => {
    const body = (req.body || {}) as EvaluateRequestBody;
    const rawPrompt = typeof body.promptText === 'string' ? body.promptText : '';
    const trimmedPrompt = rawPrompt.trim().slice(0, 2000);

    const rawChallenge = body.challenge || {};
    const trackId: TrackId =
      typeof rawChallenge.trackId === 'string' && VALID_TRACK_IDS.has(rawChallenge.trackId)
        ? (rawChallenge.trackId as TrackId)
        : 'basics';
    const rawLevel = Number(rawChallenge.level);
    const level: ChallengeLevel =
      rawLevel === 1 || rawLevel === 2 || rawLevel === 3 || rawLevel === 4 ? rawLevel : 1;

    const challengeContext = {
      id: typeof rawChallenge.id === 'string' && rawChallenge.id ? rawChallenge.id : 'custom',
      trackId,
      level,
      title:
        typeof rawChallenge.title === 'string' && rawChallenge.title
          ? rawChallenge.title
          : 'Prompt Practice Mission',
      goal:
        typeof rawChallenge.goal === 'string' && rawChallenge.goal
          ? rawChallenge.goal
          : 'Write a clear, structured prompt for the task.',
      rules: Array.isArray(rawChallenge.rules)
        ? rawChallenge.rules.filter((r): r is string => typeof r === 'string').slice(0, 6)
        : ['Be specific about audience and goal', 'Specify format or constraints'],
      skill:
        typeof rawChallenge.skill === 'string' && rawChallenge.skill
          ? rawChallenge.skill
          : 'Prompt Clarity',
      exampleStrongPrompt:
        typeof rawChallenge.exampleStrongPrompt === 'string'
          ? rawChallenge.exampleStrongPrompt
          : undefined,
    };

    try {
      const evaluation = await evaluatePromptPipeline(trimmedPrompt, challengeContext);
      res.status(200).json(evaluation);
    } catch (err) {
      console.error('[POST /api/evaluate] Unexpected handler error:', err);
      const metrics = countPromptMetrics(trimmedPrompt);
      res
        .status(200)
        .json(
          buildOfflineFallbackEvaluation(
            trimmedPrompt,
            challengeContext,
            metrics,
            'Evaluation service encountered an unexpected error'
          )
        );
    }
  });

  app.post('/api/sandbox', async (req, res) => {
    const body = (req.body || {}) as SandboxRequestBody;
    const promptText = typeof body.promptText === 'string' ? body.promptText.trim().slice(0, 2000) : '';

    if (!promptText) {
      res.status(200).json({
        aiOutput: 'Write or paste a prompt first, then run it to see a live AI response.',
        promptStrengthScore: 0,
        tips: ['Click a prompt block chip such as Role or Context to get started quickly.'],
        fallbackUsed: true,
        notice: 'Prompt input was empty.',
      });
      return;
    }

    try {
      const data = await runSandboxPrompt(promptText);
      res.status(200).json(data);
    } catch (err) {
      console.error('[POST /api/sandbox] Unexpected handler error:', err);
      res.status(200).json({
        aiOutput: 'Sandbox could not reach Gemini right now—try again in a moment.',
        promptStrengthScore: 50,
        tips: ['Add a clear Role and Format constraint so AI gives a focused response.'],
        fallbackUsed: true,
        notice: 'Sandbox switched to offline mode after an unexpected server error.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Prompt Gym server running at http://0.0.0.0:${PORT}`);
  });
}

createApp();
