import React, { useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { Trophy, User } from 'lucide-react';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

interface LeaderboardUser {
  uid: string;
  displayName: string;
  xp: number;
}

export function LeaderboardSection() {
  const { mode, firebaseUser, progress, t, formatNumberValue } = useAuth();
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function fetchLeaderboard() {
      if (mode !== 'google') {
        setLoading(false);
        return;
      }
      try {
        const q = query(collection(db, 'users'), orderBy('xp', 'desc'), limit(20));
        const snap = await getDocs(q);
        const list: LeaderboardUser[] = [];
        snap.forEach((d) => {
          const data = d.data();
          list.push({
            uid: String(data.uid || d.id),
            displayName: String(data.displayName || 'Student'),
            xp: Number(data.xp || 0),
          });
        });
        if (active) setUsers(list);
      } catch (err) {
        console.error('Leaderboard fetch error:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchLeaderboard();
    return () => {
      active = false;
    };
  }, [mode]);

  if (mode !== 'google') {
    return (
      <div className="rounded-2xl border border-white/15 bg-[#110d22] p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-md">
          <Trophy className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-bold text-white">{t('globalLeaderboard')}</h3>
        <p className="mt-1 text-xs text-slate-400">
          {t('signInToJoinLeaderboard')}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/15 bg-[#110d22] p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-md">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">{t('globalLeaderboard')}</h3>
            <p className="text-xs text-slate-400">{t('leaderboardSubtitle')}</p>
          </div>
        </div>
        <span className="text-xs font-semibold text-cyan-300">
          {t('yourXp')}: {formatNumberValue(progress.profile.xp)}
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-2">
        {loading ? (
          <p className="py-6 text-center text-xs text-slate-400">{t('loadingLeaderboard')}</p>
        ) : users.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">{t('noLeaderboardEntries')}</p>
        ) : (
          users.map((u, idx) => {
            const isMe = firebaseUser?.uid === u.uid;
            return (
              <div
                key={u.uid}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 transition-colors ${
                  isMe
                    ? 'border-cyan-400/50 bg-cyan-950/30'
                    : 'border-white/10 bg-[#090714] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                    idx === 0 ? 'bg-amber-400 text-slate-950' : idx === 1 ? 'bg-slate-300 text-slate-950' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-white/10 text-slate-300'
                  }`}>
                    {idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-slate-400" />
                    <span className="text-sm font-semibold text-white">
                      {u.displayName} {isMe && '(You)'}
                    </span>
                  </div>
                </div>
                <span className="text-sm font-extrabold tabular-nums text-cyan-300">
                  {formatNumberValue(u.xp)} XP
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
