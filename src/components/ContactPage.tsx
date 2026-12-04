import { FormEvent, useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowRight, Check, CheckCircle2, Copy } from 'lucide-react';
import {
  DEFAULT_PAGE_CONTENT,
  DesignerProfile,
  ServiceItem,
  SiteSettings,
} from '../data/portfolioData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { navigate } from '../lib/router';

interface ContactPageProps {
  profile: DesignerProfile;
  services: ServiceItem[];
  settings: SiteSettings;
  search: string;
}

const BUDGET_OPTIONS = ['Under $1,000', '$1,000 – $3,000', '$3,000 – $7,500', '$7,500+', 'Flexible / TBD'];
const TIMELINE_OPTIONS = ['2–4 Weeks', '1–2 Months', 'Ongoing Retainer', 'Flexible'];

export function ContactPage({ profile, services, settings, search }: ContactPageProps) {
  const params = new URLSearchParams(search);
  const preselectedService = params.get('service') || '';
  const preselectedProject = params.get('project') || '';

  const serviceOptions = services
    .filter((s) => s.status === 'published')
    .map((s) => s.title);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [discipline, setDiscipline] = useState(
    preselectedService || serviceOptions[0] || 'Brand Identity & Graphic Design'
  );
  const [budget, setBudget] = useState(BUDGET_OPTIONS[1]);
  const [timeline, setTimeline] = useState(TIMELINE_OPTIONS[0]);
  const [message, setMessage] = useState(
    preselectedProject ? `Interested in a project similar to "${preselectedProject}".` : ''
  );
  const [consent, setConsent] = useState(true);
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  useEffect(() => {
    if (preselectedService) setDiscipline(preselectedService);
    if (preselectedProject) {
      setMessage(`Interested in discussing a project similar to "${preselectedProject}".`);
    }
  }, [preselectedService, preselectedProject]);

  const handleCopy = async (field: 'email' | 'phone', val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // spam trap
    if (!name.trim() || !email.trim() || !email.includes('@') || !message.trim()) {
      setErrorMsg('Please enter your name, a valid email address, and project details.');
      return;
    }
    if (!consent) {
      setErrorMsg('Please confirm consent to store your contact inquiry for response.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    const inquiryId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      await setDoc(doc(db, 'inquiries', inquiryId), {
        name: name.trim().slice(0, 120),
        email: email.trim().slice(0, 180),
        company: company.trim().slice(0, 120),
        budget,
        discipline: discipline.slice(0, 100),
        timeline,
        message: message.trim().slice(0, 2000),
        status: 'new',
        read: false,
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `inquiries/${inquiryId}`);
      } catch (wrapped) {
        setErrorMsg(
          wrapped instanceof Error
            ? wrapped.message
            : 'Failed to submit inquiry. Please verify Firestore connection.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="w-full bg-surface py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Info Column */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <span className="font-body text-xs font-medium tracking-[1px] text-primary uppercase">
              {settings.pageContent?.contactPageEyebrow || DEFAULT_PAGE_CONTENT.contactPageEyebrow}
            </span>
            <h1 className="font-display text-5xl md:text-[72px] md:leading-[74px] text-on-surface uppercase">
              {settings.pageContent?.contactPageHeading || DEFAULT_PAGE_CONTENT.contactPageHeading}
            </h1>
            <p className="font-body text-base leading-relaxed text-on-surface-variant">
              {settings.pageContent?.contactPageDescription ||
                DEFAULT_PAGE_CONTENT.contactPageDescription}
            </p>
          </div>

          <dl className="flex flex-col gap-5 border-t border-b border-outline py-6">
            <div>
              <dt className="text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                Email
              </dt>
              <dd className="mt-1">
                <button
                  type="button"
                  onClick={() => handleCopy('email', profile.contact.email)}
                  className="inline-flex items-center gap-2 text-sm text-on-surface hover:text-primary cursor-pointer"
                >
                  <span>{profile.contact.email}</span>
                  {copiedField === 'email' ? (
                    <Check className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-on-surface-variant" />
                  )}
                </button>
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                Phone
              </dt>
              <dd className="mt-1">
                <button
                  type="button"
                  onClick={() => handleCopy('phone', profile.contact.phone)}
                  className="inline-flex items-center gap-2 text-sm text-on-surface tabular-nums hover:text-primary cursor-pointer"
                >
                  <span>{profile.contact.phone}</span>
                  {copiedField === 'phone' ? (
                    <Check className="w-3.5 h-3.5 text-primary" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-on-surface-variant" />
                  )}
                </button>
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
                Location &amp; Status
              </dt>
              <dd className="mt-1 text-sm text-on-surface">
                {profile.contact.location} ·{' '}
                <span className="text-primary">{settings.availabilityLabel}</span>
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-4 text-xs uppercase tracking-[1px]">
            {Object.entries(settings.socialLinks)
              .filter(([, url]) => Boolean(url))
              .map(([network, url]) => (
                <a
                  key={network}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 border border-outline bg-surface-container text-on-surface-variant rounded-sm hover:border-primary hover:text-primary"
                >
                  {network}
                </a>
              ))}
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="p-8 md:p-10 bg-surface-container border border-primary rounded-sm flex flex-col items-start gap-4">
              <CheckCircle2 className="w-8 h-8 text-primary" />
              <h2 className="font-display text-3xl text-on-surface uppercase">
                Inquiry Submitted Successfully
              </h2>
              <p className="text-sm leading-relaxed text-on-surface-variant">
                Thank you, {name}. Your {discipline} inquiry has been stored in Firestore. We will
                respond directly to <span className="text-on-surface font-medium">{email}</span>.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setCompany('');
                    setMessage('');
                  }}
                  className="px-5 py-2.5 border border-outline bg-surface text-on-surface rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:border-primary"
                >
                  Send Another Message
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="px-5 py-2.5 bg-primary text-on-primary rounded-sm text-xs font-semibold uppercase tracking-[1px] cursor-pointer hover:bg-secondary"
                >
                  Browse Projects
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-6 md:p-8 bg-surface-container border border-outline rounded-sm flex flex-col gap-5"
            >
              {/* Hidden spam honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 border border-error bg-surface text-error text-xs rounded-sm"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium tracking-[1px] text-on-surface-variant uppercase">
                    Your Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Ellis"
                    className="px-3.5 py-2.5 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium tracking-[1px] text-on-surface-variant uppercase">
                    Email Address *
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jordan@company.com"
                    className="px-3.5 py-2.5 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium tracking-[1px] text-on-surface-variant uppercase">
                    Company or Brand (Optional)
                  </span>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Banks Beer / Studio"
                    className="px-3.5 py-2.5 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium tracking-[1px] text-on-surface-variant uppercase">
                    Service Needed
                  </span>
                  <select
                    value={discipline}
                    onChange={(e) => setDiscipline(e.target.value)}
                    className="px-3.5 py-2.5 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
                  >
                    {[...new Set([...serviceOptions, discipline])].map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium tracking-[1px] text-on-surface-variant uppercase">
                    Estimated Budget (Optional)
                  </span>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="px-3.5 py-2.5 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
                  >
                    {BUDGET_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-medium tracking-[1px] text-on-surface-variant uppercase">
                    Target Timeline
                  </span>
                  <select
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="px-3.5 py-2.5 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary"
                  >
                    {TIMELINE_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium tracking-[1px] text-on-surface-variant uppercase">
                  Project Details &amp; Message *
                </span>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your campaign, deliverables, visual direction, or launch deadline..."
                  className="px-3.5 py-2.5 bg-surface border border-outline rounded-sm text-sm text-on-surface focus:outline-none focus:border-primary resize-none"
                />
              </label>

              <label className="flex items-start gap-2.5 text-xs text-on-surface-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 accent-[#FF941A]"
                />
                <span>
                  I agree that my submitted contact information is stored securely to respond to my
                  project inquiry in accordance with the{' '}
                  <a
                    href="/privacy"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/privacy');
                    }}
                    className="text-primary underline"
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto self-end inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-8 py-3.5 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase cursor-pointer hover:bg-secondary disabled:opacity-60"
              >
                <span>{submitting ? 'Submitting Inquiry...' : 'Send Project Inquiry'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
