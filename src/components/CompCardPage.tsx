import { useState } from 'react';
import { ArrowLeft, Check, Copy, Printer } from 'lucide-react';
import type { TenantProfile } from '../types/portfolio';

interface CompCardPageProps {
  profile: TenantProfile;
  onNavigate: (path: string) => void;
}

export function CompCardPage({ profile, onNavigate }: CompCardPageProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);

  const photoWorks = profile.works.filter((w) => w.imageSrc).slice(0, 4);

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/@${profile.handle}/comp-card`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <section className="py-10 lg:py-14">
      <div className="max-w-5xl mx-auto px-6 lg:px-10">
        {/* Action Bar (hidden when printing) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-zinc-200 dark:border-zinc-800 print:hidden">
          <button
            type="button"
            onClick={() => onNavigate(`/@${profile.handle}`)}
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to @{profile.handle}</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-zinc-900 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Comp Card URL Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Share Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-zinc-950 dark:bg-zinc-50 dark:text-zinc-950 rounded-md hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        {/* Printable Digital Comp Card Sheet */}
        <div className="mt-8 p-6 sm:p-10 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012] print:border-0 print:p-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Lead Frame */}
            <div className="lg:col-span-5">
              <div className="aspect-[3/4] overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                <img
                  src={profile.heroImageUrl}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="mt-6">
                <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  DIGITAL COMP CARD · @{profile.handle.toUpperCase()}
                </p>
                <h1 className="mt-1 font-serif text-4xl font-normal text-zinc-950 dark:text-zinc-50">
                  {profile.displayName}
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {profile.cities.join(' · ')}
                </p>
              </div>
            </div>

            {/* 4 Secondary Frames + Measurements + Representation */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div className="grid grid-cols-2 gap-4">
                {photoWorks.map((item) => (
                  <div
                    key={item.id}
                    className="aspect-[4/3] overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
                  >
                    <img
                      src={item.imageSrc}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-6 pt-6 border-t border-zinc-200 dark:border-zinc-800">
                {profile.measurements.map((spec) => (
                  <div key={spec.label}>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">{spec.label}</div>
                    <div className="mt-0.5 font-mono text-sm text-zinc-950 dark:text-zinc-50 tabular-nums">
                      {spec.primary}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile.agencies.map((hub) => (
                  <div key={hub.id} className="text-xs">
                    <p className="font-medium text-zinc-950 dark:text-zinc-100">
                      {hub.city} · {hub.agencyName}
                    </p>
                    <p className="mt-0.5 font-mono text-zinc-600 dark:text-zinc-400">
                      {hub.email} · {hub.phone}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
