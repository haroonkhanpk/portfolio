import { FormEvent, useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, X } from 'lucide-react';
import { DESIGNER_PROFILE } from '../data/portfolioData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface InquiryModalProps {
  isOpen: boolean;
  initialSubject?: string;
  onClose: () => void;
}

const DISCIPLINES = ['Brand Identity', 'Motion Graphics', 'Social Media Campaign', 'Editorial Design'];
const TIMELINES = ['2–4 Weeks', '1–2 Months', 'Flexible'];

export function InquiryModal({ isOpen, initialSubject = '', onClose }: InquiryModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [discipline, setDiscipline] = useState(DISCIPLINES[0]);
  const [timeline, setTimeline] = useState(TIMELINES[0]);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialSubject) {
      setMessage(`Interested in discussing a project similar to "${initialSubject}".`);
    }
  }, [initialSubject]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !email.includes('@') || !message.trim()) {
      setErrorMsg('Please enter your name, a valid email address, and brief project details.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);

    const inquiryId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const inquiryPath = `inquiries/${inquiryId}`;

    try {
      await setDoc(doc(db, 'inquiries', inquiryId), {
        name: name.trim().slice(0, 120),
        email: email.trim().slice(0, 180),
        discipline,
        timeline,
        message: message.trim().slice(0, 2000),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, inquiryPath);
      } catch (wrapped) {
        setErrorMsg(
          wrapped instanceof Error
            ? wrapped.message
            : 'Unable to submit inquiry right now. Please verify Firestore permissions.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setMessage('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
      onClick={handleResetAndClose}
    >
      <div
        className="w-full max-w-xl bg-surface border border-outline rounded-sm overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline bg-surface-container">
          <div className="flex flex-col">
            <span className="font-body text-[11px] font-medium tracking-[1.2px] text-primary uppercase">
              New Commission
            </span>
            <h2
              id="inquiry-modal-title"
              className="font-display text-2xl text-on-surface uppercase tracking-wide"
            >
              Start a Project
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close inquiry dialog"
            className="inline-flex items-center justify-center w-9 h-9 border border-outline bg-surface text-on-surface rounded-sm cursor-pointer hover:border-primary hover:text-primary transition-colors duration-150"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 flex flex-col items-start gap-4">
            <div className="w-10 h-10 rounded-sm bg-surface-container border border-primary flex items-center justify-center text-primary">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-title text-xl font-semibold text-on-surface uppercase">
              Inquiry Received
            </h3>
            <p className="font-body text-sm leading-relaxed text-on-surface-variant">
              Thank you, {name}. Your {discipline.toLowerCase()} brief has been logged for{' '}
              {DESIGNER_PROFILE.name}. You will receive a direct response at{' '}
              <span className="text-on-surface font-medium">{email}</span> within one business day.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-2 bg-primary text-on-primary px-6 py-3 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase cursor-pointer hover:bg-secondary transition-colors duration-150"
            >
              Return to Portfolio
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="p-6 flex flex-col gap-4">
            {errorMsg && (
              <div
                role="alert"
                className="p-3 border border-error bg-surface-container text-error text-xs font-medium rounded-sm"
              >
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-[11px] font-medium tracking-[1.2px] text-on-surface-variant uppercase">
                  Your Name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Ellis"
                  className="px-3 py-2.5 bg-surface-container border border-outline rounded-sm text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-[11px] font-medium tracking-[1.2px] text-on-surface-variant uppercase">
                  Email Address
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@company.com"
                  className="px-3 py-2.5 bg-surface-container border border-outline rounded-sm text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary"
                />
              </label>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-body text-[11px] font-medium tracking-[1.2px] text-on-surface-variant uppercase">
                Discipline
              </span>
              <div className="flex flex-wrap gap-2">
                {DISCIPLINES.map((item) => {
                  const active = discipline === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setDiscipline(item)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-sm border cursor-pointer transition-colors duration-150 ${
                        active
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container text-on-surface-variant border-outline hover:border-primary'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-body text-[11px] font-medium tracking-[1.2px] text-on-surface-variant uppercase">
                Target Timeline
              </span>
              <div className="flex flex-wrap gap-2">
                {TIMELINES.map((item) => {
                  const active = timeline === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTimeline(item)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-sm border cursor-pointer transition-colors duration-150 ${
                        active
                          ? 'bg-surface-container-high text-primary border-primary'
                          : 'bg-surface-container text-on-surface-variant border-outline hover:border-primary'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-[11px] font-medium tracking-[1.2px] text-on-surface-variant uppercase">
                Project Brief
              </span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your goals, deliverables, and launch window..."
                className="px-3 py-2.5 bg-surface-container border border-outline rounded-sm text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary resize-none"
              />
            </label>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-4 py-2.5 border border-outline text-on-surface-variant rounded-sm text-xs uppercase tracking-[1px] cursor-pointer hover:border-primary hover:text-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="bg-primary text-on-primary px-6 py-2.5 rounded-sm font-body text-xs font-semibold tracking-[1.2px] uppercase cursor-pointer hover:bg-secondary transition-colors duration-150 disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Inquiry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
