import { useState, useEffect } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { TransferQuestion } from '../types/diagnostic.ts';

interface TransferCheckProps {
  transfer: TransferQuestion;
  diagnosticId: string;
  isResolved: boolean;
  onMarkResolved: () => void;
  onTryAnother: () => void;
}

export function TransferCheck({
  transfer,
  diagnosticId,
  isResolved,
  onMarkResolved,
  onTryAnother,
}: TransferCheckProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState<string[]>([]);

  useEffect(() => {
    setSelectedId(null);
    setWrongAttempts([]);
  }, [diagnosticId]);

  const selectedOption = transfer.options.find((opt) => opt.id === selectedId);
  const isCorrectSelected = selectedId === transfer.correctOptionId;

  function handleSelect(optionId: string) {
    setSelectedId(optionId);
    if (optionId === transfer.correctOptionId) {
      onMarkResolved();
    } else {
      setWrongAttempts((prev) => (prev.includes(optionId) ? prev : [...prev, optionId]));
    }
  }

  return (
    <article
      aria-labelledby="panel-4-title"
      className={`rounded-2xl border bg-white p-6 shadow-xs transition-colors sm:p-7 ${
        isResolved || isCorrectSelected
          ? 'border-emerald-300'
          : 'border-slate-200'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            04. Prove Mastery · {transfer.contextLabel}
          </p>
          <h2
            id="panel-4-title"
            className="font-display mt-1 text-xl font-bold tracking-tight text-slate-900"
          >
            Can You Spot It in a New Context?
          </h2>
        </div>

        {(isResolved || isCorrectSelected) && (
          <span
            data-testid="resolved-badge"
            className="animate-fade-in-up inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 whitespace-nowrap"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Misconception Resolved
          </span>
        )}
      </div>

      <p className="mt-5 rounded-xl bg-slate-50 px-4 py-3.5 text-sm font-medium leading-relaxed text-slate-900 sm:text-[15px]">
        {transfer.question}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-2.5">
        {transfer.options.map((option) => {
          const isSelected = selectedId === option.id;
          const isCorrect = option.id === transfer.correctOptionId;
          const wasWrongAttempt = wrongAttempts.includes(option.id);

          let cardClass =
            'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30';
          let keyClass = 'bg-slate-100 text-slate-700';

          if (isSelected && isCorrect) {
            cardClass = 'border-emerald-500 bg-emerald-50/75 ring-2 ring-emerald-500/20';
            keyClass = 'bg-emerald-600 text-white';
          } else if (isSelected && !isCorrect) {
            cardClass = 'border-rose-400 bg-rose-50/70 ring-2 ring-rose-500/15';
            keyClass = 'bg-rose-600 text-white';
          } else if (wasWrongAttempt) {
            cardClass = 'border-rose-200 bg-rose-50/35';
            keyClass = 'bg-rose-100 text-rose-800';
          }

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleSelect(option.id)}
              aria-pressed={isSelected}
              data-testid={`transfer-option-${option.id}`}
              className={`flex min-h-[54px] w-full items-start gap-3.5 rounded-xl border px-4 py-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${cardClass}`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold uppercase ${keyClass}`}
                aria-hidden="true"
              >
                {option.id}
              </span>
              <span className="flex-1 text-sm leading-relaxed text-slate-800">
                {option.text}
              </span>
              {isSelected && isCorrect && (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
              )}
              {isSelected && !isCorrect && (
                <XCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Diagnostic Feedback Panel */}
      {selectedOption && (
        <div
          key={selectedOption.id}
          role="status"
          aria-live="polite"
          data-testid="transfer-feedback"
          className={`animate-fade-in-up mt-5 rounded-xl border p-4 sm:p-5 ${
            isCorrectSelected
              ? 'border-emerald-200 bg-emerald-50/75'
              : 'border-rose-200 bg-rose-50/75'
          }`}
        >
          <div className="flex items-start gap-3">
            {isCorrectSelected ? (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
            ) : (
              <XCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                aria-hidden="true"
              />
            )}
            <div className="flex-1">
              <p
                className={`font-display text-sm font-bold ${
                  isCorrectSelected ? 'text-emerald-900' : 'text-rose-900'
                }`}
              >
                {isCorrectSelected
                  ? 'Mastery verified — session progress updated.'
                  : 'Not quite yet — check why this reasoning slips:'}
              </p>
              <p
                className={`mt-1.5 text-sm leading-relaxed ${
                  isCorrectSelected ? 'text-emerald-900/90' : 'text-rose-900/90'
                }`}
              >
                {selectedOption.feedback}
              </p>
              {!isCorrectSelected && (
                <p className="mt-2 text-xs font-medium text-rose-700">
                  Reflect on that note and pick another option to prove mastery.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Next Action Footer */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <p className="text-xs text-slate-500">
          {isCorrectSelected
            ? 'You transferred the repaired concept to a fresh problem.'
            : 'Select the option that avoids the original misconception.'}
        </p>

        <button
          type="button"
          onClick={onTryAnother}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-900 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
          Try Another Mistake
        </button>
      </div>
    </article>
  );
}
