import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2, ShieldCheck, Trophy, Zap, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import { LiquidGlassBackground } from '../components/ui/liquid-glass';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { signInWithGoogle, authError, clearAuthError } = useAuth();
  const [loading, setLoading] = useState(false);
  const [successToast, setSuccessToast] = useState(false);

  const handleSignIn = async () => {
    clearAuthError();
    setLoading(true);
    try {
      const ok = await signInWithGoogle();
      if (ok) {
        setSuccessToast(true);
        setTimeout(() => {
          navigate('/dashboard');
        }, 1800);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 bg-[#F4F0FF] dark:bg-[#0B0A1F] text-[#1C1B33] dark:text-white transition-colors duration-500">
      <LiquidGlassBackground />

      <button
        type="button"
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 rounded-full glass-regular text-xs font-semibold hover:bg-white/40 dark:hover:bg-white/15 transition-all"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Home</span>
      </button>

      <div className="w-full max-w-md rounded-[36px] border border-white/40 bg-white/90 dark:bg-[#151329]/95 p-8 sm:p-10 text-[#1C1B33] dark:text-white shadow-2xl backdrop-blur-3xl relative overflow-hidden animate-fade-in">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-44 w-44 rounded-full bg-[#7C4DFF]/20 blur-3xl pointer-events-none" />

        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7C4DFF] text-white shadow-lg shadow-violet-500/30">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">Prompt Gym</h1>
            <p className="text-xs text-[#6B6A85] dark:text-slate-400">Cloud Authentication</p>
          </div>
        </div>

        {successToast ? (
          <div className="py-12 text-center flex flex-col items-center gap-3 animate-fade-in">
            <div className="h-16 w-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold">Signed in successfully!</h3>
            <p className="text-xs text-slate-400">Loading your dashboard...</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">Welcome back</h2>
              <p className="mt-1.5 text-xs text-[#6B6A85] dark:text-slate-400 leading-relaxed">
                Sign in with Google to sync your prompt challenge progress, streak, and XP.
              </p>
            </div>

            <div className="flex flex-col gap-3.5 py-2">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-[#7C4DFF] shrink-0">
                  <Zap className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold">Real-time cloud sync across devices</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500 shrink-0">
                  <Trophy className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold">Join the global XP leaderboard</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-500 shrink-0">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold">Secure, encrypted authentication</span>
              </div>
            </div>

            {authError && (
              <div className="flex items-start gap-2 rounded-2xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-500">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  void handleSignIn();
                }}
                className="w-full flex items-center justify-center gap-3 py-4 rounded-full bg-[#7C4DFF] font-bold text-sm text-white shadow-xl shadow-violet-500/30 hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Connecting to Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('/')}
                className="py-3 text-xs font-semibold text-[#6B6A85] dark:text-slate-400 hover:text-black dark:hover:text-white transition-colors"
              >
                Maybe later
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
