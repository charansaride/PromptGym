import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Dumbbell, Globe, Languages, Play, Target, CheckCircle2 } from 'lucide-react';
import { SilkBackgroundAnimation } from '../components/ui/silk-background-animation';
import { useAuth, useTranslation } from '../context/AuthContext';
import type { LanguageCode } from '../lib/i18n';

export function LandingPage() {
  const navigate = useNavigate();
  const { continueAsGuest, mode } = useAuth();
  const { language, setLanguage, t } = useTranslation();

  const handleStartTraining = () => {
    if (mode === 'google') {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  const handleTryAsGuest = () => {
    continueAsGuest();
    navigate('/dashboard');
  };

  const features = [
    {
      title: t('feat1Title'),
      description: t('feat1Desc'),
      icon: Clock,
      color: 'text-violet-400',
    },
    {
      title: t('feat2Title'),
      description: t('feat2Desc'),
      icon: Target,
      color: 'text-cyan-400',
    },
    {
      title: t('feat3Title'),
      description: t('feat3Desc'),
      icon: CheckCircle2,
      color: 'text-emerald-400',
    },
    {
      title: t('feat4Title'),
      description: t('feat4Desc'),
      icon: Languages,
      color: 'text-amber-400',
    },
  ];

  return (
    <SilkBackgroundAnimation>
      {/* Top Glass Language Switcher */}
      <header className="w-full max-w-6xl mx-auto px-5 pt-4 pb-2 flex justify-end items-center z-20">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[rgba(255,255,255,0.06)] dark:bg-[rgba(255,255,255,0.04)] backdrop-blur-[14px] saturate-[170%] brightness-[1.08] border border-white/50 dark:border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),inset_0_-1px_0_rgba(255,255,255,0.1),0_8px_28px_rgba(40,20,90,0.1)]">
          <Globe className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            className="text-[13px] font-semibold text-slate-100 bg-transparent focus:outline-none cursor-pointer pr-1"
            aria-label="Select Language"
          >
            <option value="en" className="bg-[#110d22] text-slate-100">English</option>
            <option value="te" className="bg-[#110d22] text-slate-100">తెలుగు</option>
            <option value="hi" className="bg-[#110d22] text-slate-100">हिन्दी</option>
          </select>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-5 py-16 text-center">
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center">
          <div className="animate-fade-in-up mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#110d22]/80 shadow-lg shadow-violet-950/40 backdrop-blur-md">
            <Dumbbell className="h-7 w-7 text-cyan-300" aria-hidden="true" />
          </div>

          <h1
            className="animate-fade-in-up text-5xl font-extrabold tracking-tight text-white sm:text-6xl md:text-7xl"
            style={{ textWrap: 'balance' }}
          >
            <span className="bg-gradient-to-r from-white via-violet-100 to-cyan-200 bg-clip-text text-transparent">
              {t('landingTitle')}
            </span>
          </h1>

          <p
            className="animate-fade-in-up-delay-1 mt-5 max-w-lg text-lg font-medium leading-relaxed text-slate-200 sm:text-xl"
            style={{ textWrap: 'balance' }}
          >
            {t('landingTagline')}
          </p>

          <p className="animate-fade-in-up-delay-1 mt-3 max-w-md text-sm leading-relaxed text-slate-400">
            {t('landingDescription')}
          </p>

          <div className="animate-fade-in-up-delay-2 mt-9 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-4">
            <button
              type="button"
              onClick={handleStartTraining}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-7 py-3 text-base font-semibold text-white shadow-lg shadow-violet-700/25 transition-all duration-200 hover:brightness-110 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <span>{t('startTraining')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleTryAsGuest}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#110d22]/80 px-7 py-3 text-base font-semibold text-slate-100 backdrop-blur-md transition-all duration-200 hover:border-cyan-400/40 hover:bg-[#110d22] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <Play className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>{t('tryAsGuest')}</span>
            </button>
          </div>
        </div>

        {/* Features section reachable by scrolling */}
        <section aria-label={t('whatYouGet')} className="animate-fade-in-up mt-20 w-full max-w-3xl text-left">
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl text-center mb-6">
            {t('whatYouGet')}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/12 bg-[#110d22]/80 p-5 backdrop-blur-md shadow-lg transition-transform duration-200 hover:border-white/20"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#090714]/80">
                      <Icon className={`h-5 w-5 ${item.color}`} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </SilkBackgroundAnimation>
  );
}
