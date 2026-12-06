import { UserProgressState } from './progressStore';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  maxProgress: number;
  getProgress: (state: UserProgressState) => number;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_pass',
    title: 'First Pass',
    description: 'Pass your first prompt challenge with a score of 70 or higher.',
    icon: '🎯',
    maxProgress: 1,
    getProgress: (state) => {
      const passed = Object.values(state.challengeProgress).some((p) => p.completed);
      return passed ? 1 : 0;
    },
  },
  {
    id: 'five_day_streak',
    title: '5-Day Streak',
    description: 'Practice prompt engineering for 5 consecutive days.',
    icon: '🔥',
    maxProgress: 5,
    getProgress: (state) => Math.min(5, state.profile.streakDays),
  },
  {
    id: 'perfect_100',
    title: 'Perfect 100',
    description: 'Achieve a flawless score of 100 on any challenge attempt.',
    icon: '⭐',
    maxProgress: 1,
    getProgress: (state) => {
      const has100 = state.attempts.some((a) => a.score === 100);
      return has100 ? 1 : 0;
    },
  },
  {
    id: 'boss_level',
    title: 'Boss Level',
    description: 'Successfully conquer any Level 4 track boss mission.',
    icon: '👑',
    maxProgress: 1,
    getProgress: (state) => {
      const hasBoss = Object.keys(state.challengeProgress).some(
        (cid) => cid.endsWith('_4') && state.challengeProgress[cid].completed
      );
      return hasBoss ? 1 : 0;
    },
  },
  {
    id: 'night_owl',
    title: 'Night Owl',
    description: 'Submit a prompt challenge between 11 PM and 4 AM.',
    icon: '🦉',
    maxProgress: 1,
    getProgress: (state) => {
      const night = state.attempts.some((a) => {
        const hour = new Date(a.createdAtIso).getHours();
        return hour >= 23 || hour < 4;
      });
      return night ? 1 : 0;
    },
  },
  {
    id: 'polyglot',
    title: 'Track Explorer',
    description: 'Complete challenges across at least 3 different learning tracks.',
    icon: '🗺️',
    maxProgress: 3,
    getProgress: (state) => {
      const tracks = new Set(
        Object.keys(state.challengeProgress)
          .filter((cid) => state.challengeProgress[cid].completed)
          .map((cid) => cid.split('_')[0])
      );
      return Math.min(3, tracks.size);
    },
  },
  {
    id: 'speed_demon',
    title: 'Speed Demon',
    description: 'Complete a challenge in Timed Mode under the countdown.',
    icon: '⚡',
    maxProgress: 1,
    getProgress: (state) => {
      // Checked via localStorage flag for timed completion
      try {
        return window.localStorage.getItem('prompt_gym_timed_completed') === 'true' ? 1 : 0;
      } catch {
        return 0;
      }
    },
  },
  {
    id: 'prompt_sculptor',
    title: 'Prompt Sculptor',
    description: 'Save 3 or more custom prompts to your Prompt Library.',
    icon: '📚',
    maxProgress: 3,
    getProgress: (state) => Math.min(3, state.savedPrompts.length),
  },
  {
    id: 'constraint_master',
    title: 'Constraint Master',
    description: 'Pass 3 challenges within the Advanced Constraints track.',
    icon: '🔒',
    maxProgress: 3,
    getProgress: (state) => {
      const passedConstraints = Object.keys(state.challengeProgress).filter(
        (cid) => cid.startsWith('constraints_') && state.challengeProgress[cid].completed
      ).length;
      return Math.min(3, passedConstraints);
    },
  },
  {
    id: 'test_runner',
    title: 'Test Runner',
    description: 'Submit a total of 10 prompt attempts across the gym.',
    icon: '🧪',
    maxProgress: 10,
    getProgress: (state) => Math.min(10, state.attempts.length),
  },
  {
    id: 'feedback_seeker',
    title: 'Feedback Seeker',
    description: 'Review and learn from 5 evaluation feedback summaries.',
    icon: '💡',
    maxProgress: 5,
    getProgress: (state) => Math.min(5, state.attempts.filter((a) => Boolean(a.feedbackSummary)).length),
  },
  {
    id: 'grandmaster',
    title: 'Grandmaster',
    description: 'Accumulate 1,000 total XP in Prompt Gym.',
    icon: '🏆',
    maxProgress: 1000,
    getProgress: (state) => Math.min(1000, state.profile.xp),
  },
];
