import { Search } from 'lucide-react';
import type { AuthUser } from '../types/portfolio';

interface NavbarProps {
  currentUser: AuthUser | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSubmitSearch: () => void;
  onNavigate: (path: string) => void;
}

export function Navbar({
  currentUser,
  searchQuery,
  onSearchChange,
  onSubmitSearch,
  onNavigate,
}: NavbarProps) {
  const primaryLabel = currentUser ? `@${currentUser.handle}` : 'Claim Handle';

  return (
    <header className="relative lg:sticky lg:top-0 z-40 w-full bg-white/90 dark:bg-[#050505]/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 transition-colors duration-200 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="font-serif text-2xl font-medium tracking-tight text-zinc-950 dark:text-zinc-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 rounded-sm"
        >
          Monograph
        </button>

        {/* Zone 2: Clean Global Search (Meta / X style) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearch();
          }}
          className="hidden sm:block flex-1 max-w-md"
        >
          <div className="relative">
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search @handles, cities, or shoots..."
              aria-label="Search Monograph"
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 border border-transparent focus:border-zinc-300 dark:focus:border-zinc-700 rounded-full placeholder:text-zinc-500 focus:outline-none focus:bg-white dark:focus:bg-[#101012] transition-colors"
            />
          </div>
        </form>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/studio')}
            className="inline-flex items-center justify-center px-4 sm:px-5 py-2 text-xs font-medium tracking-wide text-white bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </header>
  );
}
