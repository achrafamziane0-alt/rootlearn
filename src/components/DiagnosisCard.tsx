import {
  AlertTriangle,
  Compass,
  GitBranch,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import type {
  DiagnosticResult,
  MisconceptionClassification,
} from '../types/diagnostic.ts';

interface DiagnosisCardProps {
  result: DiagnosticResult;
  isResolved: boolean;
}

const CLASSIFICATION_STYLES: Record<
  MisconceptionClassification,
  { badge: string; icon: typeof Compass }
> = {
  'Conceptual Gap': {
    badge: 'bg-rose-50 text-rose-800 border-rose-200',
    icon: Compass,
  },
  'Missing Prerequisite': {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: Layers,
  },
  Overgeneralization: {
    badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    icon: GitBranch,
  },
  'Procedural Slip': {
    badge: 'bg-slate-100 text-slate-800 border-slate-300',
    icon: AlertTriangle,
  },
};

export function DiagnosisCard({ result, isResolved }: DiagnosisCardProps) {
  const style = CLASSIFICATION_STYLES[result.classification];
  const BadgeIcon = style.icon;

  return (
    <article
      aria-labelledby="panel-1-title"
      className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            01. Misconception Diagnosis
          </p>
          <h2
            id="panel-1-title"
            className="font-display mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            {result.misconceptionTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap ${style.badge}`}
          >
            <BadgeIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {result.classification}
          </span>
          {isResolved && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 whitespace-nowrap">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Resolved
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 lg:grid-cols-12">
        {/* What Your Brain Did */}
        <div className="lg:col-span-6">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            What Your Brain Did
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            {result.whatYourBrainDid}
          </p>
        </div>

        {/* Why It Breaks */}
        <div className="lg:col-span-6 lg:border-l lg:border-slate-100 lg:pl-6">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Why It Breaks
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {result.whyItBreaks.summary}
          </p>
          <div className="mt-3.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-xs leading-relaxed text-slate-800 sm:text-[13px] tabular-nums">
            <p className="font-semibold text-slate-900">
              {result.whyItBreaks.exampleExpression}
            </p>
            <div className="mt-1.5 space-y-1 border-t border-slate-200/80 pt-1.5 text-rose-700 font-medium">
              {result.whyItBreaks.resultComparison
                .split('|')
                .map((part) => part.trim())
                .filter(Boolean)
                .map((part, idx) => (
                  <p key={idx} className={idx === 0 ? 'text-emerald-800' : 'text-rose-700'}>
                    {part}
                  </p>
                ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
