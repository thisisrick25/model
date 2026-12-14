import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Send,
} from 'lucide-react';
import { submitBookingInquiry } from '../lib/api';
import type { BookingInquiry, TenantProfile } from '../types/portfolio';

interface BookingFormData {
  name: string;
  email: string;
  discipline: string;
  dates: string;
  location: string;
  notes: string;
}

const INITIAL_FORM: BookingFormData = {
  name: '',
  email: '',
  discipline: 'Editorial Shoot',
  dates: '',
  location: '',
  notes: '',
};

interface MeasurementsAndBookingProps {
  profile: TenantProfile;
  onNavigate: (path: string) => void;
}

export function MeasurementsAndBooking({
  profile,
  onNavigate,
}: MeasurementsAndBookingProps) {
  const [copiedHubId, setCopiedHubId] = useState<string | null>(null);
  const [form, setForm] = useState<BookingFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof BookingFormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedInquiry, setSubmittedInquiry] = useState<BookingInquiry | null>(null);

  const handleCopyEmail = async (hubId: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedHubId(hubId);
    window.setTimeout(() => {
      setCopiedHubId((current) => (current === hubId ? null : current));
    }, 2000);
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof BookingFormData, string>> = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Please enter your name or agency.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please provide a valid contact email.';
    }
    if (!form.notes.trim() || form.notes.trim().length < 10) {
      nextErrors.notes =
        'Please include a brief project or usage summary (at least 10 characters).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const inquiry = await submitBookingInquiry(profile.handle, {
        senderName: form.name,
        senderEmail: form.email,
        discipline: form.discipline,
        preferredDates: form.dates,
        location: form.location,
        notes: form.notes,
      });
      setSubmittedInquiry(inquiry);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to send booking inquiry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitError(null);
    setSubmittedInquiry(null);
  };

  return (
    <>
      {/* Section 02: Measurements & Vital Specifications */}
      <section
        id="measurements"
        className="py-16 lg:py-24 border-t border-zinc-200 dark:border-zinc-800"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                02. Digital Comp Card &amp; Specifications
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-zinc-950 dark:text-zinc-50">
                Vital Measurements
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md">
                Standardized sizing metrics for fittings, runway castings, and commercial wardrobe.
              </p>
              <button
                type="button"
                onClick={() => onNavigate(`/@${profile.handle}/comp-card`)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open Comp Card</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 border-b border-zinc-200 dark:border-zinc-800">
            {profile.measurements.map((spec, index) => (
              <div
                key={`${spec.label}-${index}`}
                className={`py-7 px-4 sm:px-6 border-zinc-200 dark:border-zinc-800 ${
                  index % 2 === 0 ? 'border-r md:border-r' : 'md:border-r'
                } ${index % 4 === 3 ? 'md:border-r-0' : ''} ${
                  index < profile.measurements.length - 2 ? 'border-b' : ''
                } ${index < profile.measurements.length - 4 ? 'md:border-b' : 'md:border-b-0'}`}
              >
                <div className="text-xs text-zinc-500 dark:text-zinc-400">{spec.label}</div>
                <div className="mt-2 font-mono text-xl sm:text-2xl font-normal text-zinc-950 dark:text-zinc-50 tabular-nums">
                  {spec.primary}
                </div>
                {spec.secondary && (
                  <div className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                    {spec.secondary}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 03: Agency Representation & Direct Booking */}
      <section
        id="booking"
        className="py-16 lg:py-24 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#0A0A0C]"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="pb-10 border-b border-zinc-200 dark:border-zinc-800">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              03. Representation &amp; Direct Inbox
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-zinc-950 dark:text-zinc-50">
              Bookings &amp; Agency Desks
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Column: Agency Representation Cards */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h3 className="font-serif text-2xl font-normal text-zinc-950 dark:text-zinc-50">
                  Representation Desks
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  Contact {profile.displayName}'s regional booking desk directly or send a brief
                  into their studio inbox on the right.
                </p>
              </div>

              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
                {profile.agencies.map((hub) => {
                  const isCopied = copiedHubId === hub.id;
                  return (
                    <div key={hub.id} className="py-6 flex flex-col gap-3">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-serif text-2xl text-zinc-950 dark:text-zinc-50">
                          {hub.city}
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {hub.territory}
                        </span>
                      </div>

                      <div className="text-sm text-zinc-700 dark:text-zinc-300">
                        {hub.agencyName} ·{' '}
                        <span className="text-zinc-500 dark:text-zinc-400">{hub.agent}</span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
                          {hub.phone}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleCopyEmail(hub.id, hub.email)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-900 dark:text-zinc-100 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                        >
                          {isCopied ? (
                            <>
                              <Check
                                className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                                aria-hidden="true"
                              />
                              <span>Copied {hub.email}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{hub.email}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Direct Booking Form */}
            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 lg:p-10 rounded-2xl bg-white dark:bg-[#101012] border border-zinc-200 dark:border-zinc-800">
                {submittedInquiry ? (
                  <div className="py-6 space-y-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                          DELIVERED TO @{profile.handle.toUpperCase()} · REF{' '}
                          {submittedInquiry.refCode}
                        </p>
                        <h3 className="mt-1 font-serif text-3xl font-normal text-zinc-950 dark:text-zinc-50">
                          Booking inquiry delivered
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          Thank you, {submittedInquiry.senderName}. Your brief for{' '}
                          <span className="font-medium text-zinc-950 dark:text-zinc-100">
                            {submittedInquiry.discipline}
                          </span>{' '}
                          is now in {profile.displayName}'s private studio inbox. Confirmation
                          details were recorded for{' '}
                          <span className="font-mono text-xs">{submittedInquiry.senderEmail}</span>.
                        </p>
                      </div>
                    </div>

                    <dl className="pt-6 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                          Preferred Dates
                        </dt>
                        <dd className="mt-1 font-mono text-zinc-950 dark:text-zinc-100 tabular-nums">
                          {submittedInquiry.preferredDates || 'Flexible / To be confirmed'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-zinc-500 dark:text-zinc-400">
                          Shoot Location
                        </dt>
                        <dd className="mt-1 text-zinc-950 dark:text-zinc-100">
                          {submittedInquiry.location || 'To be confirmed'}
                        </dd>
                      </div>
                    </dl>

                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={handleResetForm}
                        className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-medium text-white bg-zinc-950 dark:bg-zinc-50 dark:text-zinc-950 rounded-md hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                      >
                        Send Another Inquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    <div>
                      <h3 className="font-serif text-2xl sm:text-3xl font-normal text-zinc-950 dark:text-zinc-50">
                        Direct Booking Inquiry
                      </h3>
                      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                        Messages route straight into @{profile.handle}'s private Studio Inbox.
                      </p>
                    </div>

                    {submitError && (
                      <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="booking-name"
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Name or Production House *
                        </label>
                        <input
                          id="booking-name"
                          type="text"
                          value={form.name}
                          onChange={(e) => {
                            setForm({ ...form, name: e.target.value });
                            if (errors.name) setErrors({ ...errors, name: undefined });
                          }}
                          placeholder="Claire Beaumont / Maison Valen"
                          aria-invalid={Boolean(errors.name)}
                          className="mt-2 w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-200 focus:ring-1 focus:ring-rose-600"
                        />
                        {errors.name && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="booking-email"
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Contact Email *
                        </label>
                        <input
                          id="booking-email"
                          type="email"
                          value={form.email}
                          onChange={(e) => {
                            setForm({ ...form, email: e.target.value });
                            if (errors.email) setErrors({ ...errors, email: undefined });
                          }}
                          placeholder="casting@maison.com"
                          aria-invalid={Boolean(errors.email)}
                          className="mt-2 w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-200 focus:ring-1 focus:ring-rose-600"
                        />
                        {errors.email && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div>
                        <label
                          htmlFor="booking-discipline"
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Booking Type
                        </label>
                        <select
                          id="booking-discipline"
                          value={form.discipline}
                          onChange={(e) => setForm({ ...form, discipline: e.target.value })}
                          className="mt-2 w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-200 focus:ring-1 focus:ring-rose-600"
                        >
                          <option value="Editorial Shoot">Editorial Shoot</option>
                          <option value="Runway / Presentation">Runway / Presentation</option>
                          <option value="Beauty & Skincare">Beauty &amp; Skincare</option>
                          <option value="Movement Direction">Movement Direction</option>
                          <option value="Commercial Campaign">Commercial Campaign</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="booking-dates"
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Target Dates
                        </label>
                        <input
                          id="booking-dates"
                          type="text"
                          value={form.dates}
                          onChange={(e) => setForm({ ...form, dates: e.target.value })}
                          placeholder="e.g. Oct 12–14"
                          className="mt-2 w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-200 focus:ring-1 focus:ring-rose-600"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="booking-location"
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          City / Studio
                        </label>
                        <input
                          id="booking-location"
                          type="text"
                          value={form.location}
                          onChange={(e) => setForm({ ...form, location: e.target.value })}
                          placeholder="Paris / Studio"
                          className="mt-2 w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-200 focus:ring-1 focus:ring-rose-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-notes"
                        className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                      >
                        Project Brief &amp; Usage Notes *
                      </label>
                      <textarea
                        id="booking-notes"
                        rows={4}
                        value={form.notes}
                        onChange={(e) => {
                          setForm({ ...form, notes: e.target.value });
                          if (errors.notes) setErrors({ ...errors, notes: undefined });
                        }}
                        placeholder="Describe creative direction, call time expectations, and usage territories..."
                        aria-invalid={Boolean(errors.notes)}
                        className="mt-2 w-full px-3.5 py-2.5 text-sm bg-zinc-50 dark:bg-[#050505] text-zinc-950 dark:text-zinc-50 border border-zinc-300 dark:border-zinc-700 rounded-md placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-200 focus:ring-1 focus:ring-rose-600 resize-y"
                      />
                      {errors.notes && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.notes}</span>
                        </p>
                      )}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Direct inquiries save directly to the talent's private booking inbox.
                      </p>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                      >
                        <Send className="w-4 h-4" aria-hidden="true" />
                        <span>{submitting ? 'Sending...' : 'Submit Inquiry'}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
