import { useNavigate } from 'react-router-dom';
import { ArrowRight, Dumbbell, Play } from 'lucide-react';
import { SilkBackgroundAnimation } from '../components/ui/silk-background-animation';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const navigate = useNavigate();
  const { continueAsGuest, mode } = useAuth();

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

  return (
    <SilkBackgroundAnimation>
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
              Prompt Gym
            </span>
          </h1>

          <p
            className="animate-fade-in-up-delay-1 mt-5 max-w-lg text-lg font-medium leading-relaxed text-slate-200 sm:text-xl"
            style={{ textWrap: 'balance' }}
          >
            Learn to talk to AI by playing a game
          </p>

          <p className="animate-fade-in-up-delay-1 mt-3 max-w-md text-sm leading-relaxed text-slate-400">
            Bite-sized missions, instant AI coaching, and practical templates built for college students and beginners.
          </p>

          <div className="animate-fade-in-up-delay-2 mt-9 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-4">
            <button
              type="button"
              onClick={handleStartTraining}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-7 py-3 text-base font-semibold text-white shadow-lg shadow-violet-700/25 transition-all duration-200 hover:brightness-110 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <span>Start training</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleTryAsGuest}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#110d22]/80 px-7 py-3 text-base font-semibold text-slate-100 backdrop-blur-md transition-all duration-200 hover:border-cyan-400/40 hover:bg-[#110d22] active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <Play className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>Try as guest</span>
            </button>
          </div>
        </div>
      </main>
    </SilkBackgroundAnimation>
  );
}
