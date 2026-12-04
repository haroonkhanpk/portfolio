import { useState } from 'react';
import { Menu, X, Zap } from 'lucide-react';
import {
  DEFAULT_PAGE_CONTENT,
  DEFAULT_SITE_SETTINGS,
  DESIGNER_PROFILE,
  DesignerProfile,
  SiteSettings,
} from '../data/portfolioData';
import { useLogoAdminHold } from '../hooks/useLogoAdminHold';
import { navigate } from '../lib/router';

interface HeaderProps {
  profile?: DesignerProfile;
  settings?: SiteSettings;
  currentPath: string;
  isSignedIn?: boolean;
  onOpenInquiry: () => void;
}

export function Header({
  profile = DESIGNER_PROFILE,
  settings = DEFAULT_SITE_SETTINGS,
  currentPath,
  isSignedIn = false,
  onOpenInquiry,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const labels = settings.pageContent?.navLabels ?? DEFAULT_PAGE_CONTENT.navLabels;

  const { holdProgress, handlePointerDown, shouldSuppressClick } = useLogoAdminHold({
    onTrigger: () => {
      setMobileMenuOpen(false);
      navigate(isSignedIn ? '/admin' : '/admin/login');
    },
  });

  const navItems = [
    { path: '/', label: labels.home || 'Home', visible: true },
    { path: '/about', label: labels.about || 'About', visible: settings.navVisibility.about },
    {
      path: '/projects',
      label: labels.projects || 'Projects',
      visible: settings.navVisibility.projects,
    },
    {
      path: '/services',
      label: labels.services || 'Services',
      visible: settings.navVisibility.services,
    },
    { path: '/contact', label: labels.contact || 'Contact', visible: settings.navVisibility.contact },
  ].filter((item) => item.visible);

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const handleLinkClick = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <header className="w-full border-b border-outline bg-surface sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Logo & Wordmark (Hold 15s for Admin Login) */}
        <a
          href="/"
          onPointerDown={handlePointerDown}
          onContextMenu={(e) => e.preventDefault()}
          onClick={(e) => {
            e.preventDefault();
            if (shouldSuppressClick(e)) return;
            handleLinkClick('/');
          }}
          className="relative inline-flex items-center gap-3 font-display text-xl tracking-wider uppercase text-on-surface whitespace-nowrap shrink-0 select-none touch-none hover:text-primary transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <img
            src={settings.logoUrl || '/assets/aistudio/Logo_Design_276212aa.jpg'}
            alt={settings.wordmark || profile.displayName}
            draggable={false}
            className="w-9 h-9 rounded-sm border border-outline object-cover shrink-0 pointer-events-none"
          />
          <span>{settings.wordmark || profile.displayName}</span>
          {holdProgress > 0 && (
            <span
              aria-hidden="true"
              className="absolute left-0 -bottom-1.5 h-[2px] bg-primary transition-all duration-100"
              style={{ width: `${holdProgress}%` }}
            />
          )}
        </a>

        {/* Zone 2: Multi-Page Navigation Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {navItems.map((link) => {
            const active = isActive(link.path);
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.path);
                }}
                aria-current={active ? 'page' : undefined}
                className={`font-body text-xs font-medium tracking-[1px] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${
                  active
                    ? 'text-primary underline underline-offset-4'
                    : 'text-on-surface-variant hover:text-primary hover:underline underline-offset-4'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Mobile Drawer Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenInquiry}
            className="inline-flex items-center gap-2 px-4 py-2 border border-outline bg-surface-container text-on-surface rounded-sm text-[11px] font-medium tracking-[1.2px] uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Zap className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>{settings.availabilityLabel || 'Available for Freelance'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 border border-outline bg-surface-container text-on-surface rounded-sm hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-outline bg-surface-container px-4 py-4 flex flex-col gap-3"
        >
          {navItems.map((link) => {
            const active = isActive(link.path);
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.path);
                }}
                aria-current={active ? 'page' : undefined}
                className={`py-2 font-body text-xs font-medium tracking-[1px] uppercase transition-colors duration-150 ${
                  active ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
