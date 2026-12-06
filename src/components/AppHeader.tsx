import React, { useState, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Compass,
  Sparkles,
  BookOpen,
  Trophy,
  User,
  LogOut,
  Globe,
  Sun,
  Download,
  RotateCcw,
  X,
  ChevronRight,
  ShieldCheck,
  Edit3,
  Bell,
  Sliders,
  FileDown,
  FileUp,
  Trash2,
  HelpCircle,
  Camera,
  Check,
} from 'lucide-react';
import { useAuth, useTranslation } from '../context/AuthContext';
import type { LanguageCode } from '../lib/i18n';

const AVATAR_PRESETS = [
  { id: 'av-1', bg: 'from-violet-500 to-cyan-400', emoji: '🧑‍💻' },
  { id: 'av-2', bg: 'from-pink-500 to-violet-600', emoji: '🚀' },
  { id: 'av-3', bg: 'from-amber-400 to-rose-500', emoji: '💡' },
  { id: 'av-4', bg: 'from-emerald-400 to-cyan-600', emoji: '⚡' },
  { id: 'av-5', bg: 'from-blue-500 to-indigo-600', emoji: '🎓' },
  { id: 'av-6', bg: 'from-fuchsia-500 to-pink-500', emoji: '🔥' },
  { id: 'av-7', bg: 'from-cyan-400 to-blue-500', emoji: '💻' },
  { id: 'av-8', bg: 'from-purple-500 to-pink-500', emoji: '✨' },
];

