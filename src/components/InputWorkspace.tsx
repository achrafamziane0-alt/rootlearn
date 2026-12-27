import { AlertCircle, ArrowRight, Loader2, RotateCcw } from 'lucide-react';
import type { PresetExample, Subject } from '../types/diagnostic.ts';
import { SUBJECTS } from '../data/presets.ts';

interface InputWorkspaceProps {
  presets: PresetExample[];
  activePresetId: string | null;
  subject: Subject;
  problem: string;
  attempt: string;
  error: string | null;
  isLoading: boolean;
  onSelectPreset: (preset: PresetExample) => void;
  onSubjectChange: (subject: Subject) => void;
  onProblemChange: (value: string) => void;
  onAttemptChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
}

export function InputWorkspace({
  presets,
  activePresetId,
  subject,
  problem,
  attempt,
  error,
  isLoading,
  onSelectPreset,
  onSubjectChange,
  onProblemChange,
  onAttemptChange,
  onSubmit,
  onClear,
}: InputWorkspaceProps) {
  const hasInput = problem.trim().length > 0 || attempt.trim().length > 0;

  return (
    <section
      aria-labelledby="workspace-heading"
      className="mx-auto max-w-4xl"
    >
      <div className="mb-8 text-center">
        <h1
          id="workspace-heading"
          className="font-display mx-auto max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]"
        >
          Find the exact flaw behind a wrong answer.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-slate-600">
          Paste a problem and your uncertain or incorrect attempt. RootLearn diagnoses the underlying mental rule, maps missing prerequisites, and guides you to real mastery.
        </p>
      </div>

      {/* 1-Click Judge Demo Presets */}
      <div className="mb-5">
        <div className="mb-2.5 flex items-baseline justify-between gap-2 px-1">
          <p className="text-sm font-semibold text-slate-800">
            Try a Real Student Mistake
          </p>
          <span className="text-xs text-slate-500">
            One-click demo presets
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {presets.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                disabled={isLoading}
                className={`group flex min-h-[58px] flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:opacity-60 ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/75 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30'
                }`}
              >
                <span
                  className={`font-display text-sm font-semibold leading-snug whitespace-nowrap ${
                    isSelected ? 'text-indigo-900' : 'text-slate-900 group-hover:text-indigo-900'
                  }`}
                >
                  {preset.chipLabel}
                </span>
                <span className="mt-0.5 text-xs text-slate-500">
                  {preset.chipMeta}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Input Card */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        noValidate
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7"
      >
        {/* Subject Selector */}
        <div className="mb-6">
          <span
            id="subject-label"
            className="mb-2 block text-xs font-semibold tracking-wide text-slate-600"
          >
            Subject
          </span>
          <div
            role="radiogroup"
            aria-labelledby="subject-label"
            className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 sm:inline-flex sm:grid-cols-4"
          >
            {SUBJECTS.map((item) => {
              const active = subject === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSubjectChange(item)}
                  className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                    active
                      ? 'bg-white text-indigo-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="problem-input"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              The Problem / Question
            </label>
            <textarea
              id="problem-input"
              rows={4}
              value={problem}
              onChange={(e) => onProblemChange(e.target.value)}
              placeholder="e.g., Expand the expression (x + 3)² completely."
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="attempt-input"
              className="mb-2 block text-sm font-semibold text-slate-900"
            >
              Your Attempt & Reasoning{' '}
              <span className="font-normal text-slate-500">
                (even if you think it&apos;s wrong)
              </span>
            </label>
            <textarea
              id="attempt-input"
              rows={4}
              value={attempt}
              onChange={(e) => onAttemptChange(e.target.value)}
              placeholder="e.g., I distributed the exponent so (x + 3)² = x² + 9..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="animate-fade-in-up mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        {/* Action Row */}
        <div className="mt-6 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            {hasInput ? (
              <button
                type="button"
                onClick={onClear}
                disabled={isLoading}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear fields
              </button>
            ) : (
              <p className="text-xs text-slate-500">
                Select a preset above or type your own reasoning.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-indigo-700 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 active:scale-[0.99] whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Diagnosing Thinking...
              </>
            ) : (
              <>
                Diagnose My Thinking
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
