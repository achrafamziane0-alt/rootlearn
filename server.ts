import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { PRESET_EXAMPLES } from './src/data/presets.ts';
import {
  extractJsonObject,
  findMatchingPreset,
  normalizeDiagnosticResult,
  validateDiagnosticInput,
} from './src/utils/diagnostics.ts';
import type { Subject } from './src/types/diagnostic.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIAGNOSTIC_SCHEMA = {
  type: 'object',
  properties: {
    misconceptionTitle: {
      type: 'string',
      description: 'Short, precise 4-8 word name of the exact misconception.',
    },
    classification: {
      type: 'string',
      enum: [
        'Conceptual Gap',
        'Missing Prerequisite',
        'Overgeneralization',
        'Procedural Slip',
      ],
      description: 'Best classification for the underlying reasoning error.',
    },
    whatYourBrainDid: {
      type: 'string',
      description:
        'An empathetic, non-judgmental 2-3 sentence explanation of the exact faulty mental rule the student applied and why that instinct felt reasonable.',
    },
    whyItBreaks: {
      type: 'object',
      properties: {
        summary: {
          type: 'string',
          description: 'One concise sentence introducing the concrete counter-example.',
        },
        exampleExpression: {
          type: 'string',
          description: 'Concrete substitution, formula, or scenario setup showing the test case.',
        },
        resultComparison: {
          type: 'string',
          description: 'Side-by-side comparison of actual outcome vs. the student rule output.',
        },
      },
      required: ['summary', 'exampleExpression', 'resultComparison'],
    },
    prerequisiteNodes: {
      type: 'array',
      description:
        'Exactly 4 linked concepts ordered from foundational prerequisite to the current problem.',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: {
            type: 'string',
            description: 'Short 2-5 word concept title.',
          },
          status: {
            type: 'string',
            enum: ['solid', 'fragile', 'gap'],
          },
          microExplanation: {
            type: 'string',
            description: 'Concise 2-sentence explanation tied directly to the student attempt.',
          },
        },
        required: ['id', 'title', 'status', 'microExplanation'],
      },
    },
    socraticLadder: {
      type: 'object',
      properties: {
        level1: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            prompt: {
              type: 'string',
              description: 'Guiding question only. Do NOT spoil or reveal the final answer.',
            },
            detail: {
              type: 'string',
              description: 'A gentle nudge showing the student what to inspect first.',
            },
          },
          required: ['label', 'prompt', 'detail'],
        },
        level2: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            prompt: {
              type: 'string',
              description: 'Concrete visual or everyday analogy introducing the right mental model.',
            },
            detail: {
              type: 'string',
              description: 'Brief walkthrough of the analogy without jumping straight to the symbolic answer.',
            },
          },
          required: ['label', 'prompt', 'detail'],
        },
        level3: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            prompt: {
              type: 'string',
              description: 'Clear summary line introducing the complete step-by-step resolution.',
            },
            detail: {
              type: 'string',
              description: 'Full step-by-step resolution connecting back to the counter-example.',
            },
          },
          required: ['label', 'prompt', 'detail'],
        },
      },
      required: ['level1', 'level2', 'level3'],
    },
    transferQuestion: {
      type: 'object',
      properties: {
        contextLabel: {
          type: 'string',
          description: 'Short label like "Transfer Check · Algebra".',
        },
        question: {
          type: 'string',
          description:
            'A brand-new twin multiple-choice question testing the exact same concept in a slightly different context.',
        },
        options: {
          type: 'array',
          description: 'Exactly 4 answer choices with ids a, b, c, d.',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', enum: ['a', 'b', 'c', 'd'] },
              text: { type: 'string' },
              feedback: {
                type: 'string',
                description: 'Specific diagnostic feedback explaining why this choice is right or wrong.',
              },
            },
            required: ['id', 'text', 'feedback'],
          },
        },
        correctOptionId: { type: 'string', enum: ['a', 'b', 'c', 'd'] },
      },
      required: ['contextLabel', 'question', 'options', 'correctOptionId'],
    },
  },
  required: [
    'misconceptionTitle',
    'classification',
    'whatYourBrainDid',
    'whyItBreaks',
    'prerequisiteNodes',
    'socraticLadder',
    'transferQuestion',
  ],
};

