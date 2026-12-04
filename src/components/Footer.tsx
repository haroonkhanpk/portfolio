import {
  DEFAULT_PAGE_CONTENT,
  DEFAULT_SITE_SETTINGS,
  DesignerProfile,
  DESIGNER_PROFILE,
  SiteSettings,
} from '../data/portfolioData';
import { navigate } from '../lib/router';

interface FooterProps {
  profile?: DesignerProfile;
  settings?: SiteSettings;
  isSignedIn: boolean;
}

export function Footer({
  profile = DESIGNER_PROFILE,
  settings = DEFAULT_SITE_SETTINGS,
  isSignedIn,
}: FooterProps) {
  const labels = settings.pageContent?.navLabels ?? DEFAULT_PAGE_CONTENT.navLabels;
  const publicLinks = [
    { path: '/', label: labels.home || 'Home' },
    { path: '/about', label: labels.about || 'About' },
    { path: '/projects', label: labels.projects || 'Projects' },
    { path: '/services', label: labels.services || 'Services' },
    { path: '/contact', label: labels.contact || 'Contact' },
    { path: '/privacy', label: settings.pageContent?.privacyHeading || 'Privacy Policy' },
  ];

  return (
    <footer className="w-full border-t border-outline bg-surface">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-outline">
          <div className="flex flex-col gap-1.5 max-w-md">
            <span className="font-display text-2xl tracking-wider uppercase text-on-surface">
              {settings.wordmark || profile.displayName}
            </span>
            <p className="font-body text-xs text-on-surface-variant">
              {profile.fullTitle} · {settings.footerCopy}
            </p>
          </div>

          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-6">
            {publicLinks.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className="font-body text-[11px] font-medium tracking-[1.2px] text-on-surface-variant uppercase hover:text-primary transition-colors duration-150"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium tracking-[1.2px] uppercase text-on-surface-variant">
            <span>© 2026 {settings.wordmark || profile.displayName} — All Rights Reserved</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary">{settings.availabilityLabel}</span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                navigate(isSignedIn ? '/admin' : '/admin/login');
              }}
              className="font-body text-[11px] font-medium tracking-[1.4px] text-on-surface-variant uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {isSignedIn ? 'Open Admin Panel' : 'Admin Login'}
            </a>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="font-body text-[11px] font-medium tracking-[1.4px] text-primary uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              Back to Top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
