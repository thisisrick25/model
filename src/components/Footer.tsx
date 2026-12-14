import { ArrowUp } from 'lucide-react';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#050505] py-10 print:hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-serif text-base text-zinc-950 dark:text-zinc-50 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
          >
            Monograph
          </button>
          <span aria-hidden="true">·</span>
          <span>Multi-Tenant Model Portfolio Network</span>
          <span aria-hidden="true">·</span>
          <span>© 2026 Monograph</span>
        </div>

        <a
          href="#top"
          className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded-sm"
        >
          <span>Back to Top</span>
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
