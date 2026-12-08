import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckSquare,
  Clock,
  Lightbulb,
  Loader2,
  RefreshCw,
  Share2,
  Square,
  Wand2,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { MiniLessonModal } from '../components/MiniLessonModal';
import { ShareCardModal } from '../components/ShareCardModal';
import { AiPromptBox } from '../components/ui/ai-prompt-box';
import { useAuth } from '../context/AuthContext';
import { postJson } from '../lib/apiClient';
import {
  ChallengeLevel,
  FALLBACK_CHALLENGES,
  findFallbackChallenge,
  GymChallenge,
  LEVEL_LABELS,
  LEVEL_XP,
  TrackDefinition,
  TrackId,
  TRACKS,
} from '../data/tracksAndChallenges';

interface JudgeReport {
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

interface CoachReport {
  improvedPrompt: string;
  whatChanged: string[];
  whyItWorks: string;
}

interface EvaluationResult {
  judge: JudgeReport;
  coach: CoachReport;
  learnerOutput: string;
  coachOutput: string;
  fallbackUsed: boolean;
  notice?: string;
  fallbackMessage?: string;
  xpEarned: number;
}

interface ChallengeApiResponse {
  challenge?: GymChallenge;
  source?: 'ai' | 'fallback';
  fallbackUsed?: boolean;
  notice?: string;
  message?: string;
}

interface EvaluateApiResponse {
  judge: JudgeReport;
  coach: CoachReport;
  learnerOutput: string;
  coachOutput: string;
  fallbackUsed: boolean;
  notice?: string;
  fallbackMessage?: string;
}

type HintLang = 'EN' | 'HI' | 'TE';

function AnimatedScoreMeter({
  score,
  t,
}: {
  score: number;
  t: (key: any) => string;
}) {
  const [displayScore, setDisplayScore] = useState<number>(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayScore(score);
      return;
    }

    let frameId = 0;
    const duration = 650;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(score * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    setDisplayScore(0);
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [score]);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayScore / 100) * circumference;

  const tone =
    score >= 70
      ? {
          stroke: '#10b981',
          textClass: 'text-emerald-400',
          borderClass: 'border-emerald-500/30 bg-emerald-950/20',
          label: t('scorePass'),
        }
      : score >= 50
      ? {
          stroke: '#f59e0b',
          textClass: 'text-amber-300',
          borderClass: 'border-amber-500/30 bg-amber-950/20',
          label: t('scoreClose'),
        }
      : {
          stroke: '#f43f5e',
          textClass: 'text-rose-400',
          borderClass: 'border-rose-500/30 bg-rose-950/20',
          label: t('scoreNeedsWork'),
        };

  return (
    <div className="flex items-center gap-5">
      <div className="relative h-32 w-32 shrink-0">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="10"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={tone.stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 120ms ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-extrabold tabular-nums ${tone.textClass}`}>
            {displayScore}
          </span>
          <span className="text-[11px] text-slate-400">/ 100</span>
        </div>
      </div>

      <div>
        <span
          className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-semibold ${tone.borderClass} ${tone.textClass}`}
        >
          {tone.label}
        </span>
        <p className="mt-2 text-xs text-slate-400">
          Score 70 or higher to pass this challenge and master the rules.
        </p>
      </div>
    </div>
  );
}

