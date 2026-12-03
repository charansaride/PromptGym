import {
  ChallengeLevel,
  FALLBACK_CHALLENGES,
  GymChallenge,
  TrackId,
  TRACKS,
} from '../data/tracksAndChallenges';
import { AttemptRecord, ChallengeProgressRecord } from './progressStore';

export type SkillKey = 'clarity' | 'context' | 'constraints' | 'format' | 'goalFit';

export interface FiveSkillAverage {
  key: SkillKey;
  label: string;
  /** Score on a 0–20 scale (matches Judge rubric) */
  scoreOutOf20: number;
  /** Score on a 0–100 scale (used for chart radius & percentages) */
  scoreOutOf100: number;
}

/**
 * Computes average scores across all 5 Prompt Gym skills
 * from the learner's recorded attempts.
 */
export function computeFiveSkillAverages(attempts: AttemptRecord[]): FiveSkillAverage[] {
  if (attempts.length === 0) {
    return [
      { key: 'clarity', label: 'Clarity', scoreOutOf20: 0, scoreOutOf100: 0 },
      { key: 'context', label: 'Context', scoreOutOf20: 0, scoreOutOf100: 0 },
      { key: 'constraints', label: 'Constraints', scoreOutOf20: 0, scoreOutOf100: 0 },
      { key: 'format', label: 'Format', scoreOutOf20: 0, scoreOutOf100: 0 },
      { key: 'goalFit', label: 'Goal Fit', scoreOutOf20: 0, scoreOutOf100: 0 },
    ];
  }

  const average100 = (pick: (a: AttemptRecord) => number) =>
    Math.round(attempts.reduce((sum, item) => sum + pick(item), 0) / attempts.length);

  const clarity100 = average100((a) => a.clarityScore);
  const context100 = average100((a) => a.contextScore);
  const constraints100 = average100((a) => a.constraintsScore);
  const format100 = average100((a) => a.formatScore ?? a.reasoningScore);
  const goalFit100 = average100((a) => a.goalFitScore ?? a.reasoningScore);

  return [
    { key: 'clarity', label: 'Clarity', scoreOutOf20: Math.round(clarity100 / 5), scoreOutOf100: clarity100 },
    { key: 'context', label: 'Context', scoreOutOf20: Math.round(context100 / 5), scoreOutOf100: context100 },
    { key: 'constraints', label: 'Constraints', scoreOutOf20: Math.round(constraints100 / 5), scoreOutOf100: constraints100 },
    { key: 'format', label: 'Format', scoreOutOf20: Math.round(format100 / 5), scoreOutOf100: format100 },
    { key: 'goalFit', label: 'Goal Fit', scoreOutOf20: Math.round(goalFit100 / 5), scoreOutOf100: goalFit100 },
  ];
}

/**
 * Deterministically picks one Daily Challenge using today's YYYY-MM-DD date seed
 * so every learner sees the same Daily Challenge for the day.
 */
export function getDailyChallengeForDate(date = new Date()): {
  dateLabel: string;
  challenge: GymChallenge;
} {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const dateSeed = `${y}-${m}-${d}`;

  // Simple deterministic string hash
  let hash = 0;
  for (let i = 0; i < dateSeed.length; i++) {
    hash = (hash * 31 + dateSeed.charCodeAt(i)) >>> 0;
  }

  const index = hash % FALLBACK_CHALLENGES.length;
  const formatted = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);

  return {
    dateLabel: formatted,
    challenge: FALLBACK_CHALLENGES[index],
  };
}

/**
 * Extracts { trackId, level } from either a built-in challenge ID
 * or an AI-generated challenge ID (format: ai-<trackId>-<level>-...).
 */
export function parseChallengeLocation(challengeId: string): {
  trackId: TrackId;
  level: ChallengeLevel;
} {
  const builtin = FALLBACK_CHALLENGES.find((c) => c.id === challengeId);
  if (builtin) {
    return { trackId: builtin.trackId, level: builtin.level };
  }

  for (const track of TRACKS) {
    const prefix = `ai-${track.id}-`;
    if (challengeId.startsWith(prefix)) {
      const lvlChar = Number(challengeId.slice(prefix.length, prefix.length + 1));
      const level: ChallengeLevel =
        lvlChar === 1 || lvlChar === 2 || lvlChar === 3 || lvlChar === 4 ? lvlChar : 1;
      return { trackId: track.id, level };
    }
  }

  return { trackId: 'basics', level: 1 };
}

