import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface RelatedApp {
  platform: string;
  url?: string;
  id?: string;
}

type NavigatorWithPWA = Navigator & {
  standalone?: boolean;
  getInstalledRelatedApps?: () => Promise<RelatedApp[]>;
};

const INSTALLED_STORAGE_KEY = 'aarna_pwa_installed';

export function checkIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as NavigatorWithPWA).standalone === true
  );
}

export function checkIsIOSSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|OPiOS|EdgiOS/.test(ua);
  return isIOS && isSafari;
}

interface PWAContextType {
  deferredPrompt: BeforeInstallPromptEvent | null;
  canPromptInstall: boolean;
  isStandalone: boolean;
  isInstalled: boolean;
  isIOSSafari: boolean;
  installApp: () => Promise<'accepted' | 'dismissed' | 'manual'>;
  openApp: () => void;
}

const PWAContext = createContext<PWAContextType | undefined>(undefined);

export const PWAProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone] = useState<boolean>(checkIsStandalone);
  const [isIOSSafari] = useState<boolean>(checkIsIOSSafari);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (checkIsStandalone()) return true;
    try {
      return window.localStorage.getItem(INSTALLED_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const nav = window.navigator as NavigatorWithPWA;

    // Ask browser directly if this PWA is already installed (Android Chrome / Edge)
    if (typeof nav.getInstalledRelatedApps === 'function') {
      nav
        .getInstalledRelatedApps()
        .then((apps) => {
          if (apps && apps.length > 0) {
            setIsInstalled(true);
            try {
              window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
            } catch {
              // Ignore storage errors
            }
          }
        })
        .catch(() => {
          // Ignore unsupported errors
        });
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // If browser offers to install again, app is not currently installed
      if (!checkIsStandalone()) {
        setIsInstalled(false);
        try {
          window.localStorage.removeItem(INSTALLED_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
      }
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      try {
        window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    };

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsInstalled(true);
        try {
          window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
        } catch {
          // Ignore storage errors
        }
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleDisplayModeChange);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', handleDisplayModeChange);
      }
    };
  }, []);

  const installApp = useCallback(async (): Promise<'accepted' | 'dismissed' | 'manual'> => {
    if (!deferredPrompt) {
      return 'manual';
    }
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    if (outcome === 'accepted') {
      setIsInstalled(true);
      try {
        window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
    return outcome;
  }, [deferredPrompt]);

  const openApp = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (checkIsStandalone()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Navigate to app start_url so OS/browser link handling can open installed PWA if supported
    window.open(window.location.origin + '/', '_self');
  }, []);

  return (
    <PWAContext.Provider
      value={{
        deferredPrompt,
        canPromptInstall: Boolean(deferredPrompt),
        isStandalone,
        isInstalled,
        isIOSSafari,
        installApp,
        openApp,
      }}
    >
      {children}
    </PWAContext.Provider>
  );
};

export const usePWA = (): PWAContextType => {
  const ctx = useContext(PWAContext);
  if (!ctx) {
    throw new Error('usePWA must be used within a PWAProvider');
  }
  return ctx;
};
