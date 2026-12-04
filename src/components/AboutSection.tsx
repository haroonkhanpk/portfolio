import { ArrowRight } from 'lucide-react';
import {
  DEFAULT_PAGE_CONTENT,
  DESIGNER_PROFILE,
  DesignerProfile,
  PageContentConfig,
} from '../data/portfolioData';
import { navigate } from '../lib/router';
import { ResilientImage } from './ResilientImage';

interface AboutSectionProps {
  profile?: DesignerProfile;
  pageContent?: PageContentConfig;
}

export function AboutSection({
  profile = DESIGNER_PROFILE,
  pageContent = DEFAULT_PAGE_CONTENT,
}: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="w-full border-b border-outline bg-surface-container py-16 md:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline pb-6">
          <div className="flex flex-col gap-1">
            <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
              {pageContent.aboutEyebrow}
            </span>
            <h2
              id="about-heading"
              className="font-display text-4xl md:text-[72px] md:leading-[74px] tracking-[1px] text-on-surface uppercase"
            >
              {pageContent.aboutHeading}
            </h2>
          </div>

          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              navigate('/about');
            }}
            className="group inline-flex items-center gap-2 px-4 py-2.5 border border-outline bg-surface text-on-surface rounded-sm font-body text-xs font-semibold tracking-[1px] uppercase whitespace-nowrap shrink-0 hover:border-primary hover:text-primary transition-colors duration-150"
          >
            <span>{pageContent.aboutReadMoreLabel}</span>
            <ArrowRight
              className="w-4 h-4 text-primary transition-transform duration-150 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* 12-Column Split: Studio Portrait + Statement, Bio & Key Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Studio Portrait */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <figure className="w-full max-w-md aspect-[3/4] bg-surface border border-outline rounded-sm relative overflow-hidden flex flex-col">
              <div className="flex-1 w-full overflow-hidden relative bg-surface-container-high">
                <ResilientImage
                  src={profile.portraitImage}
                  alt={profile.portraitAlt}
                  title={profile.name}
                  className="w-full h-full object-cover object-top scale-[1.04]"
                />
              </div>
              <figcaption className="w-full px-4 py-3 border-t border-outline bg-surface flex items-center justify-between gap-2">
                <span className="font-body text-[11px] font-medium tracking-[1.4px] text-on-surface-variant uppercase">
                  {pageContent.aboutPortraitCaption}
                </span>
                <span className="font-body text-[11px] font-medium tracking-[1.4px] text-primary uppercase">
                  {profile.contact.location}
                </span>
              </figcaption>
            </figure>
          </div>

          {/* Right: Creative Statement, Bio & Key Statistics */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <p className="font-title text-2xl md:text-3xl leading-snug font-semibold tracking-[-0.2px] text-on-surface text-balance">
                {profile.statement}
              </p>
              <p className="font-body text-base leading-[26px] text-on-surface-variant max-w-prose text-pretty">
                {profile.bio} {profile.story}
              </p>
            </div>

            {/* Key Statistics */}
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-b border-outline py-6">
              {profile.stats.map((stat) => (
                <div key={stat.label} className="flex flex-col gap-1">
                  <dd className="font-display text-4xl md:text-5xl text-primary tabular-nums">
                    {stat.value}
                  </dd>
                  <dt className="font-body text-[11px] font-medium tracking-[1.4px] text-on-surface-variant uppercase">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/about');
                }}
                className="group inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-sm font-body text-[13px] font-semibold tracking-[1.2px] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>{pageContent.aboutBioCta}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

              <a
                href="/services"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/services');
                }}
                className="inline-flex items-center gap-2 border border-outline bg-surface text-on-surface px-6 py-3 rounded-sm font-body text-[13px] font-semibold tracking-[1.2px] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-primary hover:text-primary"
              >
                <span>{pageContent.aboutServicesCta}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
