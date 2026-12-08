import { useEffect } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, X, XCircle } from 'lucide-react';
import { TrackDefinition } from '../data/tracksAndChallenges';
import { useAuth } from '../context/AuthContext';

interface MiniLessonModalProps {
  track: TrackDefinition;
  isOpen: boolean;
  onClose: () => void;
}

export function MiniLessonModal({ track, isOpen, onClose }: MiniLessonModalProps) {
  const { language } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { miniLesson } = track;

  const labels = {
    takeaways:
      language === 'te'
        ? 'ముఖ్యమైన ముఖ్యాంశాలు'
        : language === 'hi'
        ? 'मुख्य सीखें'
        : 'Key Takeaways',
    weakPrompt:
      language === 'te'
        ? 'బలహీనమైన ప్రాంప్ట్'
        : language === 'hi'
        ? 'कमजोर प्रॉम्प्ट'
        : 'Weak Prompt',
    strongPrompt:
      language === 'te'
        ? 'బలమైన ప్రాంప్ట్'
        : language === 'hi'
        ? 'मजबूत प्रॉम्प्ट'
        : 'Strong Prompt',
    startTrack:
      language === 'te'
        ? 'అర్థమైంది — ట్రాక్ ప్రారంభించండి'
        : language === 'hi'
        ? 'समझ गया — ट्रैक शुरू करें'
        : 'Got it — Start Track',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mini-lesson-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#110d22] p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium text-cyan-300">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Track {String(track.order).padStart(2, '0')}: {track.name} · {miniLesson.durationLabel}
              </span>
            </p>
            <h2 id="mini-lesson-title" className="mt-1.5 text-xl font-bold text-white sm:text-2xl">
              {miniLesson.headline}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close mini-lesson"
            className="rounded-lg border border-white/10 p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Key Takeaways */}
        <div className="mt-5 border-t border-white/10 pt-4">
          <h3 className="text-xs font-semibold text-slate-300">{labels.takeaways}</h3>
          <ul className="mt-2.5 flex flex-col gap-2 text-sm text-slate-200">
            {miniLesson.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1 text-xs font-bold tabular-nums text-cyan-400">
                  0{idx + 1}.
                </span>
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Good vs Bad Comparison */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 border-t border-white/10 pt-5 sm:grid-cols-2">
          <div className="rounded-xl border border-rose-500/25 bg-[#090714] p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
              <XCircle className="h-4 w-4" aria-hidden="true" />
              <span>{labels.weakPrompt}</span>
            </div>
            <p className="mt-2 font-mono text-xs leading-relaxed text-slate-200">
              &ldquo;{miniLesson.badPrompt}&rdquo;
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
              {miniLesson.badReason}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-[#090714] p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{language === 'te' ? 'బలమైన ప్రాంప్ట్' : language === 'hi' ? 'मजबूत प्रॉम्प्ट' : 'Strong Prompt'}</span>
            </div>
            <p className="mt-2 font-mono text-xs leading-relaxed text-slate-100">
              &ldquo;{miniLesson.goodPrompt}&rdquo;
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
              {miniLesson.goodReason}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:brightness-110"
          >
            <span>{labels.startTrack}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
