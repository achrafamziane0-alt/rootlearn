import type {
  DiagnosticResult,
  MisconceptionClassification,
  PresetExample,
  PrerequisiteNode,
  PrerequisiteStatus,
  Subject,
} from '../types/diagnostic.ts';

const VALID_SUBJECTS: Subject[] = [
  'Mathematics',
  'Physics',
  'Biology',
  'Computer Science',
];

const VALID_CLASSIFICATIONS: MisconceptionClassification[] = [
  'Conceptual Gap',
  'Missing Prerequisite',
  'Overgeneralization',
  'Procedural Slip',
];

const VALID_STATUSES: PrerequisiteStatus[] = ['solid', 'fragile', 'gap'];

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export function validateDiagnosticInput(input: {
  subject?: string;
  problem?: string;
  attempt?: string;
}): ValidationResult {
  if (!input.subject || !VALID_SUBJECTS.includes(input.subject as Subject)) {
    return { ok: false, error: 'Please select a valid subject.' };
  }

  const problem = (input.problem ?? '').trim();
  const attempt = (input.attempt ?? '').trim();

  if (!problem && !attempt) {
    return {
      ok: false,
      error: 'Enter both the problem and your attempt so we can diagnose the thinking.',
    };
  }
  if (!problem) {
    return { ok: false, error: 'Please enter the problem or question you were working on.' };
  }
  if (problem.length < 8) {
    return { ok: false, error: 'Add a bit more detail to the problem statement (at least 8 characters).' };
  }
  if (!attempt) {
    return {
      ok: false,
      error: 'Share your attempt or reasoning—even a guess gives us the clue we need.',
    };
  }
  if (attempt.length < 8) {
    return {
      ok: false,
      error: 'Describe your attempt or reasoning in a few more words so we can spot the misconception.',
    };
  }

  return { ok: true };
}

export function findMatchingPreset(
  presets: PresetExample[],
  subject: string,
  problem: string,
  attempt: string,
  presetId?: string,
): PresetExample | undefined {
  if (presetId) {
    const byId = presets.find((p) => p.id === presetId);
    if (
      byId &&
      byId.problem.trim().toLowerCase() === problem.trim().toLowerCase() &&
      byId.attempt.trim().toLowerCase() === attempt.trim().toLowerCase()
    ) {
      return byId;
    }
  }

  const normProblem = problem.trim().toLowerCase();
  const normAttempt = attempt.trim().toLowerCase();

  return presets.find(
    (p) =>
      p.subject === subject &&
      p.problem.trim().toLowerCase() === normProblem &&
      p.attempt.trim().toLowerCase() === normAttempt,
  );
}

export function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(candidate);
}