/**
 * Builds a lookup map of best score and pass state for every (trackId, level 1-4) cell.
 */
export function getTrackLevelStats(
  challengeProgress: Record<string, ChallengeProgressRecord>
): Record<TrackId, Record<ChallengeLevel, { bestScore: number | null; passed: boolean }>> {
  const stats = {} as Record<
    TrackId,
    Record<ChallengeLevel, { bestScore: number | null; passed: boolean }>
  >;

  for (const track of TRACKS) {
    stats[track.id] = {
      1: { bestScore: null, passed: false },
      2: { bestScore: null, passed: false },
      3: { bestScore: null, passed: false },
      4: { bestScore: null, passed: false },
    };
  }

  for (const record of Object.values(challengeProgress)) {
    const { trackId, level } = parseChallengeLocation(record.challengeId);
    const current = stats[trackId][level];
    const best = current.bestScore === null ? record.bestScore : Math.max(current.bestScore, record.bestScore);
    stats[trackId][level] = {
      bestScore: best,
      passed: current.passed || record.completed,
    };
  }

  return stats;
}

/**
 * Returns the track & level to resume when the learner clicks "Continue".
 */
export function getLastPracticedTrackLevel(attempts: AttemptRecord[]): {
  trackId: TrackId;
  level: ChallengeLevel;
  label: string;
} {
  if (attempts.length === 0) {
    return { trackId: 'basics', level: 1, label: 'Basics · Level 1' };
  }
  const latest = attempts[0];
  const { trackId, level } = parseChallengeLocation(latest.challengeId);
  const trackName = TRACKS.find((t) => t.id === trackId)?.name || 'Basics';
  return { trackId, level, label: `${trackName} · Level ${level}` };
}

/**
 * Adaptive recommendation: finds the learner's weakest of the 5 skills
 * and selects the next unpassed level in the track that trains that skill.
 */
export function getRecommendedNextChallenge(
  attempts: AttemptRecord[],
  challengeProgress: Record<string, ChallengeProgressRecord>
): {
  trackId: TrackId;
  level: ChallengeLevel;
  weakestSkillLabel: string;
  reason: string;
} {
  const stats = getTrackLevelStats(challengeProgress);

  // Brand-new learner: start at Basics Level 1
  if (attempts.length === 0) {
    return {
      trackId: 'basics',
      level: 1,
      weakestSkillLabel: 'Clarity',
      reason: 'Great starting point to build core Clarity & Context habits',
    };
  }

  // Find the weakest of the 5 skills
  const averages = computeFiveSkillAverages(attempts);
  const weakest = [...averages].sort((a, b) => a.scoreOutOf100 - b.scoreOutOf100)[0];

  // Map each of the 5 skills to its primary training track
  const skillToTrack: Record<SkillKey, TrackId> = {
    clarity: 'basics',
    context: 'role-tone',
    format: 'structured-output',
    goalFit: 'reasoning',
    constraints: 'coding',
  };

  let targetTrack = skillToTrack[weakest.key];
  let targetLevel: ChallengeLevel | null = null;

  const findNextUnpassedLevel = (tId: TrackId): ChallengeLevel | null => {
    for (const lvl of [1, 2, 3, 4] as ChallengeLevel[]) {
      if (!stats[tId][lvl].passed) return lvl;
    }
    return null;
  };

  targetLevel = findNextUnpassedLevel(targetTrack);

  // If the primary track is already 100% passed, check safety or any remaining track
  if (targetLevel === null) {
    for (const track of TRACKS) {
      const nextLvl = findNextUnpassedLevel(track.id);
      if (nextLvl !== null) {
        targetTrack = track.id;
        targetLevel = nextLvl;
        break;
      }
    }
  }

  const finalLevel: ChallengeLevel = targetLevel ?? 4;
  const trackName = TRACKS.find((t) => t.id === targetTrack)?.name || 'Basics';

  return {
    trackId: targetTrack,
    level: finalLevel,
    weakestSkillLabel: weakest.label,
    reason: `Targets your weakest skill (${weakest.label}: ${weakest.scoreOutOf20}/20) in ${trackName} Level ${finalLevel}`,
  };
}
