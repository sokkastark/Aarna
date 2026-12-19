import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIOSSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|OPiOS|EdgiOS/.test(ua);
  return isIOS && isSafari;
}

export const PWAInstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [showIOSHint, setShowIOSHint] = useState(false);

  useEffect(() => {
    // Do not show when already installed as standalone PWA or previously dismissed
    if (isStandaloneMode()) return;
    if (localStorage.getItem('aarna_pwa_banner_dismissed')) return;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowIOSHint(false);
      setIsVisible(true);
    };

    const handleAppInstalled = () => {
      setIsVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Show gentle Add to Home Screen guide on iOS Safari (no native beforeinstallprompt)
    let iosTimer: number | undefined;
    if (isIOSSafari()) {
      iosTimer = window.setTimeout(() => {
        setShowIOSHint(true);
        setIsVisible(true);
      }, 2500);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (iosTimer) window.clearTimeout(iosTimer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem('aarna_pwa_banner_dismissed', 'true');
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
