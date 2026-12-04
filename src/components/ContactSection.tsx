import { useState } from 'react';
import { navigate } from '../lib/router';
import { ArrowRight, Check, Copy } from 'lucide-react';
import {
  DEFAULT_PAGE_CONTENT,
  DESIGNER_PROFILE,
  DesignerProfile,
  PageContentConfig,
} from '../data/portfolioData';
import { ResilientImage } from './ResilientImage';

interface ContactSectionProps {
  profile?: DesignerProfile;
  pageContent?: PageContentConfig;
  onOpenInquiry: () => void;
}

export function ContactSection({
  profile = DESIGNER_PROFILE,
  pageContent = DEFAULT_PAGE_CONTENT,
  onOpenInquiry,
}: ContactSectionProps) {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const handleCopy = async (field: 'email' | 'phone', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((current) => (current === field ? null : current));
      }, 2000);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="w-full bg-surface-container py-16 md:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Heading, Copy, Contact Details & Primary CTA */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
                {pageContent.contactHomeEyebrow}
              </span>
              <h2
                id="contact-heading"
                className="font-display text-4xl md:text-[72px] md:leading-[74px] tracking-[1px] text-on-surface uppercase text-balance"
              >
                {pageContent.contactHomeHeading}
              </h2>
              <p className="font-body text-base leading-[26px] text-on-surface-variant max-w-prose text-pretty">
                {pageContent.contactHomeDescription}
              </p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-b border-outline py-6">
              <div className="flex flex-col gap-1">
                <dt className="font-body text-[11px] font-medium tracking-[1.4px] text-primary uppercase">
                  Email
                </dt>
                <dd>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', profile.contact.email)}
                    className="inline-flex items-center gap-2 font-body text-sm text-on-surface hover:text-primary cursor-pointer transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span>{profile.contact.email}</span>
                    {copiedField === 'email' ? (
                      <span className="inline-flex items-center gap-1 text-xs text-primary">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </span>
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-on-surface-variant" aria-hidden="true" />
                    )}
                  </button>
                </dd>
              </div>

              <div className="flex flex-col gap-1">
                <dt className="font-body text-[11px] font-medium tracking-[1.4px] text-primary uppercase">
                  Website
                </dt>
                <dd className="font-body text-sm text-on-surface">{profile.contact.website}</dd>
              </div>

              <div className="flex flex-col gap-1">
                <dt className="font-body text-[11px] font-medium tracking-[1.4px] text-primary uppercase">
                  Phone
                </dt>
                <dd>
                  <button
                    type="button"
                    onClick={() => handleCopy('phone', profile.contact.phone)}
                    className="inline-flex items-center gap-2 font-body text-sm text-on-surface tabular-nums hover:text-primary cursor-pointer transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span>{profile.contact.phone}</span>
                    {copiedField === 'phone' ? (
                      <span className="inline-flex items-center gap-1 text-xs text-primary">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </span>
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-on-surface-variant" aria-hidden="true" />
                    )}
                  </button>
                </dd>
              </div>

              <div className="flex flex-col gap-1">
                <dt className="font-body text-[11px] font-medium tracking-[1.4px] text-primary uppercase">
                  Location
                </dt>
                <dd className="font-body text-sm text-on-surface">{profile.contact.location}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenInquiry}
                className="group inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-8 py-4 rounded-sm font-body text-[13px] font-semibold tracking-[1.2px] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>{pageContent.contactHomeCta}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/contact');
                }}
                className="inline-flex items-center px-6 py-4 border border-outline bg-surface text-on-surface rounded-sm font-body text-[13px] font-semibold tracking-[1.2px] uppercase whitespace-nowrap shrink-0 hover:border-primary hover:text-primary transition-colors duration-150"
              >
                {pageContent.contactHomeSecondaryCta}
              </a>
            </div>
          </div>

          {/* Right: Laptop Mockup */}
          <div className="lg:col-span-5">
            <div className="border border-outline bg-surface rounded-sm overflow-hidden">
              <ResilientImage
                src={profile.laptopMockupImage}
                alt={profile.laptopMockupAlt}
                title="Studio Portfolio Showcase"
                className="w-full aspect-video object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
