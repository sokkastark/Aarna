import React from 'react';
import { BRAND_CONFIG } from '../config/brand';
import { getWhatsAppInquiryUrl } from '../services/whatsappService';
import { WhatsAppIcon } from './WhatsAppIcon';

export const FloatingWhatsAppButton: React.FC = () => {
  return (
    <div className="hidden md:block fixed bottom-5 right-6 z-30">
      <a
        id="floating-whatsapp-btn"
        href={getWhatsAppInquiryUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp: ${BRAND_CONFIG.displayWhatsappNumber}`}
        className="inline-flex items-center gap-2.5 md:gap-3 px-4 py-2.5 md:px-5 md:py-3 rounded-full bg-[#234E35] hover:bg-[#1A3D29] text-[#FAF7F2] text-sm md:text-lg font-extrabold tracking-wide shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:scale-95 transition-all border border-[#D4AF37]/40 whitespace-nowrap"
      >
        <span className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-white/15 shrink-0">
          <WhatsAppIcon className="w-4 h-4 md:w-5 md:h-5 text-[#25D366]" />
        </span>
        <span>{BRAND_CONFIG.displayWhatsappNumber}</span>
      </a>
    </div>
  );
};
