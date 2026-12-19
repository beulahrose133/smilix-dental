import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Preloader } from '../components/layout/Preloader';
import { CommandPalette } from '../components/layout/CommandPalette';
import { ChatAssistant } from '../components/layout/ChatAssistant';
import { FloatingActions } from '../components/layout/FloatingActions';
import { CookieBanner } from '../components/layout/CookieBanner';
import { useLenisScroll } from '../hooks/useLenisScroll';

export const PublicLayout = () => {
  const [cmdOpen, setCmdOpen] = useState(false);
  const { pathname } = useLocation();

  useLenisScroll(true);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const handler = () => setCmdOpen(true);
    window.addEventListener('smilix:open-cmd', handler);
    return () => window.removeEventListener('smilix:open-cmd', handler);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Preloader />
      <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />

      <Navbar />

      <main className="flex-1 pt-16 sm:pt-18">
        <Outlet />
      </main>

      <Footer />
      <FloatingActions />
      <ChatAssistant />
      <CookieBanner />
    </div>
  );
};
