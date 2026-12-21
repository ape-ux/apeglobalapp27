export const MODELS = {
  fast: process.env.GEMINI_FAST_MODEL || "gemini-3.5-flash-lite",
  default: process.env.GEMINI_DEFAULT_MODEL || "gemini-4-hydrogen",
  complex: process.env.GEMINI_COMPLEX_MODEL || "gemini-4-neon",
  transcribe: process.env.GEMINI_TRANSCRIBE_MODEL || "gemini-transcribe-1",
} as const;

export type ModelTier = keyof typeof MODELS;

/**
 * Conservative USD estimates per 1M tokens for pilot budget guardrails.
 * Confirm exact rates against active Google AI Studio / Vertex AI billing at launch.
 */
export const ESTIMATED_RATES_PER_MILLION: Record<string, { input: number; output: number }> = {
  "gemini-3.5-flash-lite": { input: 0.15, output: 0.6 },
  "gemini-4-hydrogen": { input: 0.5, output: 2.0 },
  "gemini-4-neon": { input: 1.5, output: 6.0 },
  "gemini-transcribe-1": { input: 0.3, output: 0.6 },
};

export function estimateCostUsd(model: string, inputTokens: number, outputTokens: number): number {
  const rate = ESTIMATED_RATES_PER_MILLION[model] ?? { input: 0.5, output: 2.0 };
  const cost = (inputTokens / 1_000_000) * rate.input + (outputTokens / 1_000_000) * rate.output;
  return Number(cost.toFixed(6));
}

export const AMERICAS_GATEWAYS = [
  "Miami",
  "Panama City",
  "Medellín",
  "Caracas & Valencia",
  "São Paulo",
  "Santa Cruz de la Sierra",
  "Buenos Aires",
  "Santiago",
  "Mendoza",
] as const;

export const OPT_OUT_KEYWORDS = new Set([
  "STOP",
  "UNSUBSCRIBE",
  "END",
  "QUIT",
  "PARAR",
  "SAIR",
  "CANCELAR",
  "BAJA",
  "DESCADASTRAR",
]);

export const ALLOWED_DOCUMENT_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const ALLOWED_AUDIO_MIME_TYPES = new Set([
  "audio/ogg",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/mp4",
  "audio/m4a",
  "audio/aac",
  "audio/webm",
]);
