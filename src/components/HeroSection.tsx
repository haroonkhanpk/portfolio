import { ArrowRight } from 'lucide-react';
import {
  DEFAULT_PAGE_CONTENT,
  DESIGNER_PROFILE,
  DesignerProfile,
  PageContentConfig,
  resolveStudioMediaUrl,
} from '../data/portfolioData';
import { navigate } from '../lib/router';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  profile?: DesignerProfile;
  pageContent?: PageContentConfig;
}

export function HeroSection({
  profile = DESIGNER_PROFILE,
  pageContent = DEFAULT_PAGE_CONTENT,
}: HeroSectionProps) {
  const greetingText = pageContent.heroGreeting || profile.greeting;
  const rawSlides =
    profile.heroBackgroundGallery && profile.heroBackgroundGallery.length > 0
      ? profile.heroBackgroundGallery
      : DESIGNER_PROFILE.heroBackgroundGallery;

  const slides = rawSlides.map((frame) => ({
    src: resolveStudioMediaUrl(frame.src),
    alt: frame.alt,
  }));

  const isSingleSlide = slides.length === 1;
  const loopSlides = isSingleSlide ? slides : [...slides, ...slides];

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative w-full min-h-[540px] md:min-h-[620px] border-b border-outline bg-surface overflow-hidden"
    >
      {/* Seamless Auto-Scrolling Designer Studio Filmstrip */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className={
            isSingleSlide
              ? 'flex h-full w-full'
              : 'flex h-full w-max animate-hero-scroll-lr'
          }
        >
          {loopSlides.map((frame, idx) => (
            <div
              key={`${frame.src}-${idx}`}
              className={`h-full shrink-0 overflow-hidden ${
                isSingleSlide
                  ? 'w-full'
                  : 'w-[85vw] sm:w-[60vw] md:w-[50vw] lg:w-[44vw] border-l border-outline/60'
              }`}
            >
              <ResilientImage
                src={frame.src}
                alt={frame.alt}
                className="w-full h-full object-cover object-center opacity-80"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-surface/45 via-surface/15 to-surface/65" />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-10 pb-16 md:pt-14 md:pb-24 relative z-10 flex flex-col gap-10 md:gap-14">
        {/* Bold Editorial Masthead */}
        <div className="w-full flex justify-center items-center select-none overflow-hidden">
          <span className="font-display text-[64px] sm:text-[108px] md:text-[148px] lg:text-[172px] text-primary uppercase tracking-[2px] text-center leading-[0.9] drop-shadow-[0_6px_28px_rgba(0,27,23,0.92)]">
            {pageContent.heroMasthead || 'PORTFOLIO'}
          </span>
        </div>

        {/* Hero Introduction Card anchored cleanly over scrolling studio stage */}
        <div className="max-w-xl bg-surface/80 backdrop-blur-xs border border-outline/80 p-6 md:p-8 rounded-sm flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <span className="font-body text-[13px] font-semibold tracking-[1.2px] text-primary uppercase">
              {greetingText}
            </span>
            <h1
              id="hero-heading"
              className="font-display text-4xl md:text-[56px] md:leading-[60px] tracking-[0.5px] text-on-surface uppercase text-balance"
            >
              {profile.displayName}
            </h1>
            <p className="font-body text-[13px] font-semibold tracking-[1.2px] text-primary uppercase">
              {profile.fullTitle}
            </p>
          </div>

          <p className="font-body text-sm md:text-base leading-[24px] text-on-surface-variant text-pretty">
            {profile.bio}
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-4">
            <a
              href="/projects"
              onClick={(e) => {
                e.preventDefault();
                navigate('/projects');
              }}
              className="group inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-sm uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="font-body text-[13px] font-semibold tracking-[1.2px]">
                {pageContent.heroPrimaryCta || 'View Projects'}
              </span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>

            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigate('/about');
              }}
              className="inline-flex items-center px-5 py-3 border border-outline bg-surface-container text-on-surface rounded-sm font-body text-[13px] font-semibold tracking-[1.2px] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {pageContent.heroSecondaryCta || 'About Me'}
            </a>

            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigate('/contact');
              }}
              className="inline-flex items-center px-5 py-3 border border-outline bg-surface-container text-primary rounded-sm font-body text-[13px] font-semibold tracking-[1.2px] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-primary hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {pageContent.heroTertiaryCta || 'Start a Project'}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