export function AppHeader() {
  const {
    displayName,
    mode,
    signOutUser,
    resetGuestProgress,
    theme,
    setTheme,
    reduceGlass,
    setReduceGlass,
    progress,
  } = useAuth();
  const { language, setLanguage, t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'signout' | 'reset' | 'clear' | null>(null);

  // Profile fields
  const [editName, setEditName] = useState(displayName);
  const [editBio, setEditBio] = useState('Learning AI prompt engineering one challenge at a time.');
  const [editGoal, setEditGoal] = useState<'Beginner' | 'Student' | 'Developer' | 'Teacher'>('Student');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(AVATAR_PRESETS[0].id);
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);

  // Settings states
  const [haptics, setHaptics] = useState(true);
  const [textSize, setTextSize] = useState(100);
  const [dailyReminder, setDailyReminder] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const navItems = [
    { path: '/dashboard', label: t('navDashboard'), icon: Compass },
    { path: '/challenge', label: t('navChallenge'), icon: Sparkles },
    { path: '/library', label: t('navLibrary'), icon: BookOpen },
    { path: '/progress', label: t('navProgress'), icon: Trophy },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleExecuteAction = async () => {
    if (confirmAction === 'signout') {
      await signOutUser();
      setConfirmAction(null);
      setAccountSheetOpen(false);
      navigate('/');
    } else if (confirmAction === 'reset' || confirmAction === 'clear') {
      resetGuestProgress();
      setConfirmAction(null);
      setAccountSheetOpen(false);
    }
  };

  const handleLeaveGuestMode = () => {
    setAccountSheetOpen(false);
    navigate('/');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        // Compress & resize to data url stored in localStorage / state
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 256;
          canvas.height = 256;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, 256, 256);
            const compressed = canvas.toDataURL('image/jpeg', 0.85);
            setCustomPhotoUrl(compressed);
            localStorage.setItem('prompt_gym_custom_avatar', compressed);
          }
        };
        img.src = result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportProgress = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(progress, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `prompt_gym_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getInitials = (name: string) => {
    if (!name || name === 'Guest') return 'G';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <>
      {/* Top Navigation Bar with Avatar / Account Button */}
      <div className="sticky top-0 z-30 w-full px-4 pt-3 pb-2 flex justify-end items-center max-w-6xl mx-auto pointer-events-none">
        <button
          type="button"
          onClick={() => setAccountSheetOpen(true)}
          className="pointer-events-auto flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(255,255,255,0.06)] dark:bg-[rgba(255,255,255,0.04)] backdrop-blur-[14px] saturate-[170%] brightness-[1.08] border border-white/50 dark:border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),inset_0_-1px_0_rgba(255,255,255,0.1),0_8px_28px_rgba(40,20,90,0.1)] transition-transform active:scale-95"
          aria-label="Open account menu"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7C4DFF] text-white text-[12px] font-bold shadow-sm overflow-hidden">
            {customPhotoUrl ? (
              <img src={customPhotoUrl} alt="Avatar" className="h-full w-full object-cover" />
            ) : mode === 'guest' ? (
              <User className="h-3.5 w-3.5" />
            ) : (
              getInitials(displayName)
            )}
          </div>
          <span className="text-[13px] font-semibold text-[#1C1B33] dark:text-white pr-1 truncate max-w-[120px]">
            {mode === 'guest' ? 'Guest' : displayName}
          </span>
        </button>
      </div>

      {/* Desktop macOS Sidebar */}
      <aside
        aria-label="Desktop Sidebar"
        className="hidden lg:flex flex-col fixed top-6 bottom-6 left-6 w-64 rounded-[32px] bg-[rgba(255,255,255,0.06)] dark:bg-[rgba(255,255,255,0.04)] backdrop-blur-[14px] saturate-[170%] brightness-[1.08] border border-white/50 dark:border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),inset_0_-1px_0_rgba(255,255,255,0.1),0_8px_28px_rgba(40,20,90,0.1)] p-5 z-40 justify-between"
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#7C4DFF] text-white shadow-md shadow-violet-500/30">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-[#1C1B33] dark:text-white">
                Prompt Gym
              </h1>
              <p className="text-[12px] text-[#6B6A85] dark:text-slate-400">
                AI Prompt Academy
              </p>
            </div>
          </div>

          <nav className="flex flex-col gap-1.5" aria-label="Sidebar Navigation">
            {navItems.map((item) => {
              const active = isActive(item.path);
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative flex items-center gap-3 px-4 py-3 rounded-2xl text-[17px] font-semibold transition-all duration-300 ${
                    active
                      ? 'bg-[#7C4DFF] text-white shadow-lg shadow-violet-500/30'
                      : 'text-[#1C1B33] dark:text-slate-200 hover:bg-white/40 dark:hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-3 pt-4 border-t border-black/[0.06] dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => setAccountSheetOpen(true)}
            className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-white/20 dark:bg-white/05 hover:bg-white/40 transition-colors text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7C4DFF] text-white font-bold text-xs overflow-hidden">
                {customPhotoUrl ? (
                  <img src={customPhotoUrl} alt="Avatar" className="h-full w-full object-cover" />
                ) : mode === 'guest' ? (
                  <User className="h-3.5 w-3.5" />
                ) : (
                  getInitials(displayName)
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-[#1C1B33] dark:text-white truncate">
                  {mode === 'guest' ? 'Guest Learner' : displayName}
                </p>
                <p className="text-[11px] text-[#6B6A85] dark:text-slate-400 capitalize">
                  {mode} mode
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#6B6A85] shrink-0" />
          </button>
        </div>
      </aside>

      {/* Mobile Floating Horizontal Capsule Tab Bar */}
      <nav
        aria-label="Mobile Navigation Bar"
        className="fixed bottom-[calc(env(safe-area-inset-bottom)+12px)] left-1/2 -translate-x-1/2 w-[min(92vw,400px)] h-[64px] rounded-[32px] bg-[rgba(255,255,255,0.06)] dark:bg-[rgba(255,255,255,0.04)] backdrop-blur-[14px] saturate-[170%] brightness-[1.08] border border-white/50 dark:border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),inset_0_-1px_0_rgba(255,255,255,0.1),0_8px_28px_rgba(40,20,90,0.1)] px-2 flex flex-row justify-around items-center z-40 lg:hidden"
      >
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`relative flex flex-col items-center justify-center w-20 h-12 rounded-[26px] transition-all duration-300 ${
                active
                  ? 'bg-[#7C4DFF]/18 text-[#7C4DFF] shadow-sm font-semibold'
                  : 'text-[#6B6A85] dark:text-slate-400 hover:text-[#1C1B33] dark:hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5 mb-0.5" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-tight">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Large Glass Bottom Sheet (Account, Profile & Settings) */}
      {accountSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center bg-black/45 backdrop-blur-md animate-fade-in">
          <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-[36px] sm:rounded-[36px] bg-white/88 dark:bg-[#151329]/88 backdrop-blur-[36px] border border-white/70 dark:border-white/20 p-6 shadow-2xl animate-fade-in-up">
            {/* Drag handle */}
            <div className="w-12 h-1.5 bg-black/20 dark:bg-white/20 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
              <h2 className="text-[20px] font-bold text-[#1C1B33] dark:text-white">
                {editingProfile ? 'Edit Profile' : 'Account & Settings'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  if (editingProfile) {
                    setEditingProfile(false);
                  } else {
                    setAccountSheetOpen(false);
                    setConfirmAction(null);
                  }
                }}
                className="h-8 w-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[#6B6A85] hover:text-black dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {confirmAction ? (
              <div className="py-8 text-center flex flex-col items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center">
                  <RotateCcw className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="text-[19px] font-bold text-[#1C1B33] dark:text-white">
                    {confirmAction === 'signout'
                      ? 'Sign out of Prompt Gym?'
                      : confirmAction === 'reset'
                      ? 'Reset guest progress?'
                      : 'Clear data on this device?'}
                  </h3>
                  <p className="text-[14px] text-[#6B6A85] dark:text-slate-400 mt-1.5 max-w-xs mx-auto">
                    {confirmAction === 'signout'
                      ? 'You can sign back in anytime to restore your cloud progress.'
                      : 'This will permanently remove all local attempts, streak, and XP on this device.'}
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full mt-4">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="flex-1 py-3.5 rounded-2xl bg-black/5 dark:bg-white/10 font-semibold text-[15px] text-[#1C1B33] dark:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleExecuteAction}
                    className="flex-1 py-3.5 rounded-2xl bg-rose-500 font-semibold text-[15px] text-white shadow-lg shadow-rose-500/30"
                  >
                    {confirmAction === 'signout' ? 'Sign out' : 'Confirm & Clear'}
                  </button>
                </div>
              </div>
            ) : editingProfile ? (
              /* PROFILE EDITOR */
              <div className="py-5 flex flex-col gap-5">
                <div className="flex flex-col items-center gap-3">
                  <div className="relative h-20 w-20 rounded-full bg-[#7C4DFF] text-white font-bold text-2xl overflow-hidden shadow-md flex items-center justify-center">
                    {customPhotoUrl ? (
                      <img src={customPhotoUrl} alt="Avatar" className="h-full w-full object-cover" />
                    ) : (
                      getInitials(editName)
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity text-white"
                    >
                      <Camera className="h-6 w-6" />
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-semibold text-[#7C4DFF] hover:underline"
                    >
                      Upload photo
                    </button>
                    {customPhotoUrl && (
                      <>
                        <span className="text-slate-400">·</span>
                        <button
                          type="button"
                          onClick={() => {
                            setCustomPhotoUrl(null);
                            localStorage.removeItem('prompt_gym_custom_avatar');
                          }}
                          className="text-xs font-semibold text-rose-500 hover:underline"
                        >
                          Remove photo
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Preset Avatars */}
                <div>
                  <label className="text-[13px] font-semibold text-[#6B6A85] dark:text-slate-400 block mb-2">
                    Or pick a glass gradient preset
                  </label>
                  <div className="grid grid-cols-4 gap-2.5">
                    {AVATAR_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setSelectedAvatar(preset.id);
                          setCustomPhotoUrl(null);
                        }}
                        className={`h-12 rounded-2xl bg-gradient-to-br ${preset.bg} flex items-center justify-center text-lg shadow-sm transition-transform hover:scale-105 ${
                          selectedAvatar === preset.id ? 'ring-2 ring-white ring-offset-2 ring-offset-[#7C4DFF]' : ''
                        }`}
                      >
                        {preset.emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Display Name */}
                <div>
                  <label className="text-[13px] font-semibold text-[#6B6A85] dark:text-slate-400 block mb-1">
                    Display Name (2 to 24 characters)
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.1] text-[15px] font-semibold text-[#1C1B33] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]"
                  />
                </div>

                {/* Bio */}
                <div>
                  <label className="text-[13px] font-semibold text-[#6B6A85] dark:text-slate-400 block mb-1">
                    Short Bio
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.08] dark:border-white/[0.1] text-[15px] font-medium text-[#1C1B33] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]"
                  />
                </div>

                {/* Learning Goal */}
                <div>
                  <label className="text-[13px] font-semibold text-[#6B6A85] dark:text-slate-400 block mb-1">
                    {t('learningGoal')}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { id: 'Beginner', label: t('beginner') },
                      { id: 'Student', label: t('student') },
                      { id: 'Developer', label: t('developer') },
                      { id: 'Teacher', label: t('teacher') },
                    ] as const).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setEditGoal(g.id)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                          editGoal === g.id
                            ? 'bg-[#7C4DFF] text-white border-[#7C4DFF] shadow-md shadow-violet-500/20'
                            : 'bg-black/[0.03] dark:bg-white/[0.05] text-[#1C1B33] dark:text-slate-300 border-black/[0.06] dark:border-white/[0.08]'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="flex-1 py-3.5 rounded-2xl bg-black/5 dark:bg-white/10 font-semibold text-[15px] text-[#1C1B33] dark:text-white"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (editName.trim().length >= 2) {
                        localStorage.setItem('prompt_gym_display_name', editName.trim());
                        localStorage.setItem('prompt_gym_bio', editBio);
                        localStorage.setItem('prompt_gym_goal', editGoal);
                      }
                      setEditingProfile(false);
                    }}
                    className="flex-1 py-3.5 rounded-2xl bg-[#7C4DFF] font-semibold text-[15px] text-white shadow-lg shadow-violet-500/30 hover:brightness-110"
                  >
                    {t('saveChanges')}
                  </button>
                </div>
              </div>
            ) : (
              /* MAIN ACCOUNT & SETTINGS SHEET */
              <div className="py-4 flex flex-col gap-5">
                {/* Header: Avatar, Name & Status */}
                <div className="flex items-center justify-between p-4 rounded-3xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.08]">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7C4DFF] text-white font-bold text-lg overflow-hidden shadow-md">
                      {customPhotoUrl ? (
                        <img src={customPhotoUrl} alt="Avatar" className="h-full w-full object-cover" />
                      ) : mode === 'guest' ? (
                        <User className="h-6 w-6" />
                      ) : (
                        getInitials(displayName)
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[17px] font-bold text-[#1C1B33] dark:text-white truncate">
                        {editName || (mode === 'guest' ? t('guestLearner') : displayName)}
                      </p>
                      <p className="text-[13px] text-[#6B6A85] dark:text-slate-400 truncate">
                        {mode === 'guest' ? t('guestDeviceNote') : mode}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(true)}
                    className="px-4 py-2 rounded-full bg-[#7C4DFF]/15 text-[#7C4DFF] font-semibold text-[13px] hover:bg-[#7C4DFF]/25 transition-colors shrink-0"
                  >
                    {t('editProfile')}
                  </button>
                </div>

                {/* Settings Groups */}
                <div className="flex flex-col gap-4">
                  <h3 className="px-2 text-[12px] font-semibold uppercase tracking-wider text-[#6B6A85] dark:text-slate-400">
                    {t('settings')}
                  </h3>
                  <div className="rounded-[24px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.05] dark:border-white/[0.08] overflow-hidden divide-y divide-black/[0.04] dark:divide-white/[0.06]">
                    <div className="flex items-center justify-between p-3.5">
                      <div className="flex items-center gap-3">
                        <Globe className="h-4 w-4 text-[#7C4DFF]" />
                        <span className="text-[15px] font-medium text-[#1C1B33] dark:text-white">{t('language')}</span>
                      </div>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                        className="text-[13px] font-semibold text-[#7C4DFF] bg-transparent focus:outline-none cursor-pointer"
                        aria-label="Language"
                      >
                        <option value="en" className="bg-white dark:bg-[#1A182E]">English</option>
                        <option value="te" className="bg-white dark:bg-[#1A182E]">తెలుగు</option>
                        <option value="hi" className="bg-white dark:bg-[#1A182E]">हिन्दी</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between p-3.5">
                      <div className="flex items-center gap-3">
                        <Sun className="h-4 w-4 text-[#7C4DFF]" />
                        <span className="text-[15px] font-medium text-[#1C1B33] dark:text-white">{t('appearance')}</span>
                      </div>
                      <select
                        value={theme}
                        onChange={(e) => setTheme(e.target.value as any)}
                        className="text-[13px] font-semibold text-[#7C4DFF] bg-transparent focus:outline-none cursor-pointer"
                        aria-label="Appearance"
                      >
                        <option value="Auto" className="bg-white dark:bg-[#1A182E]">{t('themeAuto')}</option>
                        <option value="Light" className="bg-white dark:bg-[#1A182E]">{t('themeLight')}</option>
                        <option value="Dark" className="bg-white dark:bg-[#1A182E]">{t('themeDark')}</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between p-3.5">
                      <div className="flex items-center gap-3">
                        <Sliders className="h-4 w-4 text-[#7C4DFF]" />
                        <span className="text-[15px] font-medium text-[#1C1B33] dark:text-white">{t('reduceGlass')}</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={reduceGlass}
                        onChange={(e) => setReduceGlass(e.target.checked)}
                        className="h-5 w-5 rounded accent-[#7C4DFF] cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3.5">
                      <div className="flex items-center gap-3">
                        <ShieldCheck className="h-4 w-4 text-[#7C4DFF]" />
                        <span className="text-[15px] font-medium text-[#1C1B33] dark:text-white">{t('haptics')}</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={haptics}
                        onChange={(e) => setHaptics(e.target.checked)}
                        className="h-5 w-5 rounded accent-[#7C4DFF] cursor-pointer"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3.5">
                      <div className="flex items-center gap-3">
                        <Bell className="h-4 w-4 text-[#7C4DFF]" />
                        <span className="text-[15px] font-medium text-[#1C1B33] dark:text-white">{t('dailyReminder')}</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={dailyReminder}
                        onChange={(e) => setDailyReminder(e.target.checked)}
                        className="h-5 w-5 rounded accent-[#7C4DFF] cursor-pointer"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => alert('Prompt Gym is fully installed as a PWA!')}
                      className="w-full flex items-center justify-between p-3.5 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Download className="h-4 w-4 text-[#7C4DFF]" />
                        <span className="text-[15px] font-medium text-[#1C1B33] dark:text-white">{t('installApp')}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#6B6A85]" />
                    </button>
                  </div>
                </div>

                {/* Data Group */}
                <div className="flex flex-col gap-4">
                  <h3 className="px-2 text-[12px] font-semibold uppercase tracking-wider text-[#6B6A85] dark:text-slate-400">
                    {t('dataStorage')}
                  </h3>
                  <div className="rounded-[24px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.05] dark:border-white/[0.08] overflow-hidden divide-y divide-black/[0.04] dark:divide-white/[0.06]">
                    <button
                      type="button"
                      onClick={handleExportProgress}
                      className="w-full flex items-center justify-between p-3.5 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <FileDown className="h-4 w-4 text-[#7C4DFF]" />
                        <span className="text-[15px] font-medium text-[#1C1B33] dark:text-white">{t('exportData')}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#6B6A85]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => alert('Progress import is ready in local JSON format.')}
                      className="w-full flex items-center justify-between p-3.5 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <FileUp className="h-4 w-4 text-[#7C4DFF]" />
                        <span className="text-[15px] font-medium text-[#1C1B33] dark:text-white">{t('importData')}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#6B6A85]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmAction('clear')}
                      className="w-full flex items-center justify-between p-3.5 text-left hover:bg-rose-500/5 transition-colors text-rose-500"
                    >
                      <div className="flex items-center gap-3">
                        <Trash2 className="h-4 w-4" />
                        <span className="text-[15px] font-medium">{t('clearDataOnDevice')}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-rose-400" />
                    </button>
                  </div>
                </div>

                {/* Account Actions & Privacy Note */}
                <div className="flex flex-col gap-3 pt-2">
                  {mode === 'google' ? (
                    <button
                      type="button"
                      onClick={() => setConfirmAction('signout')}
                      className="w-full py-3.5 rounded-2xl bg-rose-500/10 font-semibold text-[15px] text-rose-500 hover:bg-rose-500/20 transition-colors"
                    >
                      {t('signOut')}
                    </button>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={() => navigate('/login')}
                        className="w-full py-3.5 rounded-2xl bg-[#7C4DFF] font-semibold text-[15px] text-white shadow-md shadow-violet-500/30 hover:brightness-110 transition-all"
                      >
                        {t('signInWithGoogle')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountSheetOpen(false);
                          navigate('/');
                        }}
                        className="w-full py-3.5 rounded-2xl bg-black/5 dark:bg-white/10 font-semibold text-[15px] text-[#1C1B33] dark:text-white"
                      >
                        {t('leaveGuestMode')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmAction('reset')}
                        className="w-full py-3.5 rounded-2xl bg-rose-500/10 font-semibold text-[15px] text-rose-500 hover:bg-rose-500/20 transition-colors"
                      >
                        {t('resetProgress')}
                      </button>
                    </div>
                  )}

                  <div className="mt-2 text-center text-[12px] text-[#6B6A85] dark:text-slate-400 flex flex-col gap-1">
                    <p>Prompt Gym · {t('landingDescription')}</p>
                    <button
                      type="button"
                      onClick={() => alert('Thank you for your feedback! Email support@promptgym.app')}
                      className="text-[#7C4DFF] font-semibold hover:underline"
                    >
                      {t('feedback')}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
