import { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header.tsx';
import { InputWorkspace } from './components/InputWorkspace.tsx';
import { DiagnosisCard } from './components/DiagnosisCard.tsx';
import { PrerequisiteMap } from './components/PrerequisiteMap.tsx';
import { SocraticLadder } from './components/SocraticLadder.tsx';
import { TransferCheck } from './components/TransferCheck.tsx';
import { DiagnosticSkeleton } from './components/DiagnosticSkeleton.tsx';
import { PRESET_EXAMPLES } from './data/presets.ts';
import {
  findMatchingPreset,
  validateDiagnosticInput,
} from './utils/diagnostics.ts';
import type {
  DiagnosticResult,
  MasteryRecord,
  PresetExample,
  Subject,
} from './types/diagnostic.ts';

const STORAGE_KEY = 'rootlearn_session_mastery_v1';

function loadInitialMastery(): MasteryRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [subject, setSubject] = useState<Subject>('Mathematics');
  const [problem, setProblem] = useState('');
  const [attempt, setAttempt] = useState('');
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [masteryRecords, setMasteryRecords] = useState<MasteryRecord[]>(loadInitialMastery);

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(masteryRecords));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [masteryRecords]);

  function handleSelectPreset(preset: PresetExample) {
    setSubject(preset.subject);
    setProblem(preset.problem);
    setAttempt(preset.attempt);
    setActivePresetId(preset.id);
    setError(null);
  }

  function handleSubjectChange(nextSubject: Subject) {
    setSubject(nextSubject);
    setActivePresetId(null);
    setError(null);
  }

  function handleProblemChange(value: string) {
    setProblem(value);
    if (activePresetId) setActivePresetId(null);
    if (error) setError(null);
  }

  function handleAttemptChange(value: string) {
    setAttempt(value);
    if (activePresetId) setActivePresetId(null);
    if (error) setError(null);
  }

  function handleClear() {
    setProblem('');
    setAttempt('');
    setActivePresetId(null);
    setError(null);
    setResult(null);
  }

  async function handleDiagnose() {
    const validation = validateDiagnosticInput({ subject, problem, attempt });
    if (!validation.ok) {
      setError(validation.error ?? 'Please check your input and try again.');
      return;
    }

    setError(null);
    setIsLoading(true);
    setResult(null);

    const matchedPreset = findMatchingPreset(
      PRESET_EXAMPLES,
      subject,
      problem,
      attempt,
      activePresetId ?? undefined,
    );

    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          problem: problem.trim(),
          attempt: attempt.trim(),
          presetId: matchedPreset?.id,
        }),
      });

      const payload = (await response.json()) as {
        result?: DiagnosticResult;
        error?: string;
      };

      if (!response.ok || !payload.result) {
        if (matchedPreset) {
          setResult({ ...matchedPreset.fallbackResult, source: 'fallback' });
        } else {
          setError(
            payload.error ||
              'Unable to complete the diagnosis right now. Please try again.',
          );
          setIsLoading(false);
          return;
        }
      } else {
        setResult(payload.result);
      }

      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } catch {
      if (matchedPreset) {
        setResult({ ...matchedPreset.fallbackResult, source: 'fallback' });
        requestAnimationFrame(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else {
        setError(
          'Could not reach the diagnostic server. Check your connection or try one of the 4 preset student mistakes.',
        );
      }
    } finally {
      setIsLoading(false);
    }
  }

  function handleMarkResolved() {
    if (!result) return;
    setMasteryRecords((prev) => {
      if (prev.some((r) => r.id === result.id)) return prev;
      return [
        {
          id: result.id,
          title: result.misconceptionTitle,
          subject: result.subject,
          classification: result.classification,
          resolvedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  }

  function handleResetSession() {
    setMasteryRecords([]);
  }

  function handleTryAnother() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const isCurrentResolved = result
    ? masteryRecords.some((r) => r.id === result.id)
    : false;

  return (
    <div id="top" className="min-h-screen bg-slate-50 bg-editorial-grid flex flex-col">
      <Header
        masteryRecords={masteryRecords}
        totalPresets={PRESET_EXAMPLES.length}
        onResetSession={handleResetSession}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <InputWorkspace
          presets={PRESET_EXAMPLES}
          activePresetId={activePresetId}
          subject={subject}
          problem={problem}
          attempt={attempt}
          error={error}
          isLoading={isLoading}
          onSelectPreset={handleSelectPreset}
          onSubjectChange={handleSubjectChange}
          onProblemChange={handleProblemChange}
          onAttemptChange={handleAttemptChange}
          onSubmit={handleDiagnose}
          onClear={handleClear}
        />

        <div ref={resultsRef} className="scroll-mt-24">
          {isLoading && <DiagnosticSkeleton />}

          {!isLoading && result && (
            <section
              aria-label="Diagnostic results"
              className="animate-fade-in-up mx-auto mt-10 max-w-5xl space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <p className="text-sm font-semibold text-slate-800">
                  Diagnostic Report · <span className="text-slate-500 font-normal">{result.subject}</span>
                </p>
                <p className="text-xs text-slate-500">
                  {result.source === 'gemini'
                    ? 'Live AI diagnosis'
                    : 'Guided preset example'}
                </p>
              </div>

              <DiagnosisCard result={result} isResolved={isCurrentResolved} />
              <PrerequisiteMap nodes={result.prerequisiteNodes} diagnosticId={result.id} />
              <SocraticLadder ladder={result.socraticLadder} diagnosticId={result.id} />
              <TransferCheck
                transfer={result.transferQuestion}
                diagnosticId={result.id}
                isResolved={isCurrentResolved}
                onMarkResolved={handleMarkResolved}
                onTryAnother={handleTryAnother}
              />
            </section>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-200/70 bg-white/80 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left">
          <p>RootLearn — Built beyond the right answer.</p>
          <p className="[text-wrap:balance]">
            Diagnose misconceptions · Repair prerequisites · Prove mastery
          </p>
        </div>
      </footer>
    </div>
  );
}
