import React, { useEffect, useState } from 'react';
import { Home, Store, ShoppingBag, Heart, Package } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getWhatsAppInquiryUrl } from '../services/whatsappService';
import { WhatsAppIcon } from './WhatsAppIcon';

interface MobileBottomNavProps {
  currentRoute: 'v1' | 'v2';
}

type ActiveTab = 'home' | 'products' | 'secondary';

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ currentRoute }) => {
  const { totalItemsCount, openCart, isCartBumping } = useCart();
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  const secondaryTarget = currentRoute === 'v2' ? 'combo-builder' : 'story';
  const secondaryLabel = currentRoute === 'v2' ? 'Combos' : 'Story';
  const SecondaryIcon = currentRoute === 'v2' ? Package : Heart;

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const secondaryEl = document.getElementById(secondaryTarget);
      const productsEl = document.getElementById('products');

      if (secondaryEl && scrollY + 260 >= secondaryEl.offsetTop) {
        setActiveTab('secondary');
      } else if (productsEl && scrollY + 260 >= productsEl.offsetTop) {
        setActiveTab('products');
      } else {
        setActiveTab('home');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [secondaryTarget]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveTab('home');
  };

  const scrollToSection = (id: string, tab: ActiveTab) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setActiveTab(tab);
    }
  };

  return (
    <nav
      id="mobile-bottom-nav"
      aria-label="Mobile App Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E5DACE] shadow-[0_-4px_20px_rgba(44,36,32,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        {/* Home */}
        <button
          type="button"
          onClick={scrollToTop}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2635]/40 active:scale-90 transition-all cursor-pointer ${
            activeTab === 'home' ? 'text-[#8B2635]' : 'text-[#6B5E55]'
          }`}
        >
          <Home className={`w-5 h-5 ${activeTab === 'home' ? 'stroke-[2.5]' : ''}`} />
          <span className="text-[10px] font-semibold">Home</span>
        </button>

        {/* Shop / Products */}
        <button
          type="button"
          onClick={() => scrollToSection('products', 'products')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2635]/40 active:scale-90 transition-all cursor-pointer ${
            activeTab === 'products' ? 'text-[#8B2635]' : 'text-[#6B5E55]'
          }`}
        >
          <Store className={`w-5 h-5 ${activeTab === 'products' ? 'stroke-[2.5]' : ''}`} />
          <span className="text-[10px] font-semibold">Shop</span>
        </button>

        {/* Center Highlighted WhatsApp Action */}
        <div className="flex flex-col items-center justify-center -mt-3.5 pb-0.5">
          <a
            id="mobile-nav-whatsapp-btn"
            href={getWhatsAppInquiryUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="w-12 h-12 rounded-full bg-[#1FA855] hover:bg-[#188F47] text-white flex items-center justify-center shadow-lg border-2 border-[#FAF7F2] ring-1 ring-[#D4AF37]/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1FA855]/60 active:scale-90 transition-all"
          >
            <WhatsAppIcon className="w-6 h-6" />
          </a>
          <span className="text-[10px] font-bold text-[#1D7A43] mt-0.5 leading-none">
            WhatsApp
          </span>
        </div>

        {/* Combos (V2) / Story (V1) */}
        <button
          type="button"
          onClick={() => scrollToSection(secondaryTarget, 'secondary')}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2635]/40 active:scale-90 transition-all cursor-pointer ${
            activeTab === 'secondary' ? 'text-[#8B2635]' : 'text-[#6B5E55]'
          }`}
        >
          <SecondaryIcon className={`w-5 h-5 ${activeTab === 'secondary' ? 'stroke-[2.5]' : ''}`} />
          <span className="text-[10px] font-semibold">{secondaryLabel}</span>
        </button>

        {/* Cart (far right with badge) */}
        <button
          id="mobile-nav-cart-btn"
          type="button"
          onClick={openCart}
          aria-label={`Open cart (${totalItemsCount} items)`}
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[#8B2635] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2635]/40 active:scale-90 transition-all cursor-pointer ${
            isCartBumping ? 'animate-cart-bump' : ''
          }`}
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {totalItemsCount > 0 && (
              <span
                className={`absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#C29B38] text-[#2C2420] text-[9px] font-extrabold flex items-center justify-center border border-[#FAF7F2] shadow-xs ${
                  isCartBumping ? 'animate-badge-pop bg-[#8B2635] text-[#FAF7F2]' : ''
                }`}
              >
                {totalItemsCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold">Cart</span>
        </button>
      </div>
    </nav>
  );
};
