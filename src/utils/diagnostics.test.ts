import test from 'node:test';
import assert from 'node:assert/strict';
import { PRESET_EXAMPLES } from '../data/presets.ts';
import {
  computeMasteryStats,
  extractJsonObject,
  findMatchingPreset,
  getNextUnlockedLevel,
  normalizeDiagnosticResult,
  validateDiagnosticInput,
} from './diagnostics.ts';

test('validateDiagnosticInput rejects missing or too-short inputs', () => {
  assert.equal(validateDiagnosticInput({ subject: 'Mathematics', problem: '', attempt: '' }).ok, false);
  assert.equal(
    validateDiagnosticInput({ subject: 'Mathematics', problem: 'Expand (x+3)²', attempt: '' }).ok,
    false,
  );
  assert.equal(
    validateDiagnosticInput({ subject: 'Mathematics', problem: 'x+3', attempt: 'too short' }).ok,
    false,
  );
  assert.equal(
    validateDiagnosticInput({ subject: 'History' as never, problem: 'Who built Rome?', attempt: 'I guessed' }).ok,
    false,
  );
});

test('validateDiagnosticInput accepts valid student submissions', () => {
  const res = validateDiagnosticInput({
    subject: 'Physics',
    problem: 'A 10 kg ball and a feather fall in a vacuum.',
    attempt: 'I think the heavier ball falls faster because gravity pulls harder.',
  });
  assert.equal(res.ok, true);
});

test('findMatchingPreset locates preset by id or exact text', () => {
  const mathPreset = PRESET_EXAMPLES[0];
  assert.equal(
    findMatchingPreset(
      PRESET_EXAMPLES,
      mathPreset.subject,
      mathPreset.problem,
      mathPreset.attempt,
      mathPreset.id,
    )?.id,
    mathPreset.id,
  );
  assert.equal(
    findMatchingPreset(
      PRESET_EXAMPLES,
      mathPreset.subject,
      `  ${mathPreset.problem}  `,
      mathPreset.attempt,
    )?.id,
    mathPreset.id,
  );
  assert.equal(
    findMatchingPreset(
      PRESET_EXAMPLES,
      mathPreset.subject,
      'A completely custom question',
      mathPreset.attempt,
      mathPreset.id,
    ),
    undefined,
  );
});

test('every preset fallback passes strict diagnostic normalization', () => {
  assert.equal(PRESET_EXAMPLES.length, 4);
  for (const preset of PRESET_EXAMPLES) {
    const normalized = normalizeDiagnosticResult(preset.fallbackResult, {
      subject: preset.subject,
      source: 'fallback',
      presetId: preset.id,
    });
    assert.equal(normalized.prerequisiteNodes.length, 4);
    assert.equal(normalized.transferQuestion.options.length, 4);
    assert.ok(
      normalized.transferQuestion.options.some(
        (opt) => opt.id === normalized.transferQuestion.correctOptionId,
      ),
    );
    assert.ok(
      normalized.prerequisiteNodes.some((n) => n.status === 'gap'),
      `${preset.id} should include at least one gap node`,
    );
  }
});

test('extractJsonObject parses raw and fenced JSON cleanly', () => {
  const parsed = extractJsonObject('```json\n{"misconceptionTitle":"Test"}\n```');
  assert.deepEqual(parsed, { misconceptionTitle: 'Test' });
});

test('getNextUnlockedLevel enforces sequential Socratic ladder unlocking', () => {
  assert.equal(getNextUnlockedLevel(0, 1), 1);
  assert.equal(getNextUnlockedLevel(0, 2), 0); // cannot skip level 1
  assert.equal(getNextUnlockedLevel(0, 3), 0); // cannot skip to spoilers
  assert.equal(getNextUnlockedLevel(1, 2), 2);
  assert.equal(getNextUnlockedLevel(1, 3), 1); // cannot skip level 2
  assert.equal(getNextUnlockedLevel(2, 3), 3);
  assert.equal(getNextUnlockedLevel(3, 1), 3);
});

test('computeMasteryStats handles counts, labels, and percentage clamping', () => {
  assert.deepEqual(computeMasteryStats(0, 4), {
    resolvedCount: 0,
    percentage: 0,
    label: '0 Misconceptions Resolved',
  });
  assert.deepEqual(computeMasteryStats(1, 4), {
    resolvedCount: 1,
    percentage: 25,
    label: '1 Misconception Resolved',
  });
  assert.deepEqual(computeMasteryStats(6, 4), {
    resolvedCount: 6,
    percentage: 100,
    label: '6 Misconceptions Resolved',
  });
});
