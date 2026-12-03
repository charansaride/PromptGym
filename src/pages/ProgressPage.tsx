import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Lock,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { AppHeader } from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { getRankForXp } from '../data/curriculum';
import { ChallengeLevel, TRACKS } from '../data/tracksAndChallenges';
import { computeFiveSkillAverages, getTrackLevelStats } from '../lib/learningHelpers';

export function ProgressPage() {
  const { mode, progress, resetGuestProgress } = useAuth();
  const navigate = useNavigate();
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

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
  const hasPassedAny = passedCount >= 1 || highestScore >= 70;

  // The 3 core Prompt Gym badges requested
  const badges = [
    {
      id: 'first-pass',
      title: 'First Pass',
      description: 'Score 70 or higher on your first Prompt Gym challenge.',
      unlocked: hasPassedAny,
      icon: CheckCircle2,
    },
    {
      id: 'five-day-streak',
      title: '5-Day Streak',
      description: 'Practice prompting 5 days in a row.',
      unlocked: progress.profile.streakDays >= 5,
      icon: Flame,
    },
    {
      id: 'prompt-master',
      title: 'Prompt Master',
      description: 'Pass 12+ challenges or reach Prompt Pro rank (750 XP).',
      unlocked: passedCount >= 12 || progress.profile.xp >= 750,
      icon: Trophy,
    },
  ];

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="min-h-screen bg-[#090714] text-slate-100">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Your Progress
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
                  <span>Reset guest progress</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-3 py-1.5 text-xs">
                  <span className="text-rose-200">Clear local progress?</span>
                  <button
                    type="button"
                    onClick={() => {
                      resetGuestProgress();
                      setConfirmReset(false);
                    }}
                    className="font-semibold text-rose-300 underline hover:text-white"
                  >
                    Yes, reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3 Badges Section (First Pass, 5-Day Streak, Prompt Master) */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Badges</h2>
            <span className="text-xs tabular-nums text-slate-400">
              {badges.filter((b) => b.unlocked).length} / {badges.length} unlocked
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {badges.map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    badge.unlocked
                      ? 'border-cyan-400/45 bg-violet-950/30'
                      : 'border-white/10 bg-[#090714]/70 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`h-5 w-5 ${
                          badge.unlocked ? 'text-cyan-300' : 'text-slate-500'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-bold text-white">{badge.title}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        badge.unlocked ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {badge.unlocked ? (
                        <>
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Unlocked</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Locked</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {badge.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Rank & 5-Skill Averages */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-300">Rank Journey</h2>
              <Trophy className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-2">
              <span className="text-3xl font-extrabold text-white">{rank.title}</span>
              <span className="text-sm font-semibold tabular-nums text-cyan-300">
                {progress.profile.xp} XP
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
                ? `${Math.max(0, rank.nextXp - progress.profile.xp)} XP away from ${rank.nextTitle}`
                : 'Top rank reached — keep sharpening your craft!'}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-center">
              <div>
                <p className="text-xs text-slate-400">Passed</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-white">{passedCount}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Attempts</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-white">
                  {progress.attempts.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Best Score</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-white">{highestScore}</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6 lg:col-span-7">
            <h2 className="text-sm font-semibold text-slate-300">5-Skill Breakdown</h2>
            <p className="mt-1 text-xs text-slate-400">
              Average scores across Clarity, Context, Constraints, Format, and Goal Fit.
            </p>

            <div className="mt-4 flex flex-col gap-3.5">
              {fiveSkills.map((skill) => (
                <div key={skill.key}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{skill.label}</span>
                    <span className="font-semibold tabular-nums text-slate-300">
                      {progress.attempts.length > 0 ? `${skill.scoreOutOf20} / 20` : 'No attempts yet'}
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

        {/* Best Scores Across All 6 Tracks and Levels 1-4 */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-white">
            Best Scores Across All Tracks &amp; Levels
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Click any cell to practice or improve your high score for that track level.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Track</th>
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
                                {cell.bestScore !== null ? `${cell.bestScore}/100` : 'Not tried'}
                              </span>
                              {cell.passed && (
                                <CheckCircle2
                                  className="h-3.5 w-3.5 text-emerald-400"
                                  aria-label="Passed"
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

        {/* Attempt History with Prompt, Score, Pass/Fail Colour Coding & Feedback */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-[#110d22] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Attempt History</h2>
            <span className="text-xs tabular-nums text-slate-400">
              {progress.attempts.length} logged
            </span>
          </div>

          {progress.attempts.length === 0 ? (
            <div className="mt-4 rounded-xl border border-white/5 bg-[#090714]/60 p-8 text-center">
              <p className="text-sm font-medium text-slate-200">No scored prompts yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Complete your first challenge to see your prompts, scores, and Coach feedback here.
              </p>
              <Link
                to="/challenge"
                className="mt-4 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white hover:brightness-110"
              >
                Start a challenge
              </Link>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-white/10">
              {progress.attempts.map((attempt) => {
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
                          {formatDate(attempt.createdAtIso)} <span aria-hidden="true">·</span>{' '}
                          <span className="tabular-nums text-cyan-300">+{attempt.xpEarned} XP</span>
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
                            {attempt.score}/100 ({passed ? 'Pass' : 'Fail'})
                          </span>
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        )}
                      </div>
                    </button>

                    {/* Prompt & Feedback summary visible on expand (or clean compact preview) */}
                    <div className="mt-2.5 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                      <p className="line-clamp-2 text-slate-300">
                        <span className="font-semibold text-slate-400">Prompt: </span>
                        {attempt.promptText}
                      </p>
                      <p className="line-clamp-2 text-slate-300">
                        <span className="font-semibold text-cyan-300">Feedback: </span>
                        {attempt.feedbackSummary}
                      </p>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 rounded-xl border border-white/10 bg-[#090714] p-4 text-xs">
                        <p className="font-semibold text-slate-300">Full Prompt</p>
                        <p className="mt-1 whitespace-pre-wrap font-mono leading-relaxed text-slate-200">
                          {attempt.promptText}
                        </p>
                        <p className="mt-3 font-semibold text-cyan-300">Coach Feedback</p>
                        <p className="mt-1 leading-relaxed text-slate-300">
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
    </div>
  );
}
