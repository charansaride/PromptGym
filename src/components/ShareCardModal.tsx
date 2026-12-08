import React, { useState } from 'react';
import { Download, Share2, Trophy, X } from 'lucide-react';
import { getRankForXp } from '../data/curriculum';
import { useAuth } from '../context/AuthContext';

interface ShareCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  challengeTitle: string;
  score: number;
  xpEarned: number;
  promptText: string;
  displayName: string;
  totalXp: number;
}

export function ShareCardModal({
  isOpen,
  onClose,
  challengeTitle,
  score,
  xpEarned,
  promptText,
  displayName,
  totalXp,
}: ShareCardModalProps) {
  const { t, formatNumberValue, language } = useAuth();
  const [includePrompt, setIncludePrompt] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const rank = getRankForXp(totalXp);
  const avatar = (() => {
    try {
      return window.localStorage.getItem('prompt_gym_avatar') || '👩‍💻';
    } catch {
      return '👩‍💻';
    }
  })();

  const handleShare = async () => {
    const shareText = `🚀 I just scored ${score}/100 on "${challengeTitle}" in Prompt Gym! Earned +${xpEarned} XP. Rank: ${rank.title}.`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Prompt Gym Achievement',
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText + (includePrompt ? `\nPrompt: ${promptText}` : ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore
    }
  };

  const handleDownloadCard = () => {
    const textContent = `=================================\nPROMPT GYM CERTIFICATE OF ACHIEVEMENT\n=================================\nStudent: ${displayName}\nRank: ${rank.title} (${totalXp} XP)\nChallenge: ${challengeTitle}\nScore: ${score}/100 (+${xpEarned} XP)\n${includePrompt ? `\nPrompt Used:\n${promptText}\n` : ''}\nDate: ${new Date().toLocaleDateString()}\n=================================`;
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PromptGym_${challengeTitle.replace(/[^a-zA-Z0-9]/g, '_')}_Certificate.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg rounded-[32px] border border-white/25 bg-[#141028]/95 p-6 sm:p-8 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400">
            <Trophy className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider">{t('shareAchievement')}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-slate-300 hover:bg-white/20 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Share Card Preview Box */}
        <div className="mt-6 rounded-3xl border border-cyan-500/40 bg-gradient-to-br from-violet-950/60 via-[#110d22] to-cyan-950/40 p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 h-32 w-32 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-2xl shadow-md">
                {avatar}
              </div>
              <div>
                <p className="text-base font-bold text-white">{displayName}</p>
                <p className="text-xs text-cyan-300">{rank.title} · {formatNumberValue(totalXp)} XP</p>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-xs font-medium text-slate-400">{t('bestScore')}</span>
              <span className="text-2xl font-extrabold text-emerald-400">{formatNumberValue(score)}/100</span>
            </div>
          </div>

          <div className="mt-5 border-t border-white/10 pt-4">
            <p className="text-xs text-slate-400">
              {language === 'te' ? 'పూర్తయిన ఛాలెంజ్' : language === 'hi' ? 'पूरा हुआ चैलेंज' : 'Challenge Completed'}
            </p>
            <p className="mt-0.5 text-sm font-bold text-white">{challengeTitle}</p>
            <p className="mt-1 text-xs text-cyan-300 font-semibold">+ {formatNumberValue(xpEarned)} XP {t('xpEarned')}</p>
          </div>

          {includePrompt && (
            <div className="mt-4 border-t border-white/10 pt-3">
              <p className="text-[11px] font-semibold text-slate-400">{t('promptText')}:</p>
              <p className="mt-1 max-h-24 overflow-y-auto rounded-xl bg-black/30 p-2.5 text-xs text-slate-200 font-mono whitespace-pre-wrap">
                {promptText}
              </p>
            </div>
          )}
        </div>

        {/* Checkbox option */}
        <div className="mt-5 flex items-center gap-3">
          <input
            type="checkbox"
            id="include-prompt-checkbox"
            checked={includePrompt}
            onChange={(e) => setIncludePrompt(e.target.checked)}
            className="h-4 w-4 rounded border-white/20 bg-white/15 text-cyan-500 focus:ring-0 cursor-pointer"
          />
          <label htmlFor="include-prompt-checkbox" className="text-xs text-slate-300 cursor-pointer">
            {language === 'te'
              ? 'షేర్ కార్డ్‌లో నా ప్రాంప్ట్ టెక్స్ట్‌ని చేర్చండి'
              : language === 'hi'
              ? 'शेयर कार्ड में मेरा प्रॉम्प्ट टेक्स्ट शामिल करें'
              : 'Include my prompt text in the share card'}
          </label>
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleDownloadCard}
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/10"
          >
            <Download className="h-4 w-4" />
            <span>
              {language === 'te'
                ? 'సర్టిఫికెట్ డౌన్‌లోడ్'
                : language === 'hi'
                ? 'प्रमाणपत्र डाउनलोड करें'
                : 'Download Certificate'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              void handleShare();
            }}
            className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-3 text-xs font-semibold text-white shadow-lg transition-all hover:brightness-110"
          >
            <Share2 className="h-4 w-4" />
            <span>{copied ? t('copied') : t('shareAchievement')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
