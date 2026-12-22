import React, { useEffect, useState } from 'react';
import { BRAND_CONFIG } from '../config/brand';
import { MandalaOrnament } from './MandalaArt';
import { isMobileOrStandalone } from '../utils/appHistory';

const SPLASH_SESSION_KEY = 'aarna_splash_shown';
const MIN_DURATION_MS = 2600;
const MAX_DURATION_MS = 3400;
const EXIT_TRANSITION_MS = 550;

function shouldShowSplash(): boolean {
  if (typeof window === 'undefined') return false;
  if (!isMobileOrStandalone()) return false;
  try {
    if (window.sessionStorage.getItem(SPLASH_SESSION_KEY) === '1') {
      return false;
    }
  } catch {
    // Proceed gracefully if sessionStorage is unavailable
  }
  return true;
}

export const SplashScreen: React.FC = () => {
  const [shouldRender, setShouldRender] = useState<boolean>(shouldShowSplash);
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    if (!shouldRender) return;

    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minWait = prefersReducedMotion ? 350 : MIN_DURATION_MS;
    const maxWait = prefersReducedMotion ? 500 : MAX_DURATION_MS;

    const startTime = Date.now();
    let isUnmounted = false;
    let exitStarted = false;
    let loadReady = document.readyState === 'complete';
    let fontsReady = false;

    const finishSplash = () => {
      if (isUnmounted || exitStarted) return;
      exitStarted = true;
      setProgress(100);

      window.setTimeout(() => {
        if (isUnmounted) return;
        setIsExiting(true);
        document.body.style.overflow = prevOverflow;

        window.setTimeout(() => {
          if (!isUnmounted) setShouldRender(false);
        }, prefersReducedMotion ? 120 : EXIT_TRANSITION_MS);
      }, 240);
    };

    const tryFinish = () => {
      const elapsed = Date.now() - startTime;
      if (loadReady && fontsReady && elapsed >= minWait) {
        finishSplash();
      } else if (loadReady && fontsReady) {
        setProgress((prev) => Math.max(prev, 90));
        window.setTimeout(finishSplash, minWait - elapsed);
      }
    };

    // Progressive smooth ticks paced across the launch animation
    const tick1 = window.setTimeout(() => {
      if (!isUnmounted && !exitStarted) setProgress((p) => Math.max(p, 28));
    }, 350);

    const tick2 = window.setTimeout(() => {
      if (!isUnmounted && !exitStarted) setProgress((p) => Math.max(p, 56));
    }, 950);

    const tick3 = window.setTimeout(() => {
      if (!isUnmounted && !exitStarted) setProgress((p) => Math.max(p, 78));
    }, 1650);

    const tick4 = window.setTimeout(() => {
      if (!isUnmounted && !exitStarted) setProgress((p) => Math.max(p, 92));
    }, 2200);

    // Wait for fonts readiness
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (isUnmounted) return;
        fontsReady = true;
        setProgress((p) => Math.max(p, 80));
        tryFinish();
      });
    } else {
      fontsReady = true;
    }

    // Wait for full page load
    const handleLoad = () => {
      loadReady = true;
      setProgress((p) => Math.max(p, 90));
      tryFinish();
    };

    if (!loadReady) {
      window.addEventListener('load', handleLoad, { once: true });
    } else {
      tryFinish();
    }

    // Safety cap so slow networks never stall on splash
    const safetyTimer = window.setTimeout(finishSplash, maxWait);

    return () => {
      isUnmounted = true;
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(tick1);
      window.clearTimeout(tick2);
      window.clearTimeout(tick3);
      window.clearTimeout(tick4);
      window.clearTimeout(safetyTimer);
      window.removeEventListener('load', handleLoad);
    };
  }, [shouldRender]);

  if (!shouldRender) return null;

  return (
    <div
      id="aarna-splash-screen"
      role="status"
      aria-label="Loading Aarna Food Products"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FAF7F2] px-6 transition-all duration-500 ease-out select-none ${
        isExiting
          ? 'opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Warm Radial Heritage Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(244, 225, 178, 0.52) 0%, rgba(250, 247, 242, 0) 62%)',
        }}
      />

      {/* Center Brand Showcase */}
      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Rotating Gold Mandala Framing the App Icon */}
        <div className="relative flex items-center justify-center w-60 h-60 mb-3">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none motion-reduce:animate-none">
            <MandalaOrnament
              size={238}
              color="#D4AF37"
              opacity={0.34}
              spin
            />
          </div>

          <div className="relative w-32 h-32 rounded-full bg-[#FAF7F2] p-1 shadow-[0_12px_36px_rgba(139,38,53,0.18)] border-2 border-[#D4AF37]/55 animate-splash-pop overflow-hidden">
            <img
              src="/android-chrome-512x512.png"
              alt={BRAND_CONFIG.name}
              className="w-full h-full object-cover rounded-full"
            />
          </div>
        </div>

        {/* Title & Tagline */}
        <h1 className="font-serif-title text-3xl font-bold text-[#8B2635] tracking-tight leading-tight animate-splash-rise">
          {BRAND_CONFIG.name}
        </h1>

        <p className="mt-1.5 text-xs font-semibold tracking-wide text-[#234E35] animate-splash-rise-delayed">
          {BRAND_CONFIG.tagline} • {BRAND_CONFIG.subTagline}
        </p>

        {/* Progressive Loading Bar */}
        <div className="mt-7 w-44 h-1.5 rounded-full bg-[#E8DFD5] overflow-hidden shadow-inner animate-splash-rise-delayed">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8B2635] via-[#C29B38] to-[#D4AF37] transition-all duration-300 ease-out relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-splash-shimmer" />
          </div>
        </div>
      </div>

      {/* Subtle Origin Stamp at Bottom */}
      <div className="absolute bottom-[calc(2rem+env(safe-area-inset-bottom))] inset-x-0 text-center z-10 animate-splash-rise-delayed">
        <span className="text-[11px] font-medium tracking-widest uppercase text-[#8C7A70]">
          Mysuru • Small-Batch Kitchen
        </span>
      </div>
    </div>
  );
};
