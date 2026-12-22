import React, { useState } from 'react';
import { CartProvider, useCart } from './context/CartContext';
import { PWAProvider } from './context/PWAContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { USASamplesBanner } from './components/USASamplesBanner';
import { MysuruHeritageArtBanner } from './components/MysuruHeritageArtBanner';
import { HowItWorks } from './components/HowItWorks';
import { BrandStory } from './components/BrandStory';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderFormModal } from './components/OrderFormModal';
import { FloatingCartButton } from './components/FloatingCartButton';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ExitConfirmModal } from './components/ExitConfirmModal';
import { SplashScreen } from './components/SplashScreen';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { ToastNotification } from './components/ToastNotification';
import { V2Page } from './components/v2/V2Page';
import { useAppHistory } from './hooks/useAppHistory';
import { getCurrentRouteFromLocation, AppRoute } from './utils/appHistory';

function AppContent() {
  const { openProductModal, applyPopStateOverlay } = useCart();

  const [route, setRoute] = useState<AppRoute>(getCurrentRouteFromLocation);

  const {
    showExitConfirm,
    confirmExit,
    cancelExit,
    navigateToSection,
    navigateToRoute,
  } = useAppHistory({
    route,
    setRoute,
    applyPopStateOverlay,
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#2C2420]">
      {/* Mobile / PWA Launch Splash Animation */}
      <SplashScreen />

      {/* Toast Notification */}
      <ToastNotification />

      {/* Render either V1 Classic or V2 Enhanced */}
      {route === 'v2' ? (
        <V2Page
          currentRoute={route}
          onSwitchRoute={navigateToRoute}
          onOpenDetailModal={openProductModal}
        />
      ) : (
        <>
          {/* Header with Switcher Pill for V1 */}
          <div className="hidden sm:flex bg-[#4A121A] text-[#FAF7F2] text-[11px] py-1 px-4 text-center items-center justify-between border-b border-[#D4AF37]/30">
            <span className="text-[#F4E1A4] font-medium">✨ Frozen Original Design (V1)</span>
            <div className="flex items-center gap-1.5">
              <span className="hidden sm:inline text-[#E5D7CE]">Want to see the new layout?</span>
              <button
                onClick={() => navigateToRoute('v2')}
                className="px-2.5 py-0.5 rounded-full bg-[#8B2635] text-[#FAF7F2] hover:bg-[#7B1E28] font-bold border border-[#D4AF37]/50 cursor-pointer shadow-xs"
              >
                Switch to V2 Design →
              </button>
            </div>
          </div>

          {/* V1 Frozen Page Components */}
          <Header />
          <main className="flex-1">
            <Hero />
            <ProductGrid />
            <USASamplesBanner />
            <MysuruHeritageArtBanner />
            <HowItWorks />
            <BrandStory />
          </main>
          <Footer />
        </>
      )}

      {/* Shared Modals & Drawers */}
      <ProductDetailModal />
      <CartDrawer />
      <OrderFormModal />
      <FloatingCartButton />
      <FloatingWhatsAppButton />
      <MobileBottomNav currentRoute={route} onNavigateSection={navigateToSection} />
      <ExitConfirmModal
        isOpen={showExitConfirm}
        onStay={cancelExit}
        onExit={confirmExit}
      />
      <PWAInstallBanner />
    </div>
  );
}

export default function App() {
  return (
    <PWAProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </PWAProvider>
  );
}
