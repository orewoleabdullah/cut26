import { generatePosterCopyServer } from '../server/geminiService.ts';
import type { CutInput } from '../src/types/cut.ts';
import { validateCutInput } from '../src/utils/posterLogic.ts';

const MAX_BODY_BYTES = 16 * 1024;

interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
}

function parseBody(raw: unknown): { ok: true; value: unknown } | { ok: false; status: number; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: false, status: 400, error: 'Invalid request payload.' };
  }

  if (typeof raw === 'string') {
    if (raw.length > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Request payload exceeds size limit.' };
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      return { ok: true, value: parsed };
    } catch {
      return { ok: false, status: 400, error: 'Invalid JSON request body.' };
    }
  }

  if (typeof raw === 'object' && !Array.isArray(raw)) {
    const serialized = JSON.stringify(raw);
    if (serialized.length > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Request payload exceeds size limit.' };
    }
    return { ok: true, value: raw };
  }

  return { ok: false, status: 400, error: 'Invalid request payload.' };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const parsed = parseBody(req.body);
  if (!parsed.ok) {
    res.status(parsed.status).json({ error: parsed.error });
    return;
  }

  if (!parsed.value || typeof parsed.value !== 'object' || Array.isArray(parsed.value)) {
    res.status(400).json({ error: 'Invalid request payload.' });
    return;
  }

  const validation = validateCutInput(parsed.value as Partial<CutInput>);
  if (!validation.valid) {
    res.status(400).json({
      error: 'Please complete all five prompts before generating.',
      fieldErrors: validation.errors,
    });
    return;
  }

  try {
    const copy = await generatePosterCopyServer(validation.sanitized);
    res.status(200).json({ copy });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
    if (message === 'MISSING_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in your environment variables and redeploy.',
      });
      return;
    }
    const status = (err as { status?: number })?.status;
    console.error('Gemini generation error:', status ? `[${status}] ` : '', message);
    if (status === 400 || status === 401 || status === 403) {
      res.status(502).json({
        error: 'Gemini API key was rejected. Check GEMINI_API_KEY in your environment variables and redeploy.',
      });
      return;
    }
    if (status === 429) {
      res.status(429).json({
        error: 'API rate limit or quota reached. Please wait a moment and try again.',
      });
      return;
    }
    res.status(502).json({
      error: 'Editorial engine could not typeset this cut. Please try again.',
    });
  }
}
