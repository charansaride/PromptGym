import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function OfflineBanner() {
  const { language } = useAuth();
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  const message =
    language === 'te'
      ? 'మీరు ప్రస్తుతం ఆఫ్‌లైన్‌లో ఉన్నారు. ప్రాంప్ట్ జిమ్ ఆఫ్‌లైన్ మూల్యాంకన మోడ్‌ని ఉపయోగిస్తోంది.'
      : language === 'hi'
      ? 'आप वर्तमान में ऑफ़लाइन हैं। प्रॉम्प्ट जिम ऑफ़लाइन मूल्यांकन मोड का उपयोग कर रहा है।'
      : 'You are currently offline. Prompt Gym is using offline fallback evaluation mode.';

  return (
    <aside
      aria-label="Offline notice"
      className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-amber-500/90 px-4 py-2 text-center text-xs font-semibold text-slate-950 backdrop-blur-md"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </aside>
  );
}