export function normalizeDiagnosticResult(
  raw: unknown,
  meta: { subject: Subject; source: 'gemini' | 'fallback'; presetId?: string },
): DiagnosticResult {
  const obj = (raw ?? {}) as Record<string, unknown>;

  const classification = VALID_CLASSIFICATIONS.includes(
    obj.classification as MisconceptionClassification,
  )
    ? (obj.classification as MisconceptionClassification)
    : 'Conceptual Gap';

  const rawNodes = Array.isArray(obj.prerequisiteNodes)
    ? obj.prerequisiteNodes
    : [];

  const prerequisiteNodes: PrerequisiteNode[] = rawNodes
    .slice(0, 4)
    .map((node, index) => {
      const n = (node ?? {}) as Record<string, unknown>;
      const status = VALID_STATUSES.includes(n.status as PrerequisiteStatus)
        ? (n.status as PrerequisiteStatus)
        : index === 0
          ? 'solid'
          : index === 1
            ? 'fragile'
            : 'gap';
      return {
        id:
          typeof n.id === 'string' && n.id.trim()
            ? n.id.trim()
            : `prereq-${index + 1}`,
        title:
          typeof n.title === 'string' && n.title.trim()
            ? n.title.trim()
            : `Concept ${index + 1}`,
        status,
        microExplanation:
          typeof n.microExplanation === 'string' && n.microExplanation.trim()
            ? n.microExplanation.trim()
            : 'Review how this concept feeds into the problem step by step.',
      };
    });

  if (prerequisiteNodes.length < 3) {
    throw new Error('Diagnostic response did not include enough prerequisite nodes.');
  }

  const whyObj = (obj.whyItBreaks ?? {}) as Record<string, unknown>;
  const ladderObj = (obj.socraticLadder ?? {}) as Record<string, unknown>;
  const transferObj = (obj.transferQuestion ?? {}) as Record<string, unknown>;

  const l1 = (ladderObj.level1 ?? {}) as Record<string, unknown>;
  const l2 = (ladderObj.level2 ?? {}) as Record<string, unknown>;
  const l3 = (ladderObj.level3 ?? {}) as Record<string, unknown>;

  const rawOptions = Array.isArray(transferObj.options) ? transferObj.options : [];
  const options = rawOptions.slice(0, 4).map((opt, index) => {
    const o = (opt ?? {}) as Record<string, unknown>;
    const fallbackId = ['a', 'b', 'c', 'd'][index];
    return {
      id:
        typeof o.id === 'string' && o.id.trim()
          ? o.id.trim().toLowerCase()
          : fallbackId,
      text: typeof o.text === 'string' ? o.text.trim() : '',
      feedback: typeof o.feedback === 'string' ? o.feedback.trim() : '',
    };
  });

  if (options.length !== 4 || options.some((o) => !o.text || !o.feedback)) {
    throw new Error('Diagnostic response did not include 4 valid transfer options.');
  }

  const rawCorrect =
    typeof transferObj.correctOptionId === 'string'
      ? transferObj.correctOptionId.trim().toLowerCase()
      : options[0].id;
  const correctOptionId = options.some((o) => o.id === rawCorrect)
    ? rawCorrect
    : options[0].id;

  const misconceptionTitle =
    typeof obj.misconceptionTitle === 'string' && obj.misconceptionTitle.trim()
      ? obj.misconceptionTitle.trim()
      : 'Identified Reasoning Misconception';

  const whatYourBrainDid =
    typeof obj.whatYourBrainDid === 'string' && obj.whatYourBrainDid.trim()
      ? obj.whatYourBrainDid.trim()
      : '';

  if (!whatYourBrainDid) {
    throw new Error('Diagnostic response was missing the diagnosis explanation.');
  }

  const stableSlug = misconceptionTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

  return {
    id: meta.presetId ? `diag-${meta.presetId}` : `diag-${stableSlug || 'custom'}`,
    subject: meta.subject,
    misconceptionTitle,
    classification,
    whatYourBrainDid,
    whyItBreaks: {
      summary:
        typeof whyObj.summary === 'string' && whyObj.summary.trim()
          ? whyObj.summary.trim()
          : 'A concrete counter-example shows where the shortcut stops matching reality.',
      exampleExpression:
        typeof whyObj.exampleExpression === 'string' && whyObj.exampleExpression.trim()
          ? whyObj.exampleExpression.trim()
          : 'Test with a simple case',
      resultComparison:
        typeof whyObj.resultComparison === 'string' && whyObj.resultComparison.trim()
          ? whyObj.resultComparison.trim()
          : 'Compare expected result with the faulty rule’s output',
    },
    prerequisiteNodes,
    socraticLadder: {
      level1: {
        label: 'Guiding Question',
        prompt:
          typeof l1.prompt === 'string' && l1.prompt.trim()
            ? l1.prompt.trim()
            : 'What assumption did you make in the very first step?',
        detail:
          typeof l1.detail === 'string' && l1.detail.trim()
            ? l1.detail.trim()
            : 'Pause and test that assumption against a basic definition.',
      },
      level2: {
        label: 'Visual / Concrete Analogy',
        prompt:
          typeof l2.prompt === 'string' && l2.prompt.trim()
            ? l2.prompt.trim()
            : 'Picture this concept as a concrete physical model.',
        detail:
          typeof l2.detail === 'string' && l2.detail.trim()
            ? l2.detail.trim()
            : 'Track each piece individually to see where the extra term or force comes from.',
      },
      level3: {
        label: 'Full Step-by-Step Resolution',
        prompt:
          typeof l3.prompt === 'string' && l3.prompt.trim()
            ? l3.prompt.trim()
            : 'Walk through the complete reasoning cleanly.',
        detail:
          typeof l3.detail === 'string' && l3.detail.trim()
            ? l3.detail.trim()
            : 'Verify the final result against your original counter-example.',
      },
    },
    transferQuestion: {
      contextLabel:
        typeof transferObj.contextLabel === 'string' && transferObj.contextLabel.trim()
          ? transferObj.contextLabel.trim()
          : `Transfer Check · ${meta.subject}`,
      question:
        typeof transferObj.question === 'string' && transferObj.question.trim()
          ? transferObj.question.trim()
          : '',
      options,
      correctOptionId,
    },
    source: meta.source,
    ...(meta.presetId ? { presetId: meta.presetId } : {}),
  };
}

export function getNextUnlockedLevel(
  currentUnlocked: 0 | 1 | 2 | 3,
  requestedLevel: 1 | 2 | 3,
): 0 | 1 | 2 | 3 {
  if (requestedLevel <= currentUnlocked) {
    return currentUnlocked;
  }
  if (requestedLevel === currentUnlocked + 1) {
    return requestedLevel;
  }
  return currentUnlocked;
}

export function computeMasteryStats(
  resolvedCount: number,
  targetGoal = 4,
): { resolvedCount: number; percentage: number; label: string } {
  const safeCount = Math.max(0, Math.floor(resolvedCount));
  const safeTarget = Math.max(1, targetGoal);
  const percentage = Math.min(100, Math.round((safeCount / safeTarget) * 100));
  const label =
    safeCount === 1
      ? '1 Misconception Resolved'
      : `${safeCount} Misconceptions Resolved`;
  return { resolvedCount: safeCount, percentage, label };
}
