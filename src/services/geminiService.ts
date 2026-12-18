import type { CutInput, PosterCopy } from '../types/cut.ts';

export async function generateCutPosterCopy(input: CutInput): Promise<PosterCopy> {
  const response = await fetch('/api/generate-cut', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  const data = (await response.json().catch(() => ({}))) as {
    copy?: PosterCopy;
    error?: string;
  };

  if (!response.ok || !data.copy) {
    throw new Error(data.error || 'Could not generate your 2026 cut. Please try again.');
  }

  return data.copy;
}
