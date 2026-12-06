import React, { useEffect, useState, useRef } from 'react';

export const APK_URL = ''; // Constant APK URL (empty string triggers "Coming soon" state)

/**
 * iOS 26 / macOS 26 Liquid Glass Background & Components
 */
export function LiquidGlassBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[-1] bg-[#F4F0FF] dark:bg-[#0B0A1F] transition-colors duration-500">
      <div className="absolute -top-[20%] -left-[10%] w-[65vw] h-[65vw] rounded-full bg-gradient-to-br from-[var(--bg-mesh-1)] via-[var(--bg-mesh-2)] to-[var(--bg-mesh-3)] blur-[110px] animate-blob" />
      <div className="absolute top-[25%] -right-[15%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-br from-[var(--bg-mesh-2)] via-[var(--bg-mesh-3)] to-[var(--bg-mesh-4)] blur-[130px] animate-blob animation-delay-2000" />
      <div className="absolute -bottom-[25%] left-[10%] w-[70vw] h-[70vw] rounded-full bg-gradient-to-br from-[var(--bg-mesh-3)] via-[var(--bg-mesh-4)] to-[var(--bg-mesh-1)] blur-[140px] animate-blob animation-delay-4000" />
      <div className="absolute inset-0 bg-white/20 dark:bg-black/15 backdrop-blur-[0.5px]" />
    </div>
  );
}

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  variant?: 'clear' | 'regular' | 'tinted';
}

export function GlassCard({
  children,
  className = '',
  variant = 'regular',
  ...props
}: GlassCardProps) {
  const [reduceGlass, setReduceGlass] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-transparency: reduce)');
    setReduceGlass(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReduceGlass(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const variantClass = reduceGlass
    ? 'bg-white dark:bg-[#1A182E] border border-black/10 dark:border-white/20 shadow-lg'
    : variant === 'clear'
    ? 'glass-clear'
    : variant === 'tinted'
    ? 'glass-tinted'
    : 'glass-regular';

  return (
    <div
      className={`relative rounded-[28px] overflow-hidden transition-all duration-300 before:absolute before:inset-x-0 before:top-0 before:h-[1px] before:bg-gradient-to-r before:from-transparent before:via-white/85 before:to-transparent before:pointer-events-none ${variantClass} ${className}`}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </div>
  );
}

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  children: React.ReactNode;
}

export function GlassButton({
  variant = 'primary',
  children,
  className = '',
  ...props
}: GlassButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer active:scale-95 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none';
  const variants = {
    primary: 'bg-[#7C4DFF] text-white shadow-[0_8px_25px_rgba(124,77,255,0.4)] hover:brightness-110 border border-white/30',
    secondary: 'glass-regular text-[#1C1B33] dark:text-white hover:bg-white/30 dark:hover:bg-white/15',
    danger: 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30',
    ghost: 'hover:bg-black/5 dark:hover:bg-white/10 text-slate-300',
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

interface GlassChipProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export function GlassChip({ label, active, onClick }: GlassChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
        active
          ? 'bg-cyan-500/30 border border-cyan-400 text-cyan-200 shadow-md'
          : 'glass-clear text-slate-300 hover:text-white hover:bg-white/15'
      }`}
    >
      {label}
    </button>
  );
}

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

export function GlassInput({ icon, className = '', ...props }: GlassInputProps) {
  return (
    <div className="relative flex items-center w-full">
      {icon && <span className="absolute left-3.5 text-slate-400">{icon}</span>}
      <input
        className={`w-full rounded-2xl glass-regular py-3 px-4 ${
          icon ? 'pl-10' : ''
        } text-sm text-[#1C1B33] dark:text-white placeholder-slate-400 border border-white/30 dark:border-white/15 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 transition-all ${className}`}
        {...props}
      />
    </div>
  );
}

interface GlassSelectOption {
  value: string;
  label: string;
}

interface GlassSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: GlassSelectOption[];
  className?: string;
}

export function GlassSelect({ value, onChange, options, className = '' }: GlassSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div ref={ref} className={`relative inline-block text-left ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between gap-3 w-full rounded-full glass-regular px-4 py-2.5 text-xs font-semibold text-[#1C1B33] dark:text-white border border-white/30 hover:bg-white/20 transition-all"
      >
        <span>{selected?.label}</span>
        <span className="text-slate-400 text-[10px]">▼</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-full min-w-[140px] rounded-2xl glass-regular p-1.5 shadow-2xl z-50 border border-white/30 animate-in fade-in duration-150">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                opt.value === value
                  ? 'bg-cyan-500/30 text-cyan-200 font-bold'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface GlassSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}

export function GlassSwitch({ checked, onChange, label }: GlassSwitchProps) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
      {label && <span className="text-sm font-medium text-slate-200">{label}</span>}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-300 p-0.5 border border-white/30 ${
          checked ? 'bg-[#7C4DFF]' : 'bg-white/10'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </label>
  );
}

interface GlassSegmentedOption {
  value: string;
  label: string;
}

interface GlassSegmentedProps {
  options: GlassSegmentedOption[];
  value: string;
  onChange: (val: string) => void;
  className?: string;
}

export function GlassSegmented({ options, value, onChange, className = '' }: GlassSegmentedProps) {
  return (
    <div className={`inline-flex rounded-full glass-clear p-1 border border-white/25 ${className}`}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-300 ${
              active
                ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg scale-[1.02]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

interface GlassAvatarProps {
  avatar?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function GlassAvatar({ avatar = '👩‍💻', size = 'md', className = '' }: GlassAvatarProps) {
  const sizes = {
    sm: 'h-8 w-8 text-sm',
    md: 'h-11 w-11 text-xl',
    lg: 'h-16 w-16 text-3xl',
  };

  return (
    <div
      className={`flex items-center justify-center rounded-2xl glass-regular border border-white/40 shadow-md shrink-0 ${sizes[size]} ${className}`}
    >
      <span>{avatar}</span>
    </div>
  );
}
