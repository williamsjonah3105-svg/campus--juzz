import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Sparkles } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const leftBlockRef = useRef<HTMLDivElement>(null);
  const rightBlockRef = useRef<HTMLDivElement>(null);
  const badge1Ref = useRef<HTMLDivElement>(null);
  const badge2Ref = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Initial load animation
      const loadTl = gsap.timeline({ defaults: { ease: 'power2.out' } });

      // Glow fade in
      loadTl.fromTo(glowRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.6 }
      );

      // Portrait card entrance
      loadTl.fromTo(portraitRef.current,
        { y: '12vh', scale: 0.92, rotateX: 18, opacity: 0 },
        { y: 0, scale: 1, rotateX: 0, opacity: 1, duration: 0.9, ease: 'power2.out' },
        '-=0.3'
      );

      // Title entrance
      loadTl.fromTo(titleRef.current,
        { y: '-6vh', opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.4)' },
        '-=0.5'
      );

      // Left block entrance
      loadTl.fromTo(leftBlockRef.current,
        { x: '-18vw', rotateY: 35, opacity: 0 },
        { x: 0, rotateY: 0, opacity: 1, duration: 0.8 },
        '-=0.4'
      );

      // Right block entrance
      loadTl.fromTo(rightBlockRef.current,
        { x: '18vw', rotateY: -35, opacity: 0 },
        { x: 0, rotateY: 0, opacity: 1, duration: 0.8 },
        '-=0.6'
      );

      // Badges pop in
      loadTl.fromTo([badge1Ref.current, badge2Ref.current],
        { scale: 0.85, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, stagger: 0.08, ease: 'back.out(1.6)' },
        '-=0.4'
      );

      // Scroll-driven exit animation
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
          onLeaveBack: () => {
            // Reset all elements when scrolling back to top
            gsap.set([portraitRef.current, titleRef.current, leftBlockRef.current, rightBlockRef.current, badge1Ref.current, badge2Ref.current], {
              clearProps: 'all'
            });
          }
        }
      });

      // Phase 1 (0-30%): Hold - minimal movement
      // Phase 2 (30-70%): Settle - micro parallax
      scrollTl.fromTo(portraitRef.current,
        { y: 0 },
        { y: '-1vh', ease: 'none' },
        0.3
      );

      // Phase 3 (70-100%): Exit - dramatic
      scrollTl.fromTo(portraitRef.current,
        { z: 0, y: '-1vh', rotateX: 0, scale: 1, opacity: 1 },
        { z: -400, y: '-10vh', rotateX: 10, scale: 0.92, opacity: 0, ease: 'power2.in' },
        0.7
      );

      scrollTl.fromTo(titleRef.current,
        { y: 0, rotateX: 0, opacity: 1 },
        { y: '-18vh', rotateX: 25, opacity: 0, ease: 'power2.in' },
        0.7
      );

      scrollTl.fromTo(leftBlockRef.current,
        { x: 0, rotateY: 0, z: 0, opacity: 1 },
        { x: '-55vw', rotateY: 55, z: -300, opacity: 0, ease: 'power2.in' },
        0.7
      );

      scrollTl.fromTo(rightBlockRef.current,
        { x: 0, rotateY: 0, z: 0, opacity: 1 },
        { x: '55vw', rotateY: -55, z: -300, opacity: 0, ease: 'power2.in' },
        0.7
      );

      scrollTl.fromTo([badge1Ref.current, badge2Ref.current],
        { y: 0, scale: 1, opacity: 1 },
        { y: '10vh', scale: 0.9, opacity: 0, ease: 'power2.in' },
        0.75
      );

    }, section);

    return () => ctx.revert();
  }, []);

  const scrollToContent = () => {
    const featuredSection = document.getElementById('featured');
    if (featuredSection) {
      featuredSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-screen h-screen overflow-hidden bg-cj-violet perspective-1000"
    >
      {/* Background Glow */}
      <div
        ref={glowRef}
        className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vh] glow-violet pointer-events-none"
      />

      {/* Portrait Photo Card */}
      <div
        ref={portraitRef}
        className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[34vw] h-[78vh] preserve-3d"
        style={{ zIndex: 3 }}
      >
        <div className="relative w-full h-full neon-border-cyan shadow-card overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80"
            alt="Campus Life"
            className="w-full h-full object-cover"
            style={{
              filter: 'saturate(0.6) contrast(1.1)',
            }}
          />
          {/* Violet overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-cj-violet/40 via-cj-purple/20 to-transparent" />
        </div>
      </div>

      {/* Title */}
      <h1
        ref={titleRef}
        className="absolute left-1/2 top-[10vh] -translate-x-1/2 font-display text-[clamp(3rem,8vw,7rem)] font-black tracking-tighter neon-text-pink whitespace-nowrap"
        style={{ zIndex: 5 }}
      >
        CAMPUS JUZZ
      </h1>

      {/* Bottom-left typographic block */}
      <div
        ref={leftBlockRef}
        className="absolute left-[6vw] bottom-[8vh] w-[34vw] preserve-3d"
        style={{ zIndex: 4 }}
      >
        <h2 className="font-display text-[clamp(2rem,5vw,4rem)] font-black text-white leading-none mb-2">
          CAMPUS
        </h2>
        <div className="w-full h-[3px] bg-cj-lime mb-3 shadow-neon-lime" />
        <p className="text-white/90 font-body text-sm md:text-base leading-relaxed">
          The stories that shape student life.
        </p>
        <p className="text-white/70 font-mono text-xs mt-1">
          Fresh every week.
        </p>
      </div>

      {/* Bottom-right typographic block */}
      <div
        ref={rightBlockRef}
        className="absolute right-[6vw] bottom-[8vh] w-[34vw] text-right preserve-3d"
        style={{ zIndex: 4 }}
      >
        <h2 className="font-display text-[clamp(2rem,5vw,4rem)] font-black text-white leading-none mb-2">
          LIFE
        </h2>
        <div className="w-full h-[3px] bg-cj-yellow mb-3 ml-auto shadow-neon" style={{ boxShadow: '0 0 20px rgba(255, 230, 0, 0.4)' }} />
        <p className="text-white/90 font-body text-sm md:text-base leading-relaxed">
          Culture, chaos, and creativity.
        </p>
        <p className="text-white/70 font-mono text-xs mt-1">
          Read it loud.
        </p>
      </div>

      {/* Top-left badge */}
      <div
        ref={badge1Ref}
        className="absolute left-[6vw] top-[18vh] px-4 py-2 neon-border-lime bg-cj-violet/80"
        style={{ zIndex: 6 }}
      >
        <span className="font-mono text-xs font-bold text-cj-lime flex items-center gap-2">
          <Sparkles className="w-3 h-3" />
          FREE ISSUE
        </span>
      </div>

      {/* Top-right badge */}
      <div
        ref={badge2Ref}
        className="absolute right-[6vw] top-[18vh] px-4 py-2 neon-border-purple bg-cj-violet/80"
        style={{ zIndex: 6 }}
      >
        <span className="font-mono text-xs font-bold text-cj-purple flex items-center gap-2">
          <Sparkles className="w-3 h-3" />
          NEW DROP
        </span>
      </div>

      {/* Bottom-center scroll hint */}
      <button
        onClick={scrollToContent}
        className="absolute left-1/2 bottom-[4vh] -translate-x-1/2 flex flex-col items-center gap-2 text-white/50 hover:text-cj-pink transition-colors cursor-pointer group"
        style={{ zIndex: 6 }}
      >
        <span className="font-mono text-xs">Scroll to open</span>
        <ArrowRight className="w-4 h-4 rotate-90 group-hover:translate-y-1 transition-transform" />
      </button>

      {/* Floating decorative elements */}
      <div className="absolute top-[25%] left-[15%] w-3 h-3 bg-cj-pink/30 rounded-full animate-float" style={{ animationDelay: '0s' }} />
      <div className="absolute top-[35%] right-[20%] w-2 h-2 bg-cj-cyan/40 rounded-full animate-float" style={{ animationDelay: '1s' }} />
      <div className="absolute bottom-[30%] left-[25%] w-2 h-2 bg-cj-lime/30 rounded-full animate-float" style={{ animationDelay: '2s' }} />
    </section>
  );
};

export default Hero;