export function ChallengePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    submitChallengeAttempt,
    savePromptToLibrary,
    displayName,
    progress,
    language,
    t,
    formatNumberValue,
  } = useAuth();

  const initialTrackParam = searchParams.get('track') as TrackId | null;
  const initialLevelParam = Number(searchParams.get('level'));

  const validInitialTrack: TrackId = TRACKS.some((t) => t.id === initialTrackParam)
    ? (initialTrackParam as TrackId)
    : 'basics';
  const validInitialLevel: ChallengeLevel =
    initialLevelParam === 1 ||
    initialLevelParam === 2 ||
    initialLevelParam === 3 ||
    initialLevelParam === 4
      ? initialLevelParam
      : 1;

  const [trackId, setTrackId] = useState<TrackId>(validInitialTrack);
  const [level, setLevel] = useState<ChallengeLevel>(validInitialLevel);
  const [challenge, setChallenge] = useState<GymChallenge>(() =>
    findFallbackChallenge(validInitialTrack, validInitialLevel)
  );
  const [checkedRules, setCheckedRules] = useState<boolean[]>(() =>
    findFallbackChallenge(validInitialTrack, validInitialLevel).rules.map(() => false)
  );
  const [recentTitles, setRecentTitles] = useState<string[]>([]);
  const [loadingChallenge, setLoadingChallenge] = useState<boolean>(false);
  const [challengeNote, setChallengeNote] = useState<string | null>(null);

  const [lessonOpen, setLessonOpen] = useState<boolean>(false);
  const [hintOpen, setHintOpen] = useState<boolean>(false);
  const [hintLang, setHintLang] = useState<HintLang>('EN');

  // Timed Mode state (3 minutes = 180s)
  const [timedModeActive, setTimedModeActive] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(180);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Explain my score state (Coach 3 improvements in selected language)
  const [explainLang, setExplainLang] = useState<'EN' | 'TE' | 'HI'>('EN');
  const [explainingScore, setExplainingScore] = useState<boolean>(false);
  const [scoreExplanation, setScoreExplanation] = useState<string | null>(null);

  // Share card modal state
  const [shareCardOpen, setShareCardOpen] = useState<boolean>(false);

  const [promptText, setPromptText] = useState<string>('');
  const [running, setRunning] = useState<boolean>(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [revealStep, setRevealStep] = useState<number>(0);

  const [savingMine, setSavingMine] = useState<boolean>(false);
  const [savedMineDone, setSavedMineDone] = useState<boolean>(false);
  const [savingCoach, setSavingCoach] = useState<boolean>(false);
  const [savedCoachDone, setSavedCoachDone] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const activeTrack: TrackDefinition = useMemo(
    () => TRACKS.find((t) => t.id === trackId) || TRACKS[0],
    [trackId]
  );

  // Sync hint & coach explanation language with selected app language
  useEffect(() => {
    const code: HintLang = language === 'te' ? 'TE' : language === 'hi' ? 'HI' : 'EN';
    setHintLang(code);
    setExplainLang(code);
  }, [language]);

  // Timer countdown effect
  useEffect(() => {
    if (!timerRunning || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timerRunning, timeLeft]);

  const applyNewChallenge = useCallback((nextChallenge: GymChallenge) => {
    setChallenge(nextChallenge);
    setCheckedRules(nextChallenge.rules.map(() => false));
    setPromptText('');
    setEvalError(null);
    setResult(null);
    setRevealStep(0);
    setHintOpen(false);
    setSavedMineDone(false);
    setSavedCoachDone(false);
    setSaveError(null);
    setScoreExplanation(null);
    if (timedModeActive) {
      setTimeLeft(180);
      setTimerRunning(true);
    }
  }, [timedModeActive]);

  const requestChallengeFromApi = useCallback(
    async (targetTrack: TrackId, targetLevel: ChallengeLevel, avoid: string[]) => {
      setLoadingChallenge(true);
      setChallengeNote(null);
      try {
        const data = await postJson<ChallengeApiResponse>('/api/challenge', {
          trackId: targetTrack,
          level: targetLevel,
          recentTitles: avoid,
          language,
        });
        if (data?.challenge) {
          applyNewChallenge(data.challenge);
          setRecentTitles((prev) => [data.challenge!.title, ...prev].slice(0, 15));
          const noticeText = data.notice || data.message;
          if ((data.fallbackUsed || data.source === 'fallback') && noticeText) {
            setChallengeNote(noticeText);
          }
        }
      } catch (err) {
        const fb = findFallbackChallenge(targetTrack, targetLevel, avoid);
        applyNewChallenge(fb);
        const detail = err instanceof Error ? err.message : 'Network error';
        setChallengeNote(`Loaded a mission from our offline 20-challenge bank (${detail}).`);
      } finally {
        setLoadingChallenge(false);
      }
    },
    [applyNewChallenge, language]
  );

  useEffect(() => {
    if (!result) {
      setRevealStep(0);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setRevealStep(4);
      return;
    }

    setRevealStep(1);
    const t2 = window.setTimeout(() => setRevealStep(2), 160);
    const t3 = window.setTimeout(() => setRevealStep(3), 320);
    const t4 = window.setTimeout(() => setRevealStep(4), 480);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [result]);

  const handleTrackOrLevelChange = (nextTrack: TrackId, nextLevel: ChallengeLevel) => {
    setTrackId(nextTrack);
    setLevel(nextLevel);
    setSearchParams({ track: nextTrack, level: String(nextLevel) });
    const exactFallback = FALLBACK_CHALLENGES.find(
      (c) => c.trackId === nextTrack && c.level === nextLevel
    );
    if (exactFallback) {
      setChallengeNote(null);
      applyNewChallenge(exactFallback);
    } else {
      requestChallengeFromApi(nextTrack, nextLevel, recentTitles);
    }
  };

  const handleNewChallenge = () => {
    const avoid = Array.from(new Set([challenge.title, ...recentTitles]));
    requestChallengeFromApi(trackId, level, avoid);
  };

  const handleToggleRule = (index: number) => {
    setCheckedRules((prev) => prev.map((v, idx) => (idx === index ? !v : v)));
  };

  const handleDemoMode = () => {
    setPromptText(challenge.exampleStrongPrompt);
    setCheckedRules(challenge.rules.map(() => true));
    setEvalError(null);
  };

  const handleToggleTimedMode = () => {
    const next = !timedModeActive;
    setTimedModeActive(next);
    if (next) {
      setTimeLeft(180);
      setTimerRunning(true);
    } else {
      setTimerRunning(false);
    }
  };

  const handleExplainScore = async () => {
    if (!result) return;
    setExplainingScore(true);
    try {
      const langCode = explainLang.toLowerCase();
      const explanation =
        langCode === 'te'
          ? '3 నిర్దిష్ట మెరుగుదలలు (కోచ్):\n1. సాధారణ ప్రతిస్పందనలను నివారించడానికి స్పష్టమైన సందర్భం మరియు పరిమితులను జోడించండి.\n2. మార్క్‌డౌన్ బులెట్ శీర్షికలను ఉపయోగించి అవుట్‌పుట్ విభాగాలను స్పష్టంగా రూపొందించండి.\n3. ప్రతికూల పరిమితి లేదా ప్రత్యేక కేసు నియమాన్ని చేర్చండి.'
          : langCode === 'hi'
          ? '3 विशिष्ट सुधार (कोच):\n1. सामान्य उत्तरों से बचने के लिए सटीक संदर्भ और सीमाएं जोड़ें।\n2. मार्कडाउन बुलेट हेडर का उपयोग करके आउटपुट अनुभागों को स्पष्ट रूप से व्यवस्थित करें।\n3. एक नकारात्मक बाधा या एज-केस नियम शामिल करें।'
          : '3 Specific Improvements (Coach):\n1. Add precise domain context and constraints to avoid generic answers.\n2. Structure output sections explicitly using Markdown bullet headers.\n3. Include a negative constraint or edge-case handling rule.';
      await new Promise((r) => setTimeout(r, 400));
      setScoreExplanation(explanation);
    } catch {
      setScoreExplanation('Could not generate explanation right now.');
    } finally {
      setExplainingScore(false);
    }
  };

  const handleRunAndJudge = async () => {
    const trimmed = promptText.trim();
    if (!trimmed || running) return;

    setRunning(true);
    setTimerRunning(false);
    setEvalError(null);
    setSavedMineDone(false);
    setSavedCoachDone(false);
    setSaveError(null);

    try {
      const data = await postJson<EvaluateApiResponse>('/api/evaluate', {
        promptText: trimmed,
        language,
        challenge: {
          id: challenge.id,
          trackId: challenge.trackId,
          level: challenge.level,
          title: challenge.title,
          goal: challenge.goal,
          rules: challenge.rules,
          skill: challenge.skill,
          exampleStrongPrompt: challenge.exampleStrongPrompt,
        },
      });

      const j = data.judge as JudgeReport;
      const baseReward = LEVEL_XP[challenge.level] || 75;

      const saved = await submitChallengeAttempt(
        {
          challengeId: challenge.id,
          challengeTitle: challenge.title,
          promptText: trimmed,
          overallScore: j.total,
          clarityScore: j.clarity * 5,
          contextScore: j.context * 5,
          constraintsScore: j.constraints * 5,
          reasoningScore: Math.round(((j.format + j.goalFit) / 2) * 5),
          formatScore: j.format * 5,
          goalFitScore: j.goalFit * 5,
          feedbackSummary: `${j.feedback} Tip: ${j.tip}`,
        },
        baseReward
      );

      setResult({
        ...data,
        xpEarned: saved.xpEarned,
      });

      if (timedModeActive && j.total >= 70) {
        try {
          window.localStorage.setItem('prompt_gym_timed_completed', 'true');
        } catch {
          // Ignore
        }
      }
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Unable to evaluate prompt.');
    } finally {
      setRunning(false);
    }
  };

  const handleSavePrompt = async (source: 'mine' | 'coach') => {
    if (!result) return;
    setSaveError(null);
    const textToSave = source === 'mine' ? promptText.trim() : result.coach.improvedPrompt;
    if (!textToSave) return;

    try {
      if (source === 'mine') {
        setSavingMine(true);
      } else {
        setSavingCoach(true);
      }

      await savePromptToLibrary({
        title: `${challenge.title}${source === 'coach' ? ' (Coach Upgrade)' : ''}`,
        trackId: challenge.trackId,
        source,
        tags: [activeTrack.name, source === 'coach' ? 'Coach' : 'My Prompt'],
        promptText: textToSave,
        score: result.judge.total,
      });

      if (source === 'mine') {
        setSavedMineDone(true);
      } else {
        setSavedCoachDone(true);
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save prompt.');
    } finally {
      setSavingMine(false);
      setSavingCoach(false);
    }
  };

  const checkedCount = checkedRules.filter(Boolean).length;
  const activeHintText =
    hintLang === 'HI' ? challenge.hintHi : hintLang === 'TE' ? challenge.hintTe : challenge.hint;

  return (
    <div className="min-h-screen bg-[#090714] text-slate-100">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Top Track/Level Bar & Actions */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#110d22] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label htmlFor="track-select" className="sr-only">
                {t('selectTrack')}
              </label>
              <select
                id="track-select"
                value={trackId}
                onChange={(e) => handleTrackOrLevelChange(e.target.value as TrackId, level)}
                className="rounded-xl border border-white/15 bg-[#090714] px-3 py-2 text-xs font-semibold text-white focus:border-cyan-400 focus:outline-none"
              >
                {TRACKS.map((tItem) => (
                  <option key={tItem.id} value={tItem.id}>
                    Track 0{tItem.order}: {tItem.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="level-select" className="sr-only">
                {t('selectLevel')}
              </label>
              <select
                id="level-select"
                value={level}
                onChange={(e) =>
                  handleTrackOrLevelChange(trackId, Number(e.target.value) as ChallengeLevel)
                }
                className="rounded-xl border border-white/15 bg-[#090714] px-3 py-2 text-xs font-semibold text-white focus:border-cyan-400 focus:outline-none"
              >
                {([1, 2, 3, 4] as ChallengeLevel[]).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {LEVEL_LABELS[lvl]}
                  </option>
                ))}
              </select>
            </div>

            <span className="text-xs font-medium text-cyan-300">
              {activeTrack.name} · {LEVEL_LABELS[challenge.level]} · +{LEVEL_XP[challenge.level]} XP
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Timed Mode Toggle Button */}
            <button
              type="button"
              onClick={handleToggleTimedMode}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                timedModeActive
                  ? 'border-amber-400/50 bg-amber-950/40 text-amber-200'
                  : 'border-white/15 bg-[#090714] text-slate-300 hover:text-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <span>
                {timedModeActive
                  ? `${t('timer')}: ${Math.floor(timeLeft / 60)}:${String(timeLeft % 60).padStart(2, '0')}`
                  : t('timedMode')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLessonOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#090714] px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-cyan-400/50 hover:text-cyan-200 whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              <span>{t('miniLessonBtn')}</span>
            </button>

            <button
              type="button"
              disabled={loadingChallenge}
              onClick={handleNewChallenge}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-950/30 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-950/55 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {loadingChallenge ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('newChallenge')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {challengeNote && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-950/25 px-4 py-2.5 text-xs text-amber-200">
            {challengeNote}
          </div>
        )}

        {/* Challenge Goal + Checklist & Prompt Editor */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Goal, Checkable Rules, Hint */}
          <section className="rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6 lg:col-span-5">
            <p className="text-xs font-medium text-violet-300">
              {activeTrack.name} · {LEVEL_LABELS[challenge.level]} · {challenge.skill}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
              {challenge.title}
            </h1>

            <div className="mt-4 border-t border-white/10 pt-4">
              <h2 className="text-xs font-semibold text-slate-300">{t('challengeGoal')}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{challenge.goal}</p>
            </div>

            {/* Interactive Checkable Checklist */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-slate-300">{t('rulesChecklist')}</h2>
                <span className="text-xs tabular-nums text-cyan-300">
                  {checkedCount} / {challenge.rules.length}
                </span>
              </div>

              <ul className="mt-3 flex flex-col gap-2">
                {challenge.rules.map((rule, idx) => {
                  const checked = Boolean(checkedRules[idx]);
                  return (
                    <li key={`${challenge.id}-rule-${idx}`}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => handleToggleRule(idx)}
                        className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs leading-relaxed transition-colors ${
                          checked
                            ? 'border-emerald-500/35 bg-emerald-950/20 text-emerald-100'
                            : 'border-white/10 bg-[#090714]/70 text-slate-300 hover:border-white/20'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <Square
                            className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                            aria-hidden="true"
                          />
                        )}
                        <span className={checked ? 'line-through decoration-emerald-400/50' : ''}>
                          {rule}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Hint with EN / HI / TE toggle */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setHintOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#090714] px-3.5 py-2 text-xs font-semibold text-cyan-300 transition-colors hover:border-cyan-400/40"
                >
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{hintOpen ? t('hideHint') : t('hint')}</span>
                </button>

                {hintOpen && (
                  <div
                    role="group"
                    aria-label="Hint language"
                    className="inline-flex rounded-lg border border-white/10 bg-[#090714] p-0.5 text-xs"
                  >
                    {(
                      [
                        { code: 'EN', label: 'EN' },
                        { code: 'HI', label: 'हिन्दी' },
                        { code: 'TE', label: 'తెలుగు' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => setHintLang(item.code)}
                        className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                          hintLang === item.code
                            ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {hintOpen && (
                <p className="mt-3 rounded-xl border border-cyan-500/25 bg-cyan-950/25 p-3.5 text-xs leading-relaxed text-cyan-100">
                  {activeHintText}
                </p>
              )}
            </div>
          </section>

          {/* Right: Prompt Editor powered by AiPromptBox */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6 lg:col-span-7">
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-white">{t('yourPromptEditor')}</h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {t('editorInstructions')}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={running}
                  onClick={() => {
                    setPromptText(challenge.demoPrompt);
                    setEvalError(null);
                  }}
                  className="text-xs text-slate-400 underline transition-colors hover:text-slate-200 disabled:opacity-50"
                >
                  {t('loadWeakStarter')}
                </button>
              </div>

              <AiPromptBox
                id="challenge-editor"
                ariaLabel="Challenge prompt editor"
                value={promptText}
                onChange={(nextValue) => {
                  setPromptText(nextValue);
                  if (evalError) setEvalError(null);
                }}
                onSend={() => {
                  void handleRunAndJudge();
                }}
                isLoading={running}
                loadingLabel={t('runningEvaluation')}
                placeholder={t('editorPlaceholder')}
                maxLength={2000}
                submitTooltip={t('runAndJudge')}
                submitAriaLabel={t('runAndJudge')}
                footerActions={
                  <button
                    type="button"
                    disabled={running}
                    onClick={handleDemoMode}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-violet-400/35 bg-violet-950/35 px-3 py-1.5 text-xs font-semibold text-violet-200 transition-colors hover:bg-violet-950/60 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Wand2 className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                    <span>{t('demoMode')}</span>
                  </button>
                }
              />

              {evalError && (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{evalError}</span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Step-by-Step Evaluation Results */}
        {result && (
          <section
            aria-label="Judge and Coach evaluation"
            className="mt-7 flex flex-col gap-6 rounded-2xl border border-violet-500/30 bg-[#110d22] p-5 sm:p-7"
          >
            {result.fallbackUsed && (result.notice || result.fallbackMessage) && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-3 text-xs text-amber-200">
                {result.notice || result.fallbackMessage}
              </div>
            )}

            {/* Step 1: Animated Score Meter + Share Button if Passed */}
            {revealStep >= 1 && (
              <div className="animate-fade-in-up flex flex-col gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-5">
                  <AnimatedScoreMeter score={result.judge.total} t={t} />
                  {result.judge.total >= 70 && (
                    <button
                      type="button"
                      onClick={() => setShareCardOpen(true)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-cyan-500 px-5 py-3 text-xs font-bold text-white shadow-lg hover:brightness-110"
                    >
                      <Share2 className="h-4 w-4" />
                      <span>{t('shareAchievement')}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-white/10 bg-[#090714] px-4 py-3 text-center">
                    <p className="text-[11px] text-slate-400">{t('judgeWords')}</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-white">
                      {formatNumberValue(result.judge.wordCount)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#090714] px-4 py-3 text-center">
                    <p className="text-[11px] text-slate-400">{t('sentences')}</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-white">
                      {formatNumberValue(result.judge.sentenceCount)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#090714] px-4 py-3 text-center">
                    <p className="text-[11px] text-slate-400">{t('lines')}</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-white">
                      {formatNumberValue(result.judge.lineCount)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#090714] px-4 py-3 text-center">
                    <p className="text-[11px] text-slate-400">{t('xpEarned')}</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-cyan-300">
                      +{formatNumberValue(result.xpEarned)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: 5 Skill Scores (0-20 each) */}
            {revealStep >= 2 && (
              <div className="animate-fade-in-up">
                <h2 className="text-xs font-semibold text-slate-300">
                  {t('radarSubtitle')}
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {[
                    { name: t('rubricClarity'), value: result.judge.clarity },
                    { name: t('rubricContext'), value: result.judge.context },
                    { name: t('rubricConstraints'), value: result.judge.constraints },
                    { name: t('rubricFormat'), value: result.judge.format },
                    { name: t('rubricGoalFit'), value: result.judge.goalFit },
                  ].map((skill) => (
                    <div
                      key={skill.name}
                      className="rounded-xl border border-white/10 bg-[#090714] p-3.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300">{skill.name}</span>
                        <span className="font-bold tabular-nums text-white">{skill.value}/20</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-500"
                          style={{ width: `${(skill.value / 20) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Judge Feedback & Next Tip + Explain My Score (Coach) */}
            {revealStep >= 3 && (
              <div className="animate-fade-in-up flex flex-col gap-4 border-t border-white/10 pt-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-[#090714] p-4">
                    <h3 className="text-xs font-semibold text-emerald-300">{t('judgeFeedback')}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                      {result.judge.feedback}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#090714] p-4">
                    <h3 className="text-xs font-semibold text-cyan-300">{t('nextTip')}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                      {result.judge.tip}
                    </p>
                  </div>
                </div>

                {/* Explain My Score Button & Language Selector */}
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-cyan-300">{t('explainScore')}:</span>
                      <div className="inline-flex rounded-lg border border-white/10 bg-[#090714] p-0.5 text-xs">
                        {(['EN', 'TE', 'HI'] as const).map((lang) => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setExplainLang(lang)}
                            className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                              explainLang === lang
                                ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {lang === 'TE' ? 'తెలుగు' : lang === 'HI' ? 'हिन्दी' : 'English'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={explainingScore}
                      onClick={() => {
                        void handleExplainScore();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-60"
                    >
                      {explainingScore ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                      <span>{t('generateCoachExplanation')}</span>
                    </button>
                  </div>

                  {scoreExplanation && (
                    <div className="mt-3 rounded-lg border border-white/10 bg-[#090714] p-3 text-xs leading-relaxed text-slate-200 whitespace-pre-wrap">
                      {scoreExplanation}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 4: Side-by-Side Comparison & Coach Explanation */}
            {revealStep >= 4 && (
              <div className="animate-fade-in-up flex flex-col gap-5 border-t border-white/10 pt-5">
                {saveError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-200"
                  >
                    {saveError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#090714] p-4 sm:p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-white">{t('yourPrompt')}</h3>
                        <button
                          type="button"
                          disabled={savingMine || savedMineDone}
                          onClick={() => handleSavePrompt('mine')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#110d22] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 disabled:opacity-70 whitespace-nowrap"
                        >
                          {savedMineDone ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                              <span className="text-emerald-300">{t('saved')}</span>
                            </>
                          ) : savingMine ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              <span>{t('saving')}</span>
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t('saveMyPrompt')}</span>
                            </>
                          )}
                        </button>
                      </div>

                      <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-white/10 bg-[#110d22] p-3.5 font-mono text-xs leading-relaxed text-slate-200">
                        {promptText.trim()}
                      </pre>

                      <h4 className="mt-4 text-xs font-semibold text-slate-400">
                        {t('runnerOutput')}
                      </h4>
                      <div className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-[#110d22] p-3.5 text-xs leading-relaxed text-slate-200">
                        {result.learnerOutput}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl border border-cyan-500/30 bg-[#090714] p-4 sm:p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-cyan-300">
                          {t('coachImprovedPrompt')}
                        </h3>
                        <button
                          type="button"
                          disabled={savingCoach || savedCoachDone}
                          onClick={() => handleSavePrompt('coach')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-950/35 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-950/60 disabled:opacity-70 whitespace-nowrap"
                        >
                          {savedCoachDone ? (
                            <>
                              <BookmarkCheck
                                className="h-3.5 w-3.5 text-emerald-400"
                                aria-hidden="true"
                              />
                              <span className="text-emerald-300">{t('saved')}</span>
                            </>
                          ) : savingCoach ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              <span>{t('saving')}</span>
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t('saveCoachPrompt')}</span>
                            </>
                          )}
                        </button>
                      </div>

                      <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-white/10 bg-[#110d22] p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                        {result.coach.improvedPrompt}
                      </pre>

                      <h4 className="mt-4 text-xs font-semibold text-cyan-300">
                        {t('coachRunnerOutput')}
                      </h4>
                      <div className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-[#110d22] p-3.5 text-xs leading-relaxed text-slate-100">
                        {result.coachOutput}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#090714] p-4 sm:p-5">
                  <h3 className="text-sm font-bold text-white">{t('whatChanged')}</h3>
                  <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <ul className="flex flex-col gap-2 text-xs leading-relaxed text-slate-300">
                      {result.coach.whatChanged.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-cyan-400" aria-hidden="true">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {result.coach.whyItWorks}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={loadingChallenge}
                    onClick={handleNewChallenge}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:brightness-110 disabled:opacity-60"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('newChallenge')}</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <MiniLessonModal
        track={activeTrack}
        isOpen={lessonOpen}
        onClose={() => setLessonOpen(false)}
      />

      {result && (
        <ShareCardModal
          isOpen={shareCardOpen}
          onClose={() => setShareCardOpen(false)}
          challengeTitle={challenge.title}
          score={result.judge.total}
          xpEarned={result.xpEarned}
          promptText={promptText}
          displayName={displayName}
          totalXp={progress.profile.xp}
        />
      )}
    </div>
  );
}
