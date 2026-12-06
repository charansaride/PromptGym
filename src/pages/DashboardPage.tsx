import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Flame,
  Play,
  RotateCcw,
  Trophy,
  Zap,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { MiniLessonModal } from '../components/MiniLessonModal';
import { SkillRadarChart } from '../components/SkillRadarChart';
import { OnboardingModal } from '../components/OnboardingModal';
import { AiPromptBox } from '../components/ui/ai-prompt-box';
import { useAuth, useTranslation } from '../context/AuthContext';
import { postJson } from '../lib/apiClient';
import { getRankForXp } from '../data/curriculum';
import {
  ChallengeLevel,
  TrackDefinition,
  TRACKS,
} from '../data/tracksAndChallenges';
import {
  computeFiveSkillAverages,
  getDailyChallengeForDate,
  getLastPracticedTrackLevel,
  getRecommendedNextChallenge,
  getTrackLevelStats,
} from '../lib/learningHelpers';

interface SandboxResult {
  aiOutput: string;
  promptStrengthScore: number;
  tips: string[];
  fallbackUsed?: boolean;
  notice?: string;
}

export function DashboardPage() {
  const { mode, progress } = useAuth();
  const { language, t, formatNumber } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state || {}) as {
    sandboxPrompt?: string;
    sandboxTitle?: string;
  };

  const [activeTab, setActiveTab] = useState<'overview' | 'sandbox'>(() =>
    locationState.sandboxPrompt ? 'sandbox' : 'overview'
  );
  const [lessonModalTrack, setLessonModalTrack] = useState<TrackDefinition | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('prompt_gym_onboarded') !== 'true';
    } catch {
      return false;
    }
  });

  // Daily goal setting (1 to 5 challenges per day, default 3)
  const [dailyGoal, setDailyGoal] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem('prompt_gym_daily_goal');
      return saved ? Number(saved) : 3;
    } catch {
      return 3;
    }
  });

  const handleGoalChange = (val: number) => {
    setDailyGoal(val);
    try {
      window.localStorage.setItem('prompt_gym_daily_goal', String(val));
    } catch {
      // Ignore
    }
  };

  // Sandbox state
  const [sandboxPrompt, setSandboxPrompt] = useState<string>(locationState.sandboxPrompt || '');
  const [sandboxTitle, setSandboxTitle] = useState<string>(locationState.sandboxTitle || '');
  const [sandboxLoading, setSandboxLoading] = useState<boolean>(false);
  const [sandboxError, setSandboxError] = useState<string | null>(null);
  const [sandboxResult, setSandboxResult] = useState<SandboxResult | null>(null);

  useEffect(() => {
    if (locationState.sandboxPrompt) {
      setActiveTab('sandbox');
      setSandboxPrompt(locationState.sandboxPrompt);
      setSandboxTitle(locationState.sandboxTitle || '');
      setSandboxResult(null);
    }
  }, [locationState.sandboxPrompt, locationState.sandboxTitle]);

  const rank = getRankForXp(progress.profile.xp);
  const xpProgressPercent = useMemo(() => {
    if (!rank.nextXp) return 100;
    const span = rank.nextXp - rank.minXp;
    const gained = progress.profile.xp - rank.minXp;
    return Math.max(0, Math.min(100, Math.round((gained / span) * 100)));
  }, [progress.profile.xp, rank]);

  const fiveSkills = useMemo(
    () => computeFiveSkillAverages(progress.attempts),
    [progress.attempts]
  );

  const daily = useMemo(() => getDailyChallengeForDate(new Date()), []);
  const dailyTrack = TRACKS.find((t) => t.id === daily.challenge.trackId) || TRACKS[0];

  const continueTarget = useMemo(
    () => getLastPracticedTrackLevel(progress.attempts),
    [progress.attempts]
  );
  const recommendedTarget = useMemo(
    () => getRecommendedNextChallenge(progress.attempts, progress.challengeProgress),
    [progress.attempts, progress.challengeProgress]
  );

  const trackLevelStats = useMemo(
    () => getTrackLevelStats(progress.challengeProgress),
    [progress.challengeProgress]
  );

  // Daily goal completion count (completed today)
  const todayIso = new Date().toISOString().split('T')[0];
  const completedTodayCount = useMemo(() => {
    return progress.attempts.filter(
      (a) => a.score >= 70 && a.createdAtIso.startsWith(todayIso)
    ).length;
  }, [progress.attempts, todayIso]);

  const goalPercent = Math.min(100, Math.round((completedTodayCount / dailyGoal) * 100));

  // Weekly activity chart (last 7 days)
  const weeklyActivity = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
      const count = progress.attempts.filter(
        (a) => a.score >= 70 && a.createdAtIso.startsWith(iso)
      ).length;
      days.push({ label, count, iso });
    }
    return days;
  }, [progress.attempts]);

  const handleRunSandbox = async () => {
    const trimmed = sandboxPrompt.trim();
    if (trimmed.length < 3) {
      setSandboxError('Type or paste a prompt first.');
      return;
    }
    setSandboxLoading(true);
    setSandboxError(null);

    try {
      const data = await postJson<SandboxResult>('/api/sandbox', {
        promptText: trimmed,
        language,
      });
      setSandboxResult(data);
    } catch (err) {
      setSandboxError(err instanceof Error ? err.message : 'Unable to run prompt right now.');
    } finally {
      setSandboxLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090714] text-slate-100">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Top Greeting & Tab Switcher */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t('dashboardTitle')}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {t('dashboardSubtitle')}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Dashboard mode"
            className="inline-flex self-start rounded-xl border border-white/10 bg-[#110d22] p-1 sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'overview'
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('trainingHome')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'sandbox'}
              onClick={() => setActiveTab('sandbox')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'sandbox'
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t('freeSandbox')}
            </button>
          </div>
        </div>

        {activeTab === 'overview' ? (
          <div className="mt-6 flex flex-col gap-6">
            {/* Top Row: Stats + Daily Goal Ring + Radar Chart */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="flex flex-col gap-5 lg:col-span-7">
                {/* 3-Card Stat Strip */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                  <div className="rounded-2xl border border-white/10 bg-[#110d22] p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{t('totalXp')}</span>
                      <Zap className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold tabular-nums text-white">
                      {formatNumber(progress.profile.xp)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#110d22] p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{t('streak')}</span>
                      <Flame className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold tabular-nums text-white">
                      {formatNumber(progress.profile.streakDays)}{' '}
                      <span className="text-sm font-medium text-slate-400">
                        {progress.profile.streakDays === 1 ? t('day') : t('days')}
                      </span>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#110d22] p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{t('currentLevel')}</span>
                      <Trophy className="h-4 w-4 text-violet-400" aria-hidden="true" />
                    </div>
                    <p className="mt-2 truncate text-xl font-extrabold text-white">{rank.title}</p>
                  </div>
                </div>

                {/* Daily Goal & Weekly Activity Card */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Daily Goal Ring Card */}
                  <div className="rounded-2xl border border-white/10 bg-[#110d22] p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <h2 className="text-xs font-semibold text-white">{t('dailyChallengeGoal')}</h2>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <span>{t('target')}:</span>
                          <select
                            value={dailyGoal}
                            onChange={(e) => handleGoalChange(Number(e.target.value))}
                            className="rounded-lg border border-white/15 bg-[#090714] px-2 py-1 text-xs font-semibold text-cyan-300 focus:outline-none"
                            aria-label="Daily goal"
                          >
                            {[1, 2, 3, 4, 5].map((g) => (
                              <option key={g} value={g}>{g} {t('perDay')}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div>
                          <p className="text-2xl font-extrabold text-white">
                            {completedTodayCount} <span className="text-sm font-normal text-slate-400">/ {dailyGoal} {t('passed')}</span>
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {completedTodayCount >= dailyGoal
                              ? `🎉 ${t('dailyGoalAchieved')}`
                              : t('completeMore', { count: dailyGoal - completedTodayCount })}
                          </p>
                        </div>
                        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-cyan-950/40 border border-cyan-400/40">
                          <span className="text-sm font-bold text-cyan-300">{goalPercent}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Weekly Activity Mini-Chart */}
                  <div className="rounded-2xl border border-white/10 bg-[#110d22] p-5 flex flex-col justify-between">
                    <div>
                      <h2 className="text-xs font-semibold text-white">{t('weeklyActivity')}</h2>
                      <p className="mt-0.5 text-xs text-slate-400">{t('weeklyActivitySubtitle')}</p>
                    </div>

                    <div className="mt-4 flex items-end justify-between gap-2 h-16">
                      {weeklyActivity.map((d) => (
                        <div key={d.iso} className="flex flex-col items-center gap-1 flex-1">
                          <div className="w-full bg-white/5 rounded-t-md relative h-12 flex items-end justify-center overflow-hidden">
                            <div
                              className="w-full bg-gradient-to-t from-violet-600 to-cyan-400 rounded-t-sm transition-all duration-300"
                              style={{ height: `${Math.min(100, (d.count / Math.max(1, dailyGoal)) * 100)}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-slate-400">{d.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Level XP Progress Bar & Quick Actions */}
                <section className="rounded-2xl border border-white/10 bg-[#110d22] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-white">
                      {t('levelProgress')}: {rank.title}
                    </span>
                    <span className="tabular-nums text-cyan-300">
                      {rank.nextXp && rank.nextTitle
                        ? `${formatNumber(progress.profile.xp)} / ${formatNumber(rank.nextXp)} XP to ${rank.nextTitle}`
                        : `${formatNumber(progress.profile.xp)} XP · ${t('maxRank')}`}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-400 transition-all duration-500"
                      style={{ width: `${xpProgressPercent}%` }}
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/challenge?track=${continueTarget.trackId}&level=${continueTarget.level}`
                        )
                      }
                      className="flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-3 text-left text-white shadow-md transition-all hover:brightness-110"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold">{t('continue')}</p>
                        <p className="truncate text-xs text-white/85">{continueTarget.label}</p>
                      </div>
                      <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/challenge?track=${recommendedTarget.trackId}&level=${recommendedTarget.level}`
                        )
                      }
                      className="flex items-center justify-between gap-3 rounded-xl border border-cyan-500/35 bg-[#090714] px-4 py-3 text-left text-white transition-colors hover:border-cyan-400 hover:bg-cyan-950/30"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-sm font-bold text-cyan-300">
                          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('recommendedNext')}</span>
                        </p>
                        <p className="truncate text-xs text-slate-300">
                          {recommendedTarget.reason}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                    </button>
                  </div>
                </section>

                {/* Daily Challenge Card */}
                <section
                  aria-label={t('dailyChallenge')}
                  className="rounded-2xl border border-violet-500/30 bg-[#110d22] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      <span>{t('dailyChallenge')} · {daily.dateLabel}</span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {dailyTrack.name} · Level {daily.challenge.level}
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-white">{daily.challenge.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    {daily.challenge.goal}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-400">
                      {t('skill')}: {daily.challenge.skill}
                    </span>
                    <Link
                      to={`/challenge?track=${daily.challenge.trackId}&level=${daily.challenge.level}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-950/35 px-4 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-950/60 whitespace-nowrap"
                    >
                      <span>{t('startDailyChallenge')}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </section>
              </div>

              {/* Right Column: 5-Skill Radar Chart */}
              <section
                aria-label={t('fiveSkillRadar')}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6 lg:col-span-5"
              >
                <div>
                  <h2 className="text-base font-bold text-white">{t('fiveSkillRadar')}</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {t('radarSubtitle')}
                  </p>
                </div>

                <div className="my-4">
                  <SkillRadarChart
                    skills={fiveSkills}
                    hasAttempts={progress.attempts.length > 0}
                  />
                </div>

                <div className="border-t border-white/10 pt-3 text-xs text-slate-400">
                  {t('weakestFocus')}:{' '}
                  <span className="font-semibold text-cyan-300">
                    {recommendedTarget.weakestSkillLabel}
                  </span>
                </div>
              </section>
            </div>

            {/* All 6 Tracks Grid */}
            {/* All 6 Tracks Grid */}
            <section aria-label={t('learningTracks')}>
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white sm:text-xl">{t('learningTracks')}</h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {t('tracksSubtitle')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {TRACKS.map((track) => {
                  const lvlStats = trackLevelStats[track.id];
                  const passedCount = ([1, 2, 3, 4] as ChallengeLevel[]).filter(
                    (lvl) => lvlStats[lvl].passed
                  ).length;

                  return (
                    <article
                      key={track.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#110d22] p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                          <span>{t('track')} 0{track.order}</span>
                          <span className="tabular-nums text-cyan-300">
                            {t('passedCount', { passed: passedCount, total: 4 })}
                          </span>
                        </div>
                        <h3 className="mt-1 text-lg font-bold text-white">{track.name}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {track.subtitle}
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-2">
                          {([1, 2, 3, 4] as ChallengeLevel[]).map((lvl) => {
                            const stat = lvlStats[lvl];
                            const lvlLabel = lvl === 4 ? t('l4Boss') : `${t('level')} ${lvl}`;
                            return (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() =>
                                  navigate(`/challenge?track=${track.id}&level=${lvl}`)
                                }
                                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                                  stat.passed
                                    ? 'border-emerald-500/35 bg-emerald-950/20 text-emerald-200 hover:border-emerald-400/60'
                                    : 'border-white/10 bg-[#090714] text-slate-200 hover:border-cyan-400/45 hover:text-white'
                                }`}
                              >
                                <span className="flex items-center gap-1.5">
                                  {stat.passed && (
                                    <CheckCircle2
                                      className="h-3.5 w-3.5 text-emerald-400"
                                      aria-label={t('passed')}
                                    />
                                  )}
                                  <span>{lvlLabel}</span>
                                </span>
                                <span className="tabular-nums text-[11px] text-slate-400">
                                  {stat.bestScore !== null ? `${stat.bestScore}` : '—'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="text-[11px] text-slate-400">{track.focusSkills}</span>
                        <button
                          type="button"
                          onClick={() => setLessonModalTrack(track)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#090714] px-2.5 py-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:border-cyan-400/40 whitespace-nowrap shrink-0"
                        >
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('sixtySecondLesson')}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          /* Free Sandbox Tab */
          <section className="mt-7 rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-white">
                {sandboxTitle ? `${t('sandbox')}: ${sandboxTitle}` : t('freeSandbox')}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {t('sandboxSubtitle')}
              </p>
            </div>

            <AiPromptBox
              id="sandbox-prompt-editor"
              ariaLabel={t('freeSandbox')}
              value={sandboxPrompt}
              onChange={(nextValue) => {
                setSandboxPrompt(nextValue);
                if (sandboxError) setSandboxError(null);
              }}
              onSend={() => {
                void handleRunSandbox();
              }}
              isLoading={sandboxLoading}
              loadingLabel={t('runningPrompt')}
              placeholder={t('sandboxPlaceholder')}
              maxLength={2000}
              submitTooltip={t('runInSandbox')}
              submitAriaLabel={t('runInSandbox')}
              footerActions={
                <button
                  type="button"
                  disabled={sandboxLoading}
                  onClick={() => {
                    setSandboxPrompt('');
                    setSandboxTitle('');
                    setSandboxResult(null);
                    setSandboxError(null);
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('clear')}</span>
                </button>
              }
            />

            {sandboxError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                <span>{sandboxError}</span>
              </div>
            )}

            {sandboxResult && (
              <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-5">
                {sandboxResult.fallbackUsed && sandboxResult.notice && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-3 text-xs text-amber-200">
                    {sandboxResult.notice}
                  </div>
                )}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <h3 className="text-xs font-semibold text-slate-300">{t('aiResponse')}</h3>
                    <div className="mt-2 rounded-xl border border-white/10 bg-[#090714] p-4 text-sm leading-relaxed text-slate-100 whitespace-pre-wrap">
                      {sandboxResult.aiOutput}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-slate-300">{t('promptStrength')}</h3>
                      <span className="text-sm font-bold tabular-nums text-cyan-300">
                        {sandboxResult.promptStrengthScore} / 100
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                        style={{ width: `${sandboxResult.promptStrengthScore}%` }}
                      />
                    </div>
                    <h4 className="mt-4 text-xs font-semibold text-violet-300">{t('coachTips')}</h4>
                    <ul className="mt-2 flex flex-col gap-2 text-xs leading-relaxed text-slate-300">
                      {sandboxResult.tips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-cyan-400" aria-hidden="true">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {lessonModalTrack && (
        <MiniLessonModal
          track={lessonModalTrack}
          isOpen={Boolean(lessonModalTrack)}
          onClose={() => setLessonModalTrack(null)}
        />
      )}

      <OnboardingModal
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
      />
    </div>
  );
}
