import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Music, Camera, Coffee } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface CultureSpotlightProps {
  onExploreLatest: () => void;
}

const CultureSpotlight = ({ onExploreLatest }: CultureSpotlightProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const confettiRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Headline animation
      gsap.fromTo(headlineRef.current,
        { x: '-10vw', rotateY: 18, opacity: 0 },
        {
          x: 0,
          rotateY: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: headlineRef.current,
            start: 'top 75%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      // Image card animation
      gsap.fromTo(imageRef.current,
        { x: '12vw', rotateY: -14, opacity: 0 },
        {
          x: 0,
          rotateY: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: imageRef.current,
            start: 'top 75%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      // Confetti parallax
      const confetti = confettiRef.current?.querySelectorAll('.confetti-piece');
      if (confetti) {
        confetti.forEach((piece, i) => {
          gsap.to(piece, {
            y: `${(i + 1) * -30}px`,
            rotation: (i + 1) * 45,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5
            }
          });
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen bg-cj-violet py-20 px-6 md:px-[6vw] overflow-hidden"
    >
      {/* Floating confetti decorations */}
      <div ref={confettiRef} className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="confetti-piece absolute top-[15%] left-[10%] w-8 h-3 border-2 border-cj-pink rotate-12" />
        <div className="confetti-piece absolute top-[25%] right-[15%] w-6 h-6 border-2 border-cj-cyan rotate-45" />
        <div className="confetti-piece absolute top-[60%] left-[8%] w-10 h-4 border-2 border-cj-lime -rotate-12" />
        <div className="confetti-piece absolute top-[45%] right-[10%] w-5 h-5 border-2 border-cj-purple rotate-[30deg]" />
        <div className="confetti-piece absolute bottom-[20%] left-[20%] w-7 h-3 border-2 border-cj-yellow -rotate-[25deg]" />
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center min-h-[70vh]">
          {/* Left: Text content */}
          <div ref={headlineRef} className="preserve-3d">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-[3px] bg-cj-cyan" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-cj-cyan">
                Spotlight
              </span>
            </div>

            <h2 className="font-display text-[clamp(3rem,10vw,7rem)] font-black text-white leading-none mb-4">
              CULTURE
            </h2>

            <h3 className="font-display text-2xl md:text-3xl font-bold text-white/80 mb-6">
              The moments between lectures.
            </h3>

            <p className="text-white/60 font-body text-base md:text-lg leading-relaxed mb-8 max-w-lg">
              We cover the events, the scenes, and the quiet rituals that make campus life memorable—from rooftop sunsets to basement gigs. Every story is a piece of the campus puzzle.
            </p>

            {/* Feature highlights */}
            <div className="flex flex-wrap gap-4 mb-8">
              <div className="flex items-center gap-2 text-white/70">
                <Music className="w-4 h-4 text-cj-pink" />
                <span className="font-mono text-xs">Live Music</span>
              </div>
              <div className="flex items-center gap-2 text-white/70">
                <Camera className="w-4 h-4 text-cj-cyan" />
                <span className="font-mono text-xs">Photography</span>
              </div>
              <div className="flex items-center gap-2 text-white/70">
                <Coffee className="w-4 h-4 text-cj-lime" />
                <span className="font-mono text-xs">Coffee Culture</span>
              </div>
            </div>

            <button
              onClick={onExploreLatest}
              className="btn-primary inline-flex items-center gap-3"
            >
              <span>Explore the latest issue</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {/* Right: Image card */}
          <div ref={imageRef} className="preserve-3d">
            <div className="relative">
              {/* Main image */}
              <div className="relative aspect-[4/3] neon-border-cyan overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&q=80"
                  alt="Campus Culture"
                  className="w-full h-full object-cover"
                  style={{ filter: 'saturate(0.6) contrast(1.1)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-cj-purple/30 via-transparent to-cj-violet/50" />
              </div>

              {/* Floating stats card */}
              <div className="absolute -bottom-6 -left-6 bg-cj-violet-light border-2 border-cj-pink p-4 shadow-neon">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="font-display text-2xl font-black text-cj-pink">50+</div>
                    <div className="font-mono text-[10px] text-white/60 uppercase">Events</div>
                  </div>
                  <div className="w-[1px] h-10 bg-white/20" />
                  <div className="text-center">
                    <div className="font-display text-2xl font-black text-cj-cyan">200+</div>
                    <div className="font-mono text-[10px] text-white/60 uppercase">Stories</div>
                  </div>
                  <div className="w-[1px] h-10 bg-white/20" />
                  <div className="text-center">
                    <div className="font-display text-2xl font-black text-cj-lime">5K+</div>
                    <div className="font-mono text-[10px] text-white/60 uppercase">Readers</div>
                  </div>
                </div>
              </div>

              {/* Decorative corner */}
              <div className="absolute -top-4 -right-4 w-20 h-20 border-t-2 border-r-2 border-cj-lime" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CultureSpotlight;
