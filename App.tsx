import { useState, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Toaster } from 'sonner';

// Components
import Navigation from '@/components/Navigation';
import MagazineReader from '@/components/MagazineReader';
import AdminDashboard from '@/components/AdminDashboard';

// Sections
import Hero from '@/sections/Hero';
import FeaturedStories from '@/sections/FeaturedStories';
import CultureSpotlight from '@/sections/CultureSpotlight';
import Newsletter from '@/sections/Newsletter';
import Footer from '@/sections/Footer';

// Data
import { getMagazineById, getFeaturedMagazine } from '@/data/mockData';
import type { Magazine } from '@/types';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [selectedMagazine, setSelectedMagazine] = useState<Magazine | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Global scroll snap for pinned sections
  useEffect(() => {
    // Wait for all ScrollTriggers to be created
    const timeout = setTimeout(() => {
      const pinned = ScrollTrigger.getAll()
        .filter(st => st.vars.pin)
        .sort((a, b) => a.start - b.start);
      
      const maxScroll = ScrollTrigger.maxScroll(window);
      
      if (!maxScroll || pinned.length === 0) return;

      const pinnedRanges = pinned.map(st => ({
        start: st.start / maxScroll,
        end: (st.end ?? st.start) / maxScroll,
        center: (st.start + ((st.end ?? st.start) - st.start) * 0.5) / maxScroll,
      }));

      ScrollTrigger.create({
        snap: {
          snapTo: (value: number) => {
            const inPinned = pinnedRanges.some(
              r => value >= r.start - 0.08 && value <= r.end + 0.08
            );
            if (!inPinned) return value;

            const target = pinnedRanges.reduce(
              (closest, r) =>
                Math.abs(r.center - value) < Math.abs(closest - value)
                  ? r.center
                  : closest,
              pinnedRanges[0]?.center ?? 0
            );
            return target;
          },
          duration: { min: 0.15, max: 0.35 },
          delay: 0,
          ease: 'power2.out',
        },
      });
    }, 100);

    return () => {
      clearTimeout(timeout);
    };
  }, []);

  // Initial loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleReadMagazine = (magazineId: string) => {
    const magazine = getMagazineById(magazineId);
    if (magazine) {
      setSelectedMagazine(magazine);
      document.body.style.overflow = 'hidden';
    }
  };

  const handleCloseReader = () => {
    setSelectedMagazine(null);
    document.body.style.overflow = '';
  };

  const handleExploreLatest = () => {
    const featured = getFeaturedMagazine();
    if (featured) {
      handleReadMagazine(featured.id);
    }
  };

  const handleAdminClick = () => {
    setShowAdmin(true);
    document.body.style.overflow = 'hidden';
  };

  const handleCloseAdmin = () => {
    setShowAdmin(false);
    document.body.style.overflow = '';
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-cj-violet flex items-center justify-center z-50">
        <div className="text-center">
          <h1 className="font-display text-4xl font-black neon-text-pink mb-4 animate-pulse">
            CAMPUS JUZZ
          </h1>
          <div className="w-32 h-1 bg-white/20 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-cj-pink animate-[loading_1s_ease-in-out_infinite]" 
              style={{ 
                animation: 'loading 1.5s ease-in-out infinite',
                width: '30%',
                transform: 'translateX(-100%)',
              }} 
            />
          </div>
        </div>
        <style>{`
          @keyframes loading {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(400%); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-cj-violet">
      {/* Toast notifications */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: '#1A0A2E',
            border: '1px solid rgba(255, 46, 99, 0.3)',
            color: '#fff',
          },
        }}
      />

      {/* Grain overlay */}
      <div className="grain-overlay" />

      {/* Navigation */}
      <Navigation onAdminClick={handleAdminClick} />

      {/* Main content */}
      <main className="relative">
        <Hero />
        <FeaturedStories onReadMagazine={handleReadMagazine} />
        <div id="culture">
          <CultureSpotlight onExploreLatest={handleExploreLatest} />
        </div>
        <div id="newsletter">
          <Newsletter />
        </div>
        <Footer />
      </main>

      {/* Magazine Reader Modal */}
      {selectedMagazine && (
        <MagazineReader
          magazine={selectedMagazine}
          onClose={handleCloseReader}
        />
      )}

      {/* Admin Dashboard Modal */}
      {showAdmin && (
        <AdminDashboard onClose={handleCloseAdmin} />
      )}
    </div>
  );
}

export default App;
