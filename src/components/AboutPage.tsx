import { ArrowRight } from 'lucide-react';
import {
  DEFAULT_PAGE_CONTENT,
  DesignerProfile,
  EducationItem,
  ExperienceItem,
  PageContentConfig,
  ServiceItem,
  SkillItem,
} from '../data/portfolioData';
import { navigate } from '../lib/router';
import { ResilientImage } from './ResilientImage';

interface AboutPageProps {
  profile: DesignerProfile;
  services: ServiceItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  pageContent?: PageContentConfig;
}

export function AboutPage({
  profile,
  services,
  experience,
  education,
  skills,
  pageContent = DEFAULT_PAGE_CONTENT,
}: AboutPageProps) {
  const publishedServices = services.filter((s) => s.status === 'published');

  return (
    <div className="w-full bg-surface">
      {/* 1. About Hero */}
      <section className="w-full border-b border-outline bg-surface-container py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-12">
          <div className="flex flex-col gap-2 border-b border-outline pb-6">
            <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
              {pageContent.aboutPageEyebrow} · {profile.contact.location}
            </span>
            <h1 className="font-display text-5xl md:text-[84px] md:leading-[84px] tracking-[1px] text-on-surface uppercase">
              {pageContent.aboutPageHeading}
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <figure className="w-full max-w-md aspect-[3/4] bg-surface border border-outline rounded-sm overflow-hidden flex flex-col">
                <div className="flex-1 overflow-hidden bg-surface-container-high">
                  <ResilientImage
                    src={profile.portraitImage}
                    alt={profile.portraitAlt}
                    title={profile.name}
                    className="w-full h-full object-cover object-top scale-[1.03]"
                  />
                </div>
                <figcaption className="px-4 py-3 border-t border-outline bg-surface flex items-center justify-between text-[11px] font-medium tracking-[1.2px] uppercase">
                  <span className="text-on-surface-variant">{profile.name}</span>
                  <span className="text-primary">{profile.fullTitle}</span>
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-8">
              <div className="flex flex-col gap-4">
                <h2 className="font-title text-2xl md:text-3xl font-semibold text-on-surface leading-snug">
                  {profile.statement}
                </h2>
                <p className="font-body text-base leading-[26px] text-on-surface-variant">
                  {profile.bio}
                </p>
                <p className="font-body text-base leading-[26px] text-on-surface-variant">
                  {profile.story}
                </p>
              </div>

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

              <div className="flex flex-wrap gap-4">
                <a
                  href="/projects"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/projects');
                  }}
                  className="group inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase hover:bg-secondary"
                >
                  <span>Explore Selected Work</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/contact');
                  }}
                  className="inline-flex items-center px-6 py-3 border border-outline bg-surface text-on-surface rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase hover:border-primary hover:text-primary"
                >
                  Start a Project
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. What I Do / Disciplines */}
      {publishedServices.length > 0 && (
        <section className="w-full border-b border-outline bg-surface py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline pb-4">
              <div>
                <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                  {pageContent.aboutPageCapabilitiesEyebrow}
                </span>
                <h2 className="font-display text-4xl md:text-5xl text-on-surface uppercase mt-1">
                  {pageContent.aboutPageCapabilitiesHeading}
                </h2>
              </div>
              <a
                href="/services"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/services');
                }}
                className="font-body text-xs font-semibold tracking-[1px] text-primary uppercase hover:underline"
              >
                Full Services Directory →
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {publishedServices.map((service) => (
                <div
                  key={service.id}
                  className="p-6 bg-surface-container border border-outline rounded-sm flex flex-col gap-3"
                >
                  <h3 className="font-title text-lg font-semibold text-on-surface uppercase">
                    {service.title}
                  </h3>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {service.shortDescription}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    {service.deliverables.map((d) => (
                      <span
                        key={d}
                        className="px-2.5 py-1 border border-outline bg-surface text-[11px] text-on-surface-variant uppercase tracking-[0.8px]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Experience & Education */}
      <section className="w-full border-b border-outline bg-surface-container py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Experience Timeline */}
          {experience.length > 0 && (
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="border-b border-outline pb-3">
                <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                  {pageContent.aboutPageExperienceEyebrow}
                </span>
                <h2 className="font-display text-4xl text-on-surface uppercase mt-1">
                  {pageContent.aboutPageExperienceHeading}
                </h2>
              </div>
              <div className="flex flex-col">
                {experience.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className={`py-5 flex flex-col gap-1.5 ${
                      idx < experience.length - 1 ? 'border-b border-outline' : ''
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-title text-base font-semibold text-on-surface uppercase">
                        {exp.role}
                      </h3>
                      <span className="font-body text-xs font-semibold text-primary tabular-nums whitespace-nowrap">
                        {exp.period}
                      </span>
                    </div>
                    <span className="font-body text-xs text-primary/90 uppercase tracking-[0.8px]">
                      {exp.organization}
                    </span>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed pt-1">
                      {exp.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="border-b border-outline pb-3">
                <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                  {pageContent.aboutPageEducationEyebrow}
                </span>
                <h2 className="font-display text-4xl text-on-surface uppercase mt-1">
                  {pageContent.aboutPageEducationHeading}
                </h2>
              </div>
              <div className="flex flex-col">
                {education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className={`py-5 flex flex-col gap-1.5 ${
                      idx < education.length - 1 ? 'border-b border-outline' : ''
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-title text-base font-semibold text-on-surface uppercase">
                        {edu.degree}
                      </h3>
                      <span className="font-body text-xs font-semibold text-primary tabular-nums whitespace-nowrap">
                        {edu.year}
                      </span>
                    </div>
                    <span className="font-body text-sm text-on-surface">{edu.institution}</span>
                    <p className="font-body text-xs text-on-surface-variant pt-1">{edu.focus}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Skills & Creative Philosophy */}
      <section className="w-full border-b border-outline bg-surface py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="border-b border-outline pb-3">
              <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                {pageContent.aboutPageSkillsEyebrow}
              </span>
              <h2 className="font-display text-4xl text-on-surface uppercase mt-1">
                {pageContent.aboutPageSkillsHeading}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {skills.map((skill) => (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="px-4 py-2.5 border border-outline bg-surface-container text-on-surface text-xs font-medium uppercase tracking-[1px] rounded-sm hover:border-primary hover:text-primary cursor-pointer transition-colors"
                >
                  {skill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <blockquote className="p-8 bg-surface-container border border-outline rounded-sm relative">
              <span className="font-display text-6xl leading-none text-primary block mb-2">
                &ldquo;
              </span>
              <p className="font-title text-xl md:text-2xl font-medium text-on-surface leading-snug">
                {profile.philosophy}
              </p>
              <footer className="mt-4 text-xs font-medium tracking-[1px] text-primary uppercase">
                — {pageContent.philosophyLabel} · {profile.name}
              </footer>
            </blockquote>
          </div>
        </div>
      </section>
    </div>
  );
}
