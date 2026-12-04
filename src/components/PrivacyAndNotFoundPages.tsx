import { ArrowLeft } from 'lucide-react';
import { DesignerProfile } from '../data/portfolioData';
import { navigate } from '../lib/router';

export function PrivacyPolicyPage({ profile }: { profile: DesignerProfile }) {
  return (
    <section className="w-full bg-surface py-16 md:py-24">
      <div className="max-w-3xl mx-auto px-4 md:px-8 flex flex-col gap-8">
        <div className="border-b border-outline pb-6">
          <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
            Legal &amp; Data Handling
          </span>
          <h1 className="font-display text-5xl text-on-surface uppercase mt-2">
            Privacy Policy
          </h1>
        </div>

        <div className="flex flex-col gap-6 font-body text-sm leading-relaxed text-on-surface-variant">
          <p>
            This portfolio website collects only the information you voluntarily submit through the
            Contact or Start a Project inquiry forms (your name, email address, optional company or
            budget details, and project brief).
          </p>
          <p>
            Inquiry submissions are stored securely in Google Cloud Firestore solely for the purpose
            of reviewing your project brief and replying to your request. Your data is never sold or
            shared with third-party advertisers.
          </p>
          <p>
            Aggregate traffic analytics may be measured using Firebase Analytics to understand
            general portfolio readership. You may request deletion of any submitted inquiry by
            emailing{' '}
            <span className="text-on-surface font-medium">{profile.contact.email}</span>.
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

export function NotFoundPage() {
  return (
    <section className="w-full bg-surface py-28 px-4 md:px-8">
      <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-6 border border-outline bg-surface-container p-10 rounded-sm">
        <span className="font-display text-7xl text-primary">404</span>
        <h1 className="font-display text-4xl text-on-surface uppercase">Page Not Found</h1>
        <p className="font-body text-sm text-on-surface-variant">
          The page you requested does not exist or has moved. Return to the main portfolio or
          explore selected projects.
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
