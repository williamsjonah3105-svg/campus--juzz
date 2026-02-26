import { useState, useEffect } from 'react';
import { Menu, X, Sparkles } from 'lucide-react';

interface NavigationProps {
  onAdminClick: () => void;
}

const Navigation = ({ onAdminClick }: NavigationProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Issues', href: '#featured' },
    { label: 'Topics', href: '#culture' },
    { label: 'About', href: '#newsletter' },
    { label: 'Newsletter', href: '#newsletter' },
  ];

  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-cj-violet/90 backdrop-blur-md border-b border-white/10'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-xl md:text-2xl font-black neon-text-pink tracking-tighter"
            >
              CAMPUS JUZZ
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => scrollToSection(link.href)}
                  className="text-white/70 hover:text-white font-mono text-sm uppercase tracking-wider transition-colors"
                >
                  {link.label}
                </button>
              ))}
              
              <button
                onClick={onAdminClick}
                className="px-4 py-2 border-2 border-cj-pink text-cj-pink font-mono text-sm uppercase tracking-wider hover:bg-cj-pink hover:text-white transition-all"
              >
                Submit a Story
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden w-10 h-10 flex items-center justify-center text-white"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        className={`fixed inset-0 z-30 bg-cj-violet/98 backdrop-blur-lg transition-all duration-300 md:hidden ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex flex-col items-center justify-center h-full gap-8">
          {navLinks.map((link, index) => (
            <button
              key={link.label}
              onClick={() => scrollToSection(link.href)}
              className="font-display text-3xl font-bold text-white hover:text-cj-pink transition-colors"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {link.label}
            </button>
          ))}
          
          <button
            onClick={() => {
              onAdminClick();
              setIsMobileMenuOpen(false);
            }}
            className="mt-4 px-8 py-3 border-2 border-cj-pink text-cj-pink font-mono text-sm uppercase tracking-wider hover:bg-cj-pink hover:text-white transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Submit a Story
          </button>
        </div>
      </div>
    </>
  );
};

export default Navigation;
