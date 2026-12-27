import { useState, useEffect } from 'react';
import {
  ChevronRight,
  HelpCircle,
  Layers,
  Lock,
  CheckCheck,
  RotateCcw,
} from 'lucide-react';
import type { SocraticLadder as SocraticLadderData } from '../types/diagnostic.ts';
import { getNextUnlockedLevel } from '../utils/diagnostics.ts';

interface SocraticLadderProps {
  ladder: SocraticLadderData;
  diagnosticId: string;
}

export function SocraticLadder({ ladder, diagnosticId }: SocraticLadderProps) {
  const [unlockedLevel, setUnlockedLevel] = useState<0 | 1 | 2 | 3>(0);

  useEffect(() => {
    setUnlockedLevel(0);
  }, [diagnosticId]);

  const steps: Array<{
    level: 1 | 2 | 3;
    title: string;
    hintText: string;
    prompt: string;
    detail: string;
    icon: typeof HelpCircle;
  }> = [
    {
      level: 1,
      title: `Level 1: ${ladder.level1.label}`,
      hintText: 'Nudge your thinking without revealing the answer',
      prompt: ladder.level1.prompt,
      detail: ladder.level1.detail,
      icon: HelpCircle,
    },
    {
      level: 2,
      title: `Level 2: ${ladder.level2.label}`,
      hintText: 'See a concrete model that repairs the mental rule',
      prompt: ladder.level2.prompt,
      detail: ladder.level2.detail,
      icon: Layers,
    },
    {
      level: 3,
      title: `Level 3: ${ladder.level3.label}`,
      hintText: 'Walk through the complete reasoning cleanly',
      prompt: ladder.level3.prompt,
      detail: ladder.level3.detail,
      icon: CheckCheck,
    },
  ];

  function handleUnlock(level: 1 | 2 | 3) {
    setUnlockedLevel((prev) => getNextUnlockedLevel(prev, level));
  }

  return (
    <article
      aria-labelledby="panel-3-title"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            03. Socratic Repair Ladder
          </p>
          <h2
            id="panel-3-title"
            className="font-display mt-1 text-xl font-bold tracking-tight text-slate-900"
          >
            Rebuild the Concept Step by Step
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            No spoilers — unlock each hint only when you are ready for the next nudge.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
            {unlockedLevel} / 3 unlocked
          </span>
          {unlockedLevel > 0 && (
            <button
              type="button"
              onClick={() => setUnlockedLevel(0)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 whitespace-nowrap"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Hide hints
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {steps.map((step) => {
          const isUnlocked = unlockedLevel >= step.level;
          const isNextAvailable = unlockedLevel + 1 === step.level;
          const isLocked = step.level > unlockedLevel + 1;
          const Icon = step.icon;

          return (
            <div
              key={step.level}
              className={`overflow-hidden rounded-xl border transition-colors ${
                isUnlocked
                  ? step.level === 3
                    ? 'border-indigo-200 bg-indigo-50/45'
                    : 'border-slate-200 bg-slate-50/70'
                  : isNextAvailable
                    ? 'border-indigo-300 bg-white hover:border-indigo-400'
                    : 'border-slate-200 bg-slate-50/40'
              }`}
            >
              <button
                type="button"
                onClick={() => handleUnlock(step.level)}
                disabled={isLocked || isUnlocked}
                aria-expanded={isUnlocked}
                data-testid={`socratic-level-${step.level}`}
                className={`flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${
                  isNextAvailable
                    ? 'cursor-pointer hover:bg-indigo-50/40'
                    : isUnlocked
                      ? 'cursor-default'
                      : 'cursor-not-allowed opacity-65'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isUnlocked
                        ? step.level === 3
                          ? 'bg-indigo-700 text-white'
                          : 'bg-indigo-100 text-indigo-800'
                        : isNextAvailable
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'bg-slate-100 text-slate-400'
                    }`}
                    aria-hidden="true"
                  >
                    {isLocked ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="font-display block text-sm font-semibold text-slate-900">
                      {step.title}
                    </span>
                    {!isUnlocked && (
                      <span className="block truncate text-xs text-slate-500">
                        {isLocked
                          ? `Unlock Level ${step.level - 1} first`
                          : step.hintText}
                      </span>
                    )}
                  </div>
                </div>

                {isNextAvailable && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap">
                    Reveal
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
                {isUnlocked && (
                  <span className="shrink-0 text-xs font-semibold text-indigo-700 whitespace-nowrap">
                    Revealed
                  </span>
                )}
              </button>

              {isUnlocked && (
                <div
                  className="animate-fade-in-up border-t border-slate-200/70 px-4 py-4 sm:px-5"
                  data-testid={`socratic-content-${step.level}`}
                >
                  <p className="text-sm font-semibold leading-relaxed text-slate-900">
                    {step.prompt}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 font-normal">
                    {step.detail}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );
}
