import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  GitCompare,
  Lock,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { LeaderboardSection } from '../components/LeaderboardSection';
import { AttemptCompareModal } from '../components/AttemptCompareModal';
import { useAuth } from '../context/AuthContext';
import { getRankForXp } from '../data/curriculum';
import { ChallengeLevel, TRACKS } from '../data/tracksAndChallenges';
import { computeFiveSkillAverages, getTrackLevelStats } from '../lib/learningHelpers';
import { ACHIEVEMENTS } from '../lib/achievements';
import { AttemptRecord } from '../lib/progressStore';

export function ProgressPage() {
  const { mode, progress, resetGuestProgress, t, formatDateValue, formatNumberValue } = useAuth();
  const navigate = useNavigate();
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [trackFilter, setTrackFilter] = useState<string>('All');

  // Comparison state
  const [compareAttemptA, setCompareAttemptA] = useState<AttemptRecord | null>(null);
  const [compareAttemptB, setCompareAttemptB] = useState<AttemptRecord | null>(null);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);

  const rank = getRankForXp(progress.profile.xp);
  const rankProgressPercent = useMemo(() => {
    if (!rank.nextXp) return 100;
    const span = rank.nextXp - rank.minXp;
    const gained = progress.profile.xp - rank.minXp;
    return Math.max(0, Math.min(100, Math.round((gained / span) * 100)));
  }, [progress.profile.xp, rank]);

  const fiveSkills = useMemo(
    () => computeFiveSkillAverages(progress.attempts),
    [progress.attempts]
  );

  const trackLevelStats = useMemo(
    () => getTrackLevelStats(progress.challengeProgress),
    [progress.challengeProgress]
  );

  const passedCount = Object.values(progress.challengeProgress).filter((c) => c.completed).length;
  const highestScore = progress.attempts.reduce((max, a) => Math.max(max, a.score), 0);

  const filteredAttempts = useMemo(() => {
    if (trackFilter === 'All') return progress.attempts;
    return progress.attempts.filter((a) => a.challengeId.startsWith(trackFilter));
  }, [progress.attempts, trackFilter]);

  return (
    <div className="min-h-screen bg-[#090714] text-slate-100">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t('progressTitle')}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {mode === 'google'
                ? 'Synced to your Google account across devices.'
                : 'Guest mode — progress is saved on this device only.'}
            </p>
          </div>

          {mode === 'guest' && (
            <div className="flex flex-wrap items-center gap-2">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#110d22] px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('resetGuestProgress')}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-3 py-1.5 text-xs">
                  <span className="text-rose-200">{t('clearLocalProgress')}</span>
                  <button
                    type="button"
                    onClick={() => {
                      resetGuestProgress();
                      setConfirmReset(false);
                    }}
                    className="font-semibold text-rose-300 underline hover:text-white"
                  >
                    {t('yesReset')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-slate-300 hover:text-white"
                  >
                    {t('cancel')}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 12 Achievements with Progress Bars */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">{t('achievementsBadges')}</h2>
            <span className="text-xs tabular-nums text-slate-400">
              {ACHIEVEMENTS.filter((ach) => ach.getProgress(progress) >= ach.maxProgress).length} / {ACHIEVEMENTS.length} {t('unlocked')}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ACHIEVEMENTS.map((ach) => {
              const current = ach.getProgress(progress);
              const unlocked = current >= ach.maxProgress;
              const percent = Math.min(100, Math.round((current / ach.maxProgress) * 100));

              return (
                <div
                  key={ach.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                    unlocked
                      ? 'border-cyan-400/50 bg-gradient-to-br from-violet-950/40 to-cyan-950/20 shadow-md'
                      : 'border-white/10 bg-[#090714]/80 opacity-80'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{ach.icon}</span>
                        <span className="text-sm font-bold text-white">{ach.title}</span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          unlocked ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <Award className="h-3 w-3" aria-hidden="true" />
                            <span>{t('unlocked')}</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>{current}/{ach.maxProgress}</span>
                          </>
                        )}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {ach.description}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>{t('levelProgress')}</span>
                      <span className="tabular-nums">{percent}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          unlocked
                            ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                            : 'bg-gradient-to-r from-violet-600 to-cyan-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Global Leaderboard Section */}
        <section className="mt-6">
          <LeaderboardSection />
        </section>

        {/* Rank & 5-Skill Averages */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-300">{t('rankJourney')}</h2>
              <Trophy className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-2">
              <span className="text-3xl font-extrabold text-white">{rank.title}</span>
              <span className="text-sm font-semibold tabular-nums text-cyan-300">
                {formatNumberValue(progress.profile.xp)} XP
              </span>
            </div>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-400 transition-all duration-500"
                style={{ width: `${rankProgressPercent}%` }}
              />
            </div>

            <p className="mt-3 text-xs text-slate-400 tabular-nums">
              {rank.nextXp && rank.nextTitle
                ? `${formatNumberValue(Math.max(0, rank.nextXp - progress.profile.xp))} XP ${t('awayFrom')} ${rank.nextTitle}`
                : t('topRankReached')}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-center">
              <div>
                <p className="text-xs text-slate-400">{t('passed')}</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-white">{formatNumberValue(passedCount)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">{t('attempts')}</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-white">
                  {formatNumberValue(progress.attempts.length)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">{t('bestScore')}</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-white">{formatNumberValue(highestScore)}</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6 lg:col-span-7">
            <h2 className="text-sm font-semibold text-slate-300">{t('skillBreakdown')}</h2>
            <p className="mt-1 text-xs text-slate-400">
              {t('radarSubtitle')}
            </p>

            <div className="mt-4 flex flex-col gap-3.5">
              {fiveSkills.map((skill) => (
                <div key={skill.key}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">
                      {skill.key === 'clarity'
                        ? t('rubricClarity')
                        : skill.key === 'context'
                        ? t('rubricContext')
                        : skill.key === 'constraints'
                        ? t('rubricConstraints')
                        : skill.key === 'format'
                        ? t('rubricFormat')
                        : t('rubricGoalFit')}
                    </span>
                    <span className="font-semibold tabular-nums text-slate-300">
                      {progress.attempts.length > 0 ? `${formatNumberValue(skill.scoreOutOf20)} / 20` : t('noAttemptsYet')}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-500"
                      style={{ width: `${skill.scoreOutOf100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Best Scores Across Tracks & Levels */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-white">
            {t('bestScoresAllTracks')}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {t('clickCellToPractice')}
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">{t('selectTrack')}</th>
                  <th className="px-3 py-2.5 font-semibold">Level 1 · Easy</th>
                  <th className="px-3 py-2.5 font-semibold">Level 2 · Medium</th>
                  <th className="px-3 py-2.5 font-semibold">Level 3 · Hard</th>
                  <th className="px-3 py-2.5 font-semibold">Level 4 · Boss</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {TRACKS.map((track) => {
                  const row = trackLevelStats[track.id];
                  return (
                    <tr key={track.id}>
                      <td className="py-3 pr-4 font-semibold text-white">
                        0{track.order}. {track.name}
                      </td>
                      {([1, 2, 3, 4] as ChallengeLevel[]).map((lvl) => {
                        const cell = row[lvl];
                        return (
                          <td key={lvl} className="px-3 py-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/challenge?track=${track.id}&level=${lvl}`)
                              }
                              className={`inline-flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 tabular-nums transition-colors ${
                                cell.passed
                                  ? 'border-emerald-500/35 bg-emerald-950/20 text-emerald-300 hover:border-emerald-400'
                                  : cell.bestScore !== null
                                  ? 'border-amber-500/30 bg-amber-950/20 text-amber-200 hover:border-amber-400'
                                  : 'border-white/10 bg-[#090714] text-slate-400 hover:border-cyan-400/40 hover:text-white'
                              }`}
                            >
                              <span>
                                {cell.bestScore !== null ? `${formatNumberValue(cell.bestScore)}/100` : t('notTried')}
                              </span>
                              {cell.passed && (
                                <CheckCircle2
                                  className="h-3.5 w-3.5 text-emerald-400"
                                  aria-label={t('passed')}
                                />
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Attempt History with Track Filter & Compare Modal Trigger */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">{t('attemptHistory')}</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Filter by track, tap any attempt to inspect, or select two for side-by-side comparison.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={trackFilter}
                onChange={(e) => setTrackFilter(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#090714] px-3 py-2 text-xs font-semibold text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="All">{t('all')} ({formatNumberValue(progress.attempts.length)})</option>
                {TRACKS.map((tItem) => (
                  <option key={tItem.id} value={tItem.id}>
                    {tItem.name}
                  </option>
                ))}
              </select>

              {progress.attempts.length >= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    setCompareAttemptA(progress.attempts[1]);
                    setCompareAttemptB(progress.attempts[0]);
                    setIsCompareOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-950/30 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-950/60"
                >
                  <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('compareLatestTwo')}</span>
                </button>
              )}
            </div>
          </div>

          {filteredAttempts.length === 0 ? (
            <div className="mt-4 rounded-xl border border-white/5 bg-[#090714]/60 p-8 text-center">
              <p className="text-sm font-medium text-slate-200">{t('noScoredPrompts')}</p>
              <Link
                to="/challenge"
                className="mt-4 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white hover:brightness-110"
              >
                {t('startAChallenge')}
              </Link>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-white/10">
              {filteredAttempts.map((attempt) => {
                const isExpanded = expandedAttemptId === attempt.id;
                const passed = attempt.score >= 70;
                const isClose = attempt.score >= 50 && attempt.score < 70;

                const statusClass = passed
                  ? 'text-emerald-400'
                  : isClose
                  ? 'text-amber-300'
                  : 'text-rose-400';

                return (
                  <div key={attempt.id} className="py-4 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedAttemptId((prev) => (prev === attempt.id ? null : attempt.id))
                      }
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {attempt.challengeTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {formatDateValue(attempt.createdAtIso)} <span aria-hidden="true">·</span>{' '}
                          <span className="tabular-nums text-cyan-300">+{formatNumberValue(attempt.xpEarned)} XP</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`inline-flex items-center gap-1.5 text-sm font-bold tabular-nums ${statusClass}`}>
                          {passed ? (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>
                            {formatNumberValue(attempt.score)}/100 ({passed ? t('pass') : t('fail')})
                          </span>
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        )}
                      </div>
                    </button>

                    <div className="mt-2.5 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                      <p className="line-clamp-2 text-slate-300">
                        <span className="font-semibold text-slate-400">{t('promptText')}: </span>
                        {attempt.promptText}
                      </p>
                      <p className="line-clamp-2 text-slate-300">
                        <span className="font-semibold text-cyan-300">{t('coachFeedback')}: </span>
                        {attempt.feedbackSummary}
                      </p>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 flex flex-col gap-3 rounded-xl border border-white/10 bg-[#090714] p-4 text-xs">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-slate-300">{t('fullPrompt')}</p>
                          <button
                            type="button"
                            onClick={() => {
                              setCompareAttemptA(attempt);
                              setCompareAttemptB(progress.attempts[0]);
                              setIsCompareOpen(true);
                            }}
                            className="text-cyan-300 underline hover:text-cyan-200"
                          >
                            {t('compareWithLatest')}
                          </button>
                        </div>
                        <pre className="whitespace-pre-wrap font-mono leading-relaxed text-slate-200">
                          {attempt.promptText}
                        </pre>
                        <p className="font-semibold text-cyan-300">{t('coachFeedback')}</p>
                        <p className="leading-relaxed text-slate-300">
                          {attempt.feedbackSummary}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <AttemptCompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        attemptA={compareAttemptA}
        attemptB={compareAttemptB}
      />
    </div>
  );
}
