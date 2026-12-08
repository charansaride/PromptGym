import React, { useState } from 'react';
import { ArrowRight, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AVATAR_PRESETS = [
  '👩‍💻', '👨‍💻', '🚀', '🧠', '⭐', '🦉', '🦊', '🐯',
  '⚡', '🎯', '🔮', '💡', '🎨', '📚', '🏆', '💎'
];

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OnboardingModal({ isOpen, onClose }: OnboardingModalProps) {
  const { displayName, progress, t, language } = useAuth();
  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState<string>(displayName === 'Guest' ? '' : displayName);
  const [selectedAvatar, setSelectedAvatar] = useState<string>('👩‍💻');
  const [learningGoal, setLearningGoal] = useState<string>('Student');

  if (!isOpen) return null;

  const handleFinish = () => {
    try {
      window.localStorage.setItem('prompt_gym_onboarded', 'true');
      if (name.trim()) {
        progress.profile.displayName = name.trim().slice(0, 24);
      }
      window.localStorage.setItem('prompt_gym_avatar', selectedAvatar);
      window.localStorage.setItem('prompt_gym_goal', learningGoal);
    } catch {
      // Ignore
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-[32px] border border-white/20 bg-[#141028]/95 p-6 sm:p-8 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider">{t('welcomeToGym')}</span>
          </div>
          <span className="text-xs font-medium text-slate-400">{t('stepOf', { current: step, total: 3 })}</span>
        </div>

        {step === 1 && (
          <div className="mt-6 flex flex-col gap-4">
            <h2 className="text-xl font-bold">{t('whatCallYou')}</h2>
            <p className="text-xs text-slate-300">
              {language === 'te'
                ? 'మీ పేరు మీ డ్యాష్‌బోర్డ్, ప్రయత్నాలు మరియు సర్టిఫికెట్‌లలో కనిపిస్తుంది.'
                : language === 'hi'
                ? 'आपका नाम आपके डैशबोर्ड, प्रयासों और प्रमाणपत्रों पर दिखाई देगा।'
                : 'Your display name will appear on your dashboard greeting, attempts, and certificates.'}
            </p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              maxLength={24}
              className="mt-2 w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        )}

        {step === 2 && (
          <div className="mt-6 flex flex-col gap-4">
            <h2 className="text-xl font-bold">{t('pickPreset')}</h2>
            <p className="text-xs text-slate-300">
              {language === 'te'
                ? 'మీ ప్రయాణాన్ని సూచించే చిహ్నాన్ని ఎంచుకోండి.'
                : language === 'hi'
                ? 'अपनी यात्रा का प्रतिनिधित्व करने वाला अवतार चुनें।'
                : 'Select an icon that represents your prompt engineering journey.'}
            </p>
            <div className="grid grid-cols-4 gap-3 py-2">
              {AVATAR_PRESETS.slice(0, 8).map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl border text-2xl transition-all ${
                    selectedAvatar === avatar
                      ? 'border-cyan-400 bg-cyan-950/40 shadow-lg scale-105'
                      : 'border-white/10 bg-white/5 hover:border-white/25'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-6 flex flex-col gap-4">
            <h2 className="text-xl font-bold">{t('learningGoal')}</h2>
            <p className="text-xs text-slate-300">
              {language === 'te'
                ? 'మీ స్థాయికి తగిన సలహాలను అందిస్తుంది.'
                : language === 'hi'
                ? 'आपके करियर स्तर के लिए अनुकूल सिफारिशें।'
                : 'Tailors prompt recommendations for your career level.'}
            </p>
            <div className="flex flex-col gap-2.5">
              {['Beginner', 'Student', 'Developer', 'Teacher'].map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setLearningGoal(goal)}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-all ${
                    learningGoal === goal
                      ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <span>{goal}</span>
                  {learningGoal === goal && <User className="h-4 w-4 text-cyan-400" />}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            {t('cancel')}
          </button>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
              >
                Back
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:brightness-110"
              >
                <span>{t('continue')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-500 px-6 py-2.5 text-xs font-semibold text-white shadow-md hover:brightness-110"
              >
                <span>{t('startTraining')}</span>
                <Sparkles className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
