import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, Send, Check, Users, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

gsap.registerPlugin(ScrollTrigger);

const Newsletter = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(cardRef.current,
        { scale: 0.92, rotateX: 12, y: '8vh', opacity: 0 },
        {
          scale: 1,
          rotateX: 0,
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsLoading(false);
    setIsSubscribed(true);
    toast.success('Successfully subscribed to Campus Juzz!');
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[80vh] bg-cj-violet-light py-20 px-6 md:px-[6vw] flex items-center justify-center"
    >
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[20%] left-[5%] w-32 h-32 border border-cj-pink/20 rounded-full" />
        <div className="absolute bottom-[15%] right-[10%] w-24 h-24 border border-cj-cyan/20 rounded-full" />
        <div className="absolute top-[40%] right-[20%] w-2 h-2 bg-cj-lime/40 rounded-full" />
        <div className="absolute bottom-[30%] left-[15%] w-3 h-3 bg-cj-purple/40 rounded-full" />
      </div>

      {/* Main card */}
      <div
        ref={cardRef}
        className="relative w-full max-w-3xl preserve-3d"
      >
        <div className="neon-border-pink bg-cj-violet/80 backdrop-blur-sm p-8 md:p-12">
          {/* Corner decorations */}
          <div className="absolute -top-3 -left-3 w-6 h-6 border-t-2 border-l-2 border-cj-cyan" />
          <div className="absolute -top-3 -right-3 w-6 h-6 border-t-2 border-r-2 border-cj-cyan" />
          <div className="absolute -bottom-3 -left-3 w-6 h-6 border-b-2 border-l-2 border-cj-cyan" />
          <div className="absolute -bottom-3 -right-3 w-6 h-6 border-b-2 border-r-2 border-cj-cyan" />

          {!isSubscribed ? (
            <>
              {/* Header */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-cj-pink/10 border border-cj-pink/30 rounded-full mb-4">
                  <Sparkles className="w-4 h-4 text-cj-pink" />
                  <span className="font-mono text-xs font-bold uppercase text-cj-pink">Weekly Newsletter</span>
                </div>
                
                <h2 className="font-display text-[clamp(2rem,5vw,4rem)] font-black text-white leading-none mb-4">
                  Get Campus Juzz weekly.
                </h2>
                
                <p className="text-white/60 font-body text-base md:text-lg">
                  One email. No spam. All vibe.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto mb-6">
                <div className="relative flex-grow">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border-2 border-white/10 text-white placeholder:text-white/40 font-body focus:border-cj-pink focus:outline-none transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Subscribe</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Trust indicators */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-white/50 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span className="font-mono">Join 2,000+ readers</span>
                </div>
                <span className="hidden sm:block">•</span>
                <span className="font-mono text-xs">Unsubscribe anytime. We keep it short.</span>
              </div>
            </>
          ) : (
            /* Success state */
            <div className="text-center py-8">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-cj-lime/20 flex items-center justify-center">
                <Check className="w-10 h-10 text-cj-lime" />
              </div>
              
              <h3 className="font-display text-3xl font-black text-white mb-4">
                You&apos;re in!
              </h3>
              
              <p className="text-white/60 font-body text-lg mb-2">
                Welcome to the Campus Juzz family.
              </p>
              
              <p className="text-white/40 font-mono text-sm">
                Check your inbox for a confirmation email.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
