import React from 'react';
import { LogOut } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';

interface ExitConfirmModalProps {
  isOpen: boolean;
  exitBlocked?: boolean;
  onStay: () => void;
  onExit: () => void;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  isOpen,
  exitBlocked = false,
  onStay,
  onExit,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="exit-confirm-modal"
      className="fixed inset-0 z-[70] flex items-center justify-center p-5 bg-black/60 backdrop-blur-xs animate-fadeIn"
      onClick={onStay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-confirm-title"
    >
      <div
        className="w-full max-w-xs bg-[#FAF7F2] rounded-3xl p-6 shadow-2xl border border-[#E5DACE] text-center space-y-4 animate-slideUp"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 mx-auto rounded-full bg-[#8B2635]/10 border border-[#D4AF37]/40 flex items-center justify-center text-[#8B2635]">
          <LogOut className="w-5 h-5" />
        </div>

        <div className="space-y-1.5">
          <h3
            id="exit-confirm-title"
            className="font-serif-title text-xl font-bold text-[#2C2420]"
          >
            {exitBlocked ? 'Close Tab to Exit' : 'Do you want to exit?'}
          </h3>
          <p className="text-xs text-[#6B5E55] leading-relaxed">
            {exitBlocked
              ? 'No previous page found in this tab. Please close this tab or press Back again to exit.'
              : `Leaving ${BRAND_CONFIG.name} will take you back to your browser.`}
          </p>
        </div>

        {exitBlocked ? (
          <div className="pt-1">
            <button
              type="button"
              onClick={onStay}
              className="w-full py-2.5 px-4 rounded-xl bg-[#8B2635] hover:bg-[#721F2B] text-[#FAF7F2] text-sm font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              Stay on Page
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onStay}
              className="py-2.5 px-4 rounded-xl bg-[#8B2635] hover:bg-[#721F2B] text-[#FAF7F2] text-sm font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              Stay
            </button>
            <button
              type="button"
              onClick={onExit}
              className="py-2.5 px-4 rounded-xl bg-[#F2ECE4] hover:bg-[#E8DFD5] text-[#4A3E39] border border-[#DDD3C7] text-sm font-bold active:scale-95 transition-all cursor-pointer"
            >
              Exit
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
