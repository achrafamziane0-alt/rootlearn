import { useState, useRef, useEffect } from 'react';
import { Award, CheckCircle2, ChevronDown, RotateCcw } from 'lucide-react';
import type { MasteryRecord } from '../types/diagnostic.ts';
import { computeMasteryStats } from '../utils/diagnostics.ts';

interface HeaderProps {
  masteryRecords: MasteryRecord[];
  totalPresets: number;
  onResetSession: () => void;
}

export function Header({
  masteryRecords,
  totalPresets,
  onResetSession,
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const stats = computeMasteryStats(masteryRecords.length, totalPresets);

  useEffect(() => {
    if (!open) return;
    function handleOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-3.5">
        <a
          href="#top"
          className="flex min-w-0 items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 rounded-lg"
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-700 text-white shadow-xs"
            aria-hidden="true"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="5" r="2.5" />
              <circle cx="6" cy="18" r="2.5" />
              <circle cx="18" cy="18" r="2.5" />
              <path d="M12 7.5V12" />
              <path d="M12 12L7.5 16" />
              <path d="M12 12L16.5 16" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="font-display block text-lg font-bold tracking-tight text-slate-900 leading-tight whitespace-nowrap">
              RootLearn
            </span>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              Diagnose the thinking, not just the answer
            </p>
          </div>
        </a>

        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-label={`Session Mastery Progress: ${stats.resolvedCount} resolved`}
            data-testid="mastery-pill"
            className="flex min-h-[40px] items-center gap-2.5 rounded-full border border-indigo-200 bg-indigo-50/70 px-3.5 py-1.5 text-xs font-medium text-indigo-900 transition-colors hover:border-indigo-300 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 sm:px-4"
          >
            <Award className="h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
            <span className="whitespace-nowrap font-semibold tabular-nums">
              {stats.resolvedCount}
              <span className="hidden sm:inline"> Resolved</span>
            </span>
            <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-indigo-200/80 md:block" aria-hidden="true">
              <span
                className="block h-full rounded-full bg-indigo-700 transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${stats.percentage / 100})` }}
              />
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-indigo-600 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {open && (
            <div
              role="dialog"
              aria-label="Session Mastery Progress"
              className="animate-fade-in-up absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg"
            >
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-sm font-semibold text-slate-900">
                    Session Mastery Progress
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    {stats.label}
                  </p>
                </div>
                {masteryRecords.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onResetSession();
                      setOpen(false);
                    }}
                    className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Reset
                  </button>
                )}
              </div>

              {masteryRecords.length === 0 ? (
                <p className="py-4 text-xs leading-relaxed text-slate-500">
                  Complete any Transfer Check question after a diagnosis to mark a misconception as resolved.
                </p>
              ) : (
                <ul className="mt-3 max-h-60 space-y-2 overflow-y-auto">
                  {masteryRecords.map((record) => (
                    <li
                      key={record.id}
                      className="flex items-start gap-2.5 rounded-xl bg-emerald-50/60 p-2.5"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 leading-snug">
                          {record.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {record.subject} · {record.classification}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
