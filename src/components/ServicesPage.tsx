import { ArrowRight, Check } from 'lucide-react';
import {
  DEFAULT_PAGE_CONTENT,
  PageContentConfig,
  ServiceItem,
} from '../data/portfolioData';
import { navigate } from '../lib/router';

interface ServicesPreviewProps {
  services: ServiceItem[];
  pageContent?: PageContentConfig;
}

export function ServicesPreviewSection({
  services,
  pageContent = DEFAULT_PAGE_CONTENT,
}: ServicesPreviewProps) {
  const published = services
    .filter((s) => s.status === 'published')
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 4);

  if (published.length === 0) return null;

  return (
    <section
      id="services"
      aria-labelledby="services-preview-heading"
      className="w-full border-b border-outline bg-surface-container py-16 md:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-outline pb-6">
          <div className="flex flex-col gap-1">
            <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
              {pageContent.servicesHomeEyebrow}
            </span>
            <h2
              id="services-preview-heading"
              className="font-display text-4xl md:text-[64px] md:leading-[68px] tracking-[1px] text-on-surface uppercase"
            >
              {pageContent.servicesHomeHeading}
            </h2>
          </div>

          <a
            href="/services"
            onClick={(e) => {
              e.preventDefault();
              navigate('/services');
            }}
            className="group inline-flex items-center gap-2 px-4 py-2.5 border border-outline bg-surface text-on-surface rounded-sm font-body text-xs font-semibold tracking-[1px] uppercase whitespace-nowrap shrink-0 hover:border-primary hover:text-primary"
          >
            <span>{pageContent.servicesHomeCta}</span>
            <ArrowRight className="w-4 h-4 text-primary transition-transform group-hover:translate-x-1" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {published.map((service, index) => (
            <div
              key={service.id}
              className="p-6 bg-surface border border-outline rounded-sm flex flex-col justify-between gap-5 hover:border-primary transition-colors"
            >
              <div className="flex flex-col gap-3">
                <span className="font-display text-2xl text-primary tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="font-title text-lg font-semibold text-on-surface uppercase">
                  {service.title}
                </h3>
                <p className="font-body text-xs leading-relaxed text-on-surface-variant">
                  {service.shortDescription}
                </p>
              </div>

              <a
                href={`/contact?service=${encodeURIComponent(service.title)}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/contact?service=${encodeURIComponent(service.title)}`);
                }}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[1px] text-primary uppercase hover:underline"
              >
                <span>{service.ctaLabel || 'Discuss a Project'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface ServicesPageProps {
  services: ServiceItem[];
  pageContent?: PageContentConfig;
}

export function ServicesPage({
  services,
  pageContent = DEFAULT_PAGE_CONTENT,
}: ServicesPageProps) {
  const published = services
    .filter((s) => s.status === 'published')
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="w-full bg-surface py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col gap-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-outline pb-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
              {pageContent.servicesPageEyebrow}
            </span>
            <h1 className="font-display text-5xl md:text-[84px] md:leading-[84px] tracking-[1px] text-on-surface uppercase">
              {pageContent.servicesPageHeading}
            </h1>
            <p className="font-body text-base leading-relaxed text-on-surface-variant pt-1">
              {pageContent.servicesPageDescription}
            </p>
          </div>

          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              navigate('/contact');
            }}
            className="inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3.5 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase whitespace-nowrap shrink-0 hover:bg-secondary"
          >
            <span>{pageContent.servicesPageCta}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {published.map((service, index) => (
            <article
              key={service.id}
              className="p-8 bg-surface-container border border-outline rounded-sm flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-outline pb-4">
                  <span className="font-display text-4xl text-primary tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-body text-[11px] font-medium tracking-[1px] text-on-surface-variant uppercase">
                    {service.engagement || 'Request a Quote'}
                  </span>
                </div>

                <h2 className="font-title text-2xl font-semibold text-on-surface uppercase">
                  {service.title}
                </h2>
                <p className="font-body text-sm leading-relaxed text-on-surface-variant">
                  {service.fullDescription || service.shortDescription}
                </p>

                <div className="flex flex-col gap-2 pt-2">
                  <span className="font-body text-[11px] font-semibold tracking-[1px] text-primary uppercase">
                    Typical Deliverables
                  </span>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 font-body text-xs text-on-surface"
                      >
                        <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-outline flex items-center justify-between">
                <a
                  href={`/contact?service=${encodeURIComponent(service.title)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/contact?service=${encodeURIComponent(service.title)}`);
                  }}
                  className="group inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-sm font-body text-xs font-semibold tracking-[1px] uppercase hover:bg-secondary"
                >
                  <span>{service.ctaLabel || 'Discuss a Project'}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href="/projects"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/projects');
                  }}
                  className="font-body text-xs font-medium tracking-[1px] text-on-surface-variant uppercase hover:text-primary"
                >
                  See Related Work →
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
