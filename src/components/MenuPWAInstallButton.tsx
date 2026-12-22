import React, { useState } from 'react';
import { Download, Smartphone, Share, MoreVertical, CheckCircle2 } from 'lucide-react';
import { usePWA } from '../context/PWAContext';

interface MenuPWAInstallButtonProps {
  onActionDone?: () => void;
}

export const MenuPWAInstallButton: React.FC<MenuPWAInstallButtonProps> = ({
  onActionDone,
}) => {
  const { isStandalone, isInstalled, isIOSSafari, installApp, openApp } = usePWA();
  const [showGuide, setShowGuide] = useState(false);

  // Already running inside the installed PWA — no install or open button needed
  if (isStandalone) return null;

  const handleInstallClick = async () => {
    const result = await installApp();
    if (result === 'accepted') {
      setShowGuide(false);
      onActionDone?.();
    } else if (result === 'manual') {
      setShowGuide((prev) => !prev);
    }
  };

  const handleOpenClick = () => {
    onActionDone?.();
    openApp();
  };

  if (isInstalled) {
    return (
      <button
        id="menu-pwa-open-btn"
        type="button"
        onClick={handleOpenClick}
        className="w-full flex items-center justify-between gap-2 py-2.5 px-4 rounded-xl bg-[#EBF2EC] hover:bg-[#DCEADA] text-[#234E35] border border-[#B8D5C0] text-sm font-semibold shadow-2xs active:scale-98 transition-all cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[#234E35]" />
          <span>Open App</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#234E35]/10 text-[#234E35]">
          <CheckCircle2 className="w-3 h-3" />
          Installed
        </span>
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <button
        id="menu-pwa-install-btn"
        type="button"
        onClick={handleInstallClick}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#8B2635] hover:bg-[#721F2B] text-[#FAF7F2] text-sm font-semibold border border-[#D4AF37]/40 shadow-xs active:scale-98 transition-all cursor-pointer"
      >
        <Download className="w-4 h-4 text-[#F4E1A4]" />
        <span>Download & Install App</span>
      </button>

      {showGuide && (
        <div className="rounded-xl bg-[#F4EDE4] border border-[#E2D6C7] p-3 text-xs text-[#4A3E39] leading-relaxed animate-fadeIn">
          {isIOSSafari ? (
            <p className="flex items-start gap-2">
              <Share className="w-4 h-4 text-[#8B2635] shrink-0 mt-0.5" />
              <span>
                Tap <strong>Share</strong> at the bottom of Safari, then choose{' '}
                <strong>Add to Home Screen</strong>.
              </span>
            </p>
          ) : (
            <p className="flex items-start gap-2">
              <MoreVertical className="w-4 h-4 text-[#8B2635] shrink-0 mt-0.5" />
              <span>
                Open your browser menu (<strong>⋮</strong>) and tap{' '}
                <strong>Install app</strong> or <strong>Add to Home screen</strong>.
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};
