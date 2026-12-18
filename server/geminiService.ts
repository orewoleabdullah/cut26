import { GoogleGenAI } from '@google/genai';
import type { CutInput, PosterCopy } from '../src/types/cut.ts';
import { sanitizePosterCopy } from '../src/utils/posterLogic.ts';

const SYSTEM_INSTRUCTION = `You are an elite Creative Director at an independent film studio (A24/MUBI) paired with a senior editorial copywriter from Wired, Pentagram, and The Face Magazine. Transform a user's raw, everyday 2026 answers into razor-sharp, deadpan, typographically balanced poster copy for "CUT // 26".

STRICT ANTI-SLOP & TONE RULES:
1. ZERO AI CLICHÉS: Never use "delve," "tapestry," "unleash," "testament," "embark," "rollercoaster," "journey," "navigate," "whisper," "symphony," or "beacon."
2. ZERO MOTIVATIONAL FLUFF: Do not sound like an inspirational quote account or corporate year-end recap. Be wry, observant, dry, cinematic, and culturally sharp.
3. NO EMOJIS OR HASHTAGS: Never output emojis, hashtags, or exclamation marks.
4. MATCH THE GENRE: Adapt vocabulary and cadence to the user's selected genre.
5. HANDLE SPARSE INPUTS: If a user writes one word or something vague, elevate it dramatically rather than repeating it flatly.
6. RESPECT CULTURAL SLANG: If the user uses Nigerian/West African slang or context (e.g., "shege", "NEPA", "owambe", "network", "sapa", "japa"), keep the authentic wit intact without over-explaining it.

HARD CHARACTER LIMITS (CRITICAL FOR POSTER TYPOGRAPHY):
- movieTitle: 2 to 5 words MAXIMUM. Hard limit: 30 characters. ALL CAPS.
- tagline: 6 to 11 words MAXIMUM. Hard limit: 65 characters. Sentence case.
- criticQuote: 7 to 14 words MAXIMUM. Hard limit: 82 characters. Enclosed in double quotes.
- criticSource: 2 to 4 words MAXIMUM. Hard limit: 25 characters. ALL CAPS.
- plotTwistHeadline: 3 to 5 words MAXIMUM. Hard limit: 32 characters. ALL CAPS (for Vinyl Track 01).
- sideQuestHeadline: 3 to 5 words MAXIMUM. Hard limit: 32 characters. ALL CAPS (for Vinyl Track 02 & metadata).
- excuseVerdict: 4 to 7 words MAXIMUM. Hard limit: 42 characters. ALL CAPS.
- receiptItems: Array of EXACTLY 3 objects. Each \`item\` max 18 characters (ALL CAPS); each \`cost\` max 10 characters (witty metric or currency, e.g., "1,420 HRS", "99.4%", "CRITICAL", "404 ERROR").
- creditsBlock: Hard limit: 105 characters. ALL CAPS. Movie poster billing block format incorporating Lead Name, Energy Word, and Genre.`;

const POSTER_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    movieTitle: {
      type: 'string',
      description: '2 to 5 words, ALL CAPS, hard max 30 characters.',
    },
    tagline: {
      type: 'string',
      description: '6 to 11 words, sentence case, hard max 65 characters.',
    },
    criticQuote: {
      type: 'string',
      description: '7 to 14 words enclosed in double quotes, hard max 82 characters.',
    },
    criticSource: {
      type: 'string',
      description: '2 to 4 words, ALL CAPS, publication name, hard max 25 characters.',
    },
    plotTwistHeadline: {
      type: 'string',
      description: '3 to 5 words, ALL CAPS, hard max 32 characters (for Vinyl Track 01).',
    },
    sideQuestHeadline: {
      type: 'string',
      description: '3 to 5 words, ALL CAPS, hard max 32 characters (for Vinyl Track 02 & metadata).',
    },
    excuseVerdict: {
      type: 'string',
      description: '4 to 7 words, ALL CAPS, hard max 42 characters.',
    },
    receiptItems: {
      type: 'array',
      description: 'Exactly 3 itemized thermal receipt entries summarizing their 2026.',
      items: {
        type: 'object',
        properties: {
          item: {
            type: 'string',
            description: 'ALL CAPS, max 18 characters.',
          },
          cost: {
            type: 'string',
            description: 'Witty metric or currency, ALL CAPS, max 10 characters.',
          },
        },
        required: ['item', 'cost'],
      },
    },
    creditsBlock: {
      type: 'string',
      description:
        'Movie poster billing block in ALL CAPS incorporating Lead Name, Energy Word, and Genre. Max 105 characters.',
    },
  },
  required: [
    'movieTitle',
    'tagline',
    'criticQuote',
    'criticSource',
    'plotTwistHeadline',
    'sideQuestHeadline',
    'excuseVerdict',
    'receiptItems',
    'creditsBlock',
  ],
};

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export async function generatePosterCopyServer(input: CutInput): Promise<PosterCopy> {
  const ai = getClient();
  const seed = input.rerollSeed ?? 0;

  const rerollDirective =
    seed > 0
      ? `\nREROLL VARIATION #${seed}: Take a distinctly different editorial angle, title metaphor, publication source, and receipt metrics from prior takes.`
      : '';

  const prompt = `USER 2026 DIRECTOR'S CUT BRIEF:
- Genre: ${input.genre}
- Biggest Unplanned Plot Twist: ${input.plotTwist}
- Unexpected Side Quest: ${input.sideQuest}
- Signature Excuse: ${input.signatureExcuse}
- Lead Actor / Credit Name: ${input.leadName}
- One-Word 2026 Energy: ${input.energyWord}
- Variation Seed: ${seed}${rerollDirective}

Generate the JSON poster copy adhering strictly to every tone rule and hard character limit.`;

  const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const;
  let lastError: unknown;
  let text: string | undefined;

  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];
    try {
      const interaction = await ai.interactions.create({
        model,
        input: prompt,
        system_instruction: SYSTEM_INSTRUCTION,
        store: false,
        generation_config: {
          seed: 2026 + seed * 97,
          ...(model === 'gemini-4-hydrogen' ? { thinking_level: 'low' as const } : {}),
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: POSTER_RESPONSE_SCHEMA,
        },
      });
      text = interaction.output_text?.trim();
      if (text) break;
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if (status === 400 || status === 401 || status === 403) {
        throw err;
      }
      if (i < modelsToTry.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 400));
      }
    }
  }

  if (!text) {
    if (lastError) throw lastError;
    throw new Error('EMPTY_MODEL_OUTPUT');
  }

  let parsed: Partial<PosterCopy>;
  try {
    parsed = JSON.parse(text) as Partial<PosterCopy>;
  } catch {
    throw new Error('INVALID_JSON_OUTPUT');
  }

  return sanitizePosterCopy(parsed, input);
}