const SYSTEM_INSTRUCTION = `You are RootLearn, a master cognitive tutor built for the "Build Beyond the Right Answer" paradigm.
Given a student's subject, problem, and wrong or uncertain attempt:
1. Diagnose the exact underlying misconception empathetically and precisely—never shame the student and never dump the answer at the top.
2. Provide a crisp counter-example in "whyItBreaks" using concrete numbers, units, or scenarios that prove where the faulty rule breaks down.
3. Build exactly 4 ordered prerequisite concepts leading up to the current problem: label at least one earlier concept "solid" if the student demonstrated partial understanding, mark intermediate weak links "fragile", and mark the core missing rule(s) "gap". Write exactly 2 crisp sentences for each microExplanation.
4. Build a 3-step Socratic Repair Ladder with NO SPOILERS in Level 1 or Level 2:
  - level1.label = "Guiding Question"
  - level2.label = "Visual / Concrete Analogy"
  - level3.label = "Full Step-by-Step Resolution"
5. Create a brand-new Transfer Check twin question in a slightly different real-world context with 4 plausible options (id: "a", "b", "c", "d"). Make distractors reflect realistic sibling misconceptions, and write specific diagnostic feedback for every option explaining why it is right or wrong.
6. Ensure every string is plain, crisp, readable text without LaTeX dollar-sign wrappers (use Unicode symbols like x², ·, →, ≠, ≤, ≥, ×).
Return strictly valid JSON matching the requested schema.`;

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatApiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'The Gemini API key could not be authenticated. Please check it in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'The diagnostic engine hit a temporary rate limit. Wait a moment and try again, or test one of the 4 preset examples.',
    };
  }
  return {
    status: 502,
    message: 'Could not generate a diagnosis right now. Please try again in a moment.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/diagnose', async (req, res) => {
    const { subject, problem, attempt, presetId } = (req.body ?? {}) as {
      subject?: string;
      problem?: string;
      attempt?: string;
      presetId?: string;
    };

    const validation = validateDiagnosticInput({ subject, problem, attempt });
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const cleanSubject = subject as Subject;
    const cleanProblem = problem!.trim();
    const cleanAttempt = attempt!.trim();
    const matchedPreset = findMatchingPreset(
      PRESET_EXAMPLES,
      cleanSubject,
      cleanProblem,
      cleanAttempt,
      presetId,
    );

    if (matchedPreset) {
      res.json({ result: { ...matchedPreset.fallbackResult, source: 'fallback' } });
      return;
    }

    const ai = createGeminiClient();

    if (!ai) {
      res.status(503).json({
        error:
          'Custom live diagnosis requires a configured Gemini API key in Settings > Secrets. Try any of the 4 preset mistakes above to explore the full diagnostic flow immediately.',
      });
      return;
    }

    try {
      const prompt = [
        `Subject: ${cleanSubject}`,
        `Problem / Question: ${cleanProblem}`,
        `Student Attempt & Reasoning: ${cleanAttempt}`,
        '',
        'Diagnose the student thinking and return the structured JSON response.',
      ].join('\n');

      const modelCandidates = [
        { model: 'gemini-3.5-flash', generation_config: { thinking_level: 'low' as const } },
        { model: 'gemini-3.5-flash-lite' },
        { model: 'gemini-2.5-flash' },
        { model: 'gemini-helium', generation_config: { thinking_level: 'low' as const } },
      ];

      let rawText = '';
      let lastErr: unknown = null;

      for (const candidate of modelCandidates) {
        try {
          const interaction = await ai.interactions.create({
            model: candidate.model,
            input: prompt,
            system_instruction: SYSTEM_INSTRUCTION,
            ...(candidate.generation_config
              ? { generation_config: candidate.generation_config }
              : {}),
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: DIAGNOSTIC_SCHEMA,
            },
          });

          const text = interaction.output_text?.trim();
          if (text) {
            rawText = text;
            console.log(`RootLearn diagnosis succeeded with ${candidate.model}`);
            break;
          }
        } catch (err) {
          lastErr = err;
          console.warn(`Model ${candidate.model} failed, trying fallback...`);
        }
      }

      if (!rawText) {
        throw lastErr ?? new Error('Empty output from Gemini diagnostic model.');
      }

      const parsed = extractJsonObject(rawText);
      const normalized = normalizeDiagnosticResult(parsed, {
        subject: cleanSubject,
        source: 'gemini',
      });

      res.json({ result: normalized });
    } catch (err) {
      console.error('RootLearn diagnosis error:', err);
      const mapped = formatApiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (isProd && fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`RootLearn server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RootLearn server:', err);
  process.exit(1);
});
