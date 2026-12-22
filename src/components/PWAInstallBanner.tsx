import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share } from 'lucide-react';
import { usePWA } from '../context/PWAContext';

export const PWAInstallBanner: React.FC = () => {
  const { canPromptInstall, isInstalled, isIOSSafari, installApp } = usePWA();
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return Boolean(window.localStorage.getItem('aarna_pwa_banner_dismissed'));
    } catch {
      return false;
    }
  });
  const [iosTimerReady, setIosTimerReady] = useState(false);

  useEffect(() => {
    if (isInstalled || isDismissed || !isIOSSafari) return;
    const timer = window.setTimeout(() => setIosTimerReady(true), 2500);
    return () => window.clearTimeout(timer);
  }, [isInstalled, isDismissed, isIOSSafari]);

  const showIOSHint = isIOSSafari && !canPromptInstall && iosTimerReady;
  const isVisible = !isInstalled && !isDismissed && (canPromptInstall || showIOSHint);

  const handleInstallClick = async () => {
    await installApp();
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      window.localStorage.setItem('aarna_pwa_banner_dismissed', 'true');
    } catch {
      // Ignore storage errors
    }
  };

  if (!isVisible) return null;

  return (
    <div
      id="pwa-install-banner"
      className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-3 right-3 md:bottom-4 md:left-auto md:right-6 md:max-w-md z-40 bg-[#2C2420] text-[#FAF7F2] p-3.5 sm:p-4 rounded-2xl shadow-xl border border-[#C29B38]/40 animate-slideUp flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[#8B2635] flex items-center justify-center text-[#D4AF37] shrink-0 border border-[#D4AF37]/30">
          <Smartphone className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-[#FAF7F2]">Install Aarna App</h4>
          {showIOSHint ? (
            <p className="text-[11px] text-[#D8CCC0] leading-snug">
              Tap <Share className="inline w-3 h-3 text-[#D4AF37] -mt-0.5 mx-0.5" /> Share, then{' '}
              <strong className="text-[#FAF7F2]">Add to Home Screen</strong>.
            </p>
          ) : (
            <p className="text-[11px] text-[#D8CCC0] leading-snug">
              Add to home screen for instant 1-tap WhatsApp ordering.
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {!showIOSHint && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3 py-1.5 rounded-lg bg-[#C29B38] text-[#2C2420] hover:bg-[#D4AF37] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          className="p-1.5 rounded-lg text-[#D8CCC0] hover:text-[#FAF7F2] hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
