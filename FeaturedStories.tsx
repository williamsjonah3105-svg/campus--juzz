import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, BookOpen, Crown, Heart } from 'lucide-react';
import { mockMagazines, categories } from '@/data/mockData';
import type { MagazineCategory } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface FeaturedStoriesProps {
  onReadMagazine: (magazineId: string) => void;
}

const FeaturedStories = ({ onReadMagazine }: FeaturedStoriesProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<MagazineCategory>('All');

  const filteredMagazines = activeCategory === 'All'
    ? mockMagazines
    : mockMagazines.filter(m => m.category === activeCategory);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      // Header animation
      gsap.fromTo(headerRef.current,
        { y: '6vh', opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: headerRef.current,
            start: 'top 75%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      // Cards staggered animation
      const cards = cardsRef.current?.querySelectorAll('.story-card');
      if (cards) {
        gsap.fromTo(cards,
          { y: '10vh', rotateX: 10, opacity: 0 },
          {
            y: 0,
            rotateX: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: cardsRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, [filteredMagazines]);

  const getCategoryColor = (category: MagazineCategory) => {
    const colors: Record<string, string> = {
      'All': 'border-cj-pink text-cj-pink',
      'Campus News': 'border-cj-cyan text-cj-cyan',
      'Fashion': 'border-cj-lime text-cj-lime',
      'Events': 'border-cj-purple text-cj-purple',
      'Sports': 'border-cj-yellow text-cj-yellow',
      'Lifestyle': 'border-cj-pink text-cj-pink',
      'Culture': 'border-cj-cyan text-cj-cyan',
      'Nightlife': 'border-cj-purple text-cj-purple',
      'Voices': 'border-cj-lime text-cj-lime',
    };
    return colors[category] || 'border-cj-pink text-cj-pink';
  };

  return (
    <section
      ref={sectionRef}
      id="featured"
      className="relative w-full min-h-screen bg-cj-violet-light py-20 px-6 md:px-[6vw]"
    >
      {/* Header */}
      <div ref={headerRef} className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-12">
        <div>
          <h2 className="font-display text-[clamp(2.5rem,6vw,5rem)] font-black text-white leading-none mb-2">
            Featured Stories
          </h2>
          <p className="text-white/60 font-body text-sm md:text-base">
            Discover the latest from campus life
          </p>
        </div>

        {/* Category Chips */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-2 transition-all duration-200 ${
                activeCategory === category
                  ? `bg-${getCategoryColor(category).split(' ')[0].replace('border-', 'cj-')} text-cj-violet`
                  : getCategoryColor(category)
              } hover:scale-105`}
              style={{
                borderColor: activeCategory === category ? undefined : undefined,
                backgroundColor: activeCategory === category
                  ? category === 'All' ? '#FF2E63'
                    : category === 'Campus News' ? '#00F0FF'
                      : category === 'Fashion' ? '#C8FF2E'
                        : category === 'Events' ? '#B829F7'
                          : category === 'Sports' ? '#FFE600'
                            : category === 'Lifestyle' ? '#FF2E63'
                              : category === 'Culture' ? '#00F0FF'
                                : category === 'Nightlife' ? '#B829F7'
                                  : '#C8FF2E'
                  : 'transparent',
                color: activeCategory === category ? '#1A0A2E' : undefined,
              }}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Stories Grid */}
      <div
        ref={cardsRef}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1000"
      >
        {filteredMagazines.map((magazine, index) => (
          <article
            key={magazine.id}
            className="story-card group preserve-3d"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="card-neon rounded-sm overflow-hidden h-full flex flex-col">
              {/* Thumbnail */}
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={magazine.coverImage}
                  alt={magazine.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  style={{ filter: 'saturate(0.6) contrast(1.1)' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cj-violet/80 via-transparent to-transparent" />
                
                {/* Category badge */}
                <div className={`absolute top-3 left-3 px-3 py-1 text-xs font-mono font-bold uppercase border ${getCategoryColor(magazine.category)} bg-cj-violet/90`}>
                  {magazine.category}
                </div>

                {/* Premium badge */}
                {magazine.isPremium && (
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-xs font-mono font-bold uppercase bg-cj-pink text-white flex items-center gap-1">
                    <Crown className="w-3 h-3" />
                    ${magazine.price}
                  </div>
                )}

                {/* Views count */}
                <div className="absolute top-3 right-3 flex items-center gap-1 text-white/70 text-xs font-mono">
                  <BookOpen className="w-3 h-3" />
                  {magazine.views.toLocaleString()}
                </div>
              </div>

              {/* Content */}
              <div className="p-5 flex flex-col flex-grow">
                <div className="flex items-center gap-2 text-white/50 text-xs font-mono mb-2">
                  <span>{magazine.issueNumber}</span>
                  <span>•</span>
                  <span>{new Date(magazine.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-cj-pink">
                    <Heart className="w-3 h-3" />
                    {magazine.likes}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-white mb-2 group-hover:text-cj-pink transition-colors">
                  {magazine.title}
                </h3>

                <p className="text-white/60 font-body text-sm leading-relaxed mb-4 flex-grow line-clamp-2">
                  {magazine.description}
                </p>

                <button
                  onClick={() => onReadMagazine(magazine.id)}
                  className="flex items-center gap-2 text-cj-pink font-mono text-sm font-bold uppercase tracking-wider group/btn"
                >
                  <span className="group-hover/btn:underline">Read</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Empty state */}
      {filteredMagazines.length === 0 && (
        <div className="text-center py-20">
          <p className="text-white/50 font-body text-lg">
            No stories found in this category.
          </p>
        </div>
      )}
    </section>
  );
};

export default FeaturedStories;
