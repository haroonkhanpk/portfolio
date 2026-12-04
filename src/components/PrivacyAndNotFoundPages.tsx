import { ArrowLeft } from 'lucide-react';
import {
  DEFAULT_PAGE_CONTENT,
  DesignerProfile,
  PageContentConfig,
} from '../data/portfolioData';
import { navigate } from '../lib/router';

export function PrivacyPolicyPage({
  profile,
  pageContent = DEFAULT_PAGE_CONTENT,
}: {
  profile: DesignerProfile;
  pageContent?: PageContentConfig;
}) {
  return (
    <section className="w-full bg-surface py-16 md:py-24">
      <div className="max-w-3xl mx-auto px-4 md:px-8 flex flex-col gap-8">
        <div className="border-b border-outline pb-6">
          <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
            {pageContent.privacyEyebrow}
          </span>
          <h1 className="font-display text-5xl text-on-surface uppercase mt-2">
            {pageContent.privacyHeading}
          </h1>
        </div>

        <div className="flex flex-col gap-6 font-body text-sm leading-relaxed text-on-surface-variant">
          <p>{pageContent.privacyParagraph1}</p>
          <p>{pageContent.privacyParagraph2}</p>
          <p>
            {pageContent.privacyParagraph3}{' '}
            <span className="text-on-surface font-medium">{profile.contact.email}</span>
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-outline bg-surface-container text-on-surface rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:border-primary hover:text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return Home</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export function NotFoundPage({
  pageContent = DEFAULT_PAGE_CONTENT,
}: {
  pageContent?: PageContentConfig;
}) {
  return (
    <section className="w-full bg-surface py-28 px-4 md:px-8">
      <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-6 border border-outline bg-surface-container p-10 rounded-sm">
        <span className="font-display text-7xl text-primary">404</span>
        <h1 className="font-display text-4xl text-on-surface uppercase">
          {pageContent.notFoundHeading}
        </h1>
        <p className="font-body text-sm text-on-surface-variant">
          {pageContent.notFoundMessage}
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="bg-primary text-on-primary px-6 py-3 rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:bg-secondary"
          >
            Return Home
          </button>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="border border-outline bg-surface text-on-surface px-6 py-3 rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:border-primary hover:text-primary"
          >
            Browse Projects
          </button>
        </div>
      </div>
    </section>
  );
}
