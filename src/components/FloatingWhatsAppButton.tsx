import React from 'react';
import { MessageCircle } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brand';
import { getWhatsAppInquiryUrl } from '../services/whatsappService';

export const FloatingWhatsAppButton: React.FC = () => {
  return (
    <div className="fixed bottom-5 right-4 sm:right-6 z-30">
      <a
        id="floating-whatsapp-btn"
        href={getWhatsAppInquiryUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp: ${BRAND_CONFIG.displayWhatsappNumber}`}
        className="inline-flex items-center gap-3 px-5 py-3 rounded-full bg-[#234E35] hover:bg-[#1A3D29] text-[#FAF7F2] text-base sm:text-lg font-extrabold tracking-wide shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:scale-95 transition-all border border-[#D4AF37]/40 whitespace-nowrap"
      >
        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white/15 shrink-0">
          <MessageCircle className="w-5 h-5 text-[#F4E1A4]" />
        </span>
        <span>{BRAND_CONFIG.displayWhatsappNumber}</span>
      </a>
    </div>
  );
};
