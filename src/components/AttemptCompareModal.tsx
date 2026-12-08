import React from 'react';
import { ArrowRight, Trophy, X } from 'lucide-react';
import { AttemptRecord } from '../lib/progressStore';
import { useAuth } from '../context/AuthContext';

interface AttemptCompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  attemptA: AttemptRecord | null;
  attemptB: AttemptRecord | null;
}

export function AttemptCompareModal({
  isOpen,
  onClose,
  attemptA,
  attemptB,
}: AttemptCompareModalProps) {
  const { t, formatDateValue, formatNumberValue } = useAuth();

  if (!isOpen || !attemptA || !attemptB) return null;

  const scoreDiff = attemptB.score - attemptA.score;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[32px] border border-white/25 bg-[#141028]/95 p-6 sm:p-8 text-white shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400">
            <Trophy className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider">{t('attemptHistory')}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-slate-300 hover:bg-white/25 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-slate-300">
          <span>Challenge: <strong className="text-white">{attemptA.challengeTitle}</strong></span>
          <span className={`font-bold ${scoreDiff > 0 ? 'text-emerald-400' : scoreDiff < 0 ? 'text-rose-400' : 'text-slate-300'}`}>
            {t('scoreDifference')}: {scoreDiff > 0 ? `+${scoreDiff}` : scoreDiff} {t('pts')}
          </span>
        </div>

        {/* Side by Side Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Attempt A */}
          <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0c091b] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">{t('attemptAOlder')}</span>
              <span className="text-sm font-bold text-violet-300">{formatNumberValue(attemptA.score)}/100</span>
            </div>
            <p className="text-[11px] text-slate-400">{formatDateValue(attemptA.createdAtIso)}</p>

            <div>
              <p className="text-xs font-semibold text-slate-300">{t('promptText')}:</p>
              <div className="mt-1.5 max-h-36 overflow-y-auto rounded-xl bg-black/40 p-3 text-xs font-mono text-slate-200 whitespace-pre-wrap">
                {attemptA.promptText}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-white/5 p-2">
                <p className="text-slate-400">{t('rubricClarity')}</p>
                <p className="mt-1 font-bold text-white">{formatNumberValue(attemptA.clarityScore)}</p>
              </div>
              <div className="rounded-xl bg-white/5 p-2">
                <p className="text-slate-400">{t('rubricContext')}</p>
                <p className="mt-1 font-bold text-white">{formatNumberValue(attemptA.contextScore)}</p>
              </div>
              <div className="rounded-xl bg-white/5 p-2">
                <p className="text-slate-400">{t('rubricConstraints')}</p>
                <p className="mt-1 font-bold text-white">{formatNumberValue(attemptA.constraintsScore)}</p>
              </div>
            </div>
          </div>

          {/* Attempt B */}
          <div className="flex flex-col gap-4 rounded-2xl border border-cyan-500/35 bg-[#0c091b] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-cyan-300">{t('attemptBNewer')}</span>
              <span className="text-sm font-bold text-cyan-300">{formatNumberValue(attemptB.score)}/100</span>
            </div>
            <p className="text-[11px] text-slate-400">{formatDateValue(attemptB.createdAtIso)}</p>

            <div>
              <p className="text-xs font-semibold text-slate-300">{t('promptText')}:</p>
              <div className="mt-1.5 max-h-36 overflow-y-auto rounded-xl bg-black/40 p-3 text-xs font-mono text-slate-200 whitespace-pre-wrap">
                {attemptB.promptText}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-white/5 p-2">
                <p className="text-slate-400">{t('rubricClarity')}</p>
                <p className="mt-1 font-bold text-white">{formatNumberValue(attemptB.clarityScore)}</p>
              </div>
              <div className="rounded-xl bg-white/5 p-2">
                <p className="text-slate-400">{t('rubricContext')}</p>
                <p className="mt-1 font-bold text-white">{formatNumberValue(attemptB.contextScore)}</p>
              </div>
              <div className="rounded-xl bg-white/5 p-2">
                <p className="text-slate-400">{t('rubricConstraints')}</p>
                <p className="mt-1 font-bold text-white">{formatNumberValue(attemptB.constraintsScore)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-xs font-semibold text-white shadow-md hover:brightness-110"
          >
            {t('closeComparison')}
          </button>
        </div>
      </div>
    </div>
  );
}
