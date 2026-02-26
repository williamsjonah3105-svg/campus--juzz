import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Instagram, Twitter, Youtube, Mail, Heart, ExternalLink } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const Footer = () => {
  const footerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(contentRef.current,
        { y: '4vh', opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: footer,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      // Social icons stagger
      const socials = footer.querySelectorAll('.social-icon');
      gsap.fromTo(socials,
        { scale: 0.9, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.4,
          stagger: 0.08,
          ease: 'back.out(1.4)',
          scrollTrigger: {
            trigger: footer,
            start: 'top 80%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    }, footer);

    return () => ctx.revert();
  }, []);

  const navLinks = [
    { label: 'Issues', href: '#featured' },
    { label: 'About', href: '#about' },
    { label: 'Submit a Story', href: '#submit' },
    { label: 'Privacy', href: '#privacy' },
  ];

  const socialLinks = [
    { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
    { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
    { icon: Youtube, href: 'https://youtube.com', label: 'YouTube' },
    { icon: Mail, href: 'mailto:hello@campusjuzz.com', label: 'Email' },
  ];

  return (
    <footer
      ref={footerRef}
      className="relative w-full bg-cj-violet py-16 px-6 md:px-[6vw]"
    >
      <div ref={contentRef} className="max-w-6xl mx-auto">
        {/* Top section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8 mb-12">
          {/* Logo and tagline */}
          <div>
            <h3 className="font-display text-3xl font-black neon-text-pink mb-2">
              CAMPUS JUZZ
            </h3>
            <p className="text-white/60 font-body text-sm">
              Your campus. Your stories.
            </p>
          </div>

          {/* Navigation */}
          <nav className="flex flex-wrap gap-6">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-white/70 hover:text-cj-pink font-mono text-sm uppercase tracking-wider transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Divider */}
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent mb-12" />

        {/* Middle section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8 mb-12">
          {/* Social icons */}
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon w-10 h-10 border-2 border-white/20 flex items-center justify-center text-white/60 hover:border-cj-pink hover:text-cj-pink hover:shadow-neon transition-all duration-200"
                aria-label={social.label}
              >
                <social.icon className="w-4 h-4" />
              </a>
            ))}
          </div>

          {/* Sign-off badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 border border-cj-lime/50">
            <Heart className="w-3 h-3 text-cj-lime" />
            <span className="font-mono text-xs text-cj-lime uppercase tracking-wider">
              Made for students
            </span>
          </div>
        </div>

        {/* Bottom section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-white/40 text-xs font-mono">
          <p>
            &copy; {new Date().getFullYear()} Campus Juzz. All rights reserved.
          </p>
          
          <a
            href="#admin"
            className="flex items-center gap-1 hover:text-cj-cyan transition-colors"
          >
            <span>Admin Login</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Large background text */}
      <div className="absolute bottom-0 left-0 right-0 overflow-hidden pointer-events-none">
        <div className="font-display text-[20vw] font-black text-white/[0.02] leading-none text-center whitespace-nowrap">
          CAMPUS JUZZ
        </div>
      </div>
    </footer>
  );
};

export default Footer;
