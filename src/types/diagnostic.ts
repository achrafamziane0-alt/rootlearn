export type Subject =
  | 'Mathematics'
  | 'Physics'
  | 'Biology'
  | 'Computer Science';

export type MisconceptionClassification =
  | 'Conceptual Gap'
  | 'Missing Prerequisite'
  | 'Overgeneralization'
  | 'Procedural Slip';

export type PrerequisiteStatus = 'solid' | 'fragile' | 'gap';

export interface PrerequisiteNode {
  id: string;
  title: string;
  status: PrerequisiteStatus;
  microExplanation: string;
}

export interface SocraticStep {
  label: string;
  prompt: string;
  detail: string;
}

export interface SocraticLadder {
  level1: SocraticStep;
  level2: SocraticStep;
  level3: SocraticStep;
}

export interface TransferOption {
  id: string;
  text: string;
  feedback: string;
}

export interface TransferQuestion {
  contextLabel: string;
  question: string;
  options: TransferOption[];
  correctOptionId: string;
}

export interface DiagnosticResult {
  id: string;
  subject: Subject;
  misconceptionTitle: string;
  classification: MisconceptionClassification;
  whatYourBrainDid: string;
  whyItBreaks: {
    summary: string;
    exampleExpression: string;
    resultComparison: string;
  };
  prerequisiteNodes: PrerequisiteNode[];
  socraticLadder: SocraticLadder;
  transferQuestion: TransferQuestion;
  source: 'gemini' | 'fallback';
  presetId?: string;
}

export interface PresetExample {
  id: string;
  chipLabel: string;
  chipMeta: string;
  subject: Subject;
  problem: string;
  attempt: string;
  fallbackResult: DiagnosticResult;
}

export interface MasteryRecord {
  id: string;
  title: string;
  subject: Subject;
  classification: MisconceptionClassification;
  resolvedAt: string;
}
