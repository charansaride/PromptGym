import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Dumbbell, Loader2, UserRound } from 'lucide-react';
import { SilkBackgroundAnimation } from '../components/ui/silk-background-animation';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { mode, authLoading, authError, clearAuthError, signInWithGoogle, continueAsGuest } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (mode === 'google') {
      navigate('/dashboard', { replace: true });
    }
  }, [mode, navigate]);

  const handleGoogleLogin = async () => {
    const ok = await signInWithGoogle();
    if (ok) {
      navigate('/dashboard');
    }
  };

  const handleGuestLogin = () => {
    continueAsGuest();
    navigate('/dashboard');
  };

  return (
    <SilkBackgroundAnimation>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="mb-6 flex justify-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md px-2 py-1"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Prompt Gym</span>
            </Link>
          </div>

          <section
            aria-label="Sign in to Prompt Gym"
            className="rounded-2xl border border-white/12 bg-[#110d22]/75 p-7 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-8"
          >
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-md">
                <Dumbbell className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Step into Prompt Gym
              </h1>
              <p className="mt-2 text-sm text-slate-300">
                Save your XP, streaks, and completed prompt missions across devices.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-950/50 p-3.5 text-left text-sm text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                <div className="flex-1">
                  <p>{authError}</p>
                </div>
                <button
                  type="button"
                  onClick={clearAuthError}
                  className="text-xs font-medium text-rose-300 underline hover:text-white"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                disabled={authLoading}
                onClick={handleGoogleLogin}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-700/20 transition-all duration-200 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Signing in with Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={authLoading}
                onClick={handleGuestLogin}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-cyan-400/40 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <UserRound className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                <span>Continue as guest</span>
              </button>
            </div>

            <p className="mt-5 text-center text-xs text-slate-400">
              Guests keep progress on this device only.
            </p>
          </section>
        </div>
      </main>
    </SilkBackgroundAnimation>
  );
}
