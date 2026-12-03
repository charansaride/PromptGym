import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Dumbbell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AppHeader() {
  const { displayName, mode, signOutUser } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOutUser();
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1.5 border-b-2 ${
      isActive
        ? 'border-cyan-400 text-white'
        : 'border-transparent text-slate-400 hover:text-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090714]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand mark */}
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-sm">
            <Dumbbell className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>Prompt Gym</span>
        </Link>

        {/* Zone 2: Navigation links */}
        <nav aria-label="Primary" className="hidden sm:flex items-center gap-7">
          <NavLink to="/dashboard" className={navLinkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/challenge" className={navLinkClass}>
            Challenge
          </NavLink>
          <NavLink to="/library" className={navLinkClass}>
            Library
          </NavLink>
          <NavLink to="/progress" className={navLinkClass}>
            Progress
          </NavLink>
        </nav>

        {/* Zone 3: User identity + Sign out */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <span
            className="max-w-[120px] sm:max-w-[180px] truncate text-sm font-medium text-slate-200"
            title={displayName}
          >
            {mode === 'guest' ? 'Guest' : displayName}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#110d22] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <LogOut className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex sm:hidden items-center justify-around border-t border-white/5 px-4 py-1.5"
      >
        <NavLink to="/dashboard" className={navLinkClass}>
          Dashboard
        </NavLink>
        <NavLink to="/challenge" className={navLinkClass}>
          Challenge
        </NavLink>
        <NavLink to="/library" className={navLinkClass}>
          Library
        </NavLink>
        <NavLink to="/progress" className={navLinkClass}>
          Progress
        </NavLink>
      </nav>
    </header>
  );
}
