import { GoogleGenAI } from "@google/genai";
import { MODELS, estimateCostUsd } from "./config.js";

export type MultimodalInputBlock =
  | { type: "text"; text: string }
  | { type: "image"; data: string; mime_type: string }
  | { type: "document"; data: string; mime_type: string }
  | { type: "audio"; data: string; mime_type: string };

export interface StructuredInteractionRequest {
  model: string;
  systemInstruction: string;
  input: MultimodalInputBlock[];
  schema: Record<string, unknown>;
}

export interface StructuredInteractionResult<T> {
  interactionId: string;
  model: string;
  parsed: T;
  inputTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  cachedTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
}

export interface AudioTranscriptionResult {
  interactionId: string;
  model: string;
  transcript: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
}

export interface GeminiGateway {
  runStructuredInteraction<T>(
    request: StructuredInteractionRequest,
  ): Promise<StructuredInteractionResult<T>>;
  transcribeAudio(params: {
    audioBase64: string;
    mimeType: string;
    languageHints?: string[];
  }): Promise<AudioTranscriptionResult>;
}

export class LiveGeminiGateway implements GeminiGateway {
  private readonly aiV1: GoogleGenAI;
  private readonly aiBeta: GoogleGenAI;

  constructor(apiKey?: string) {
    const resolvedKey = apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!resolvedKey) {
      throw new Error("GEMINI_API_KEY (or GOOGLE_API_KEY) is required for live Gemini API calls.");
    }
    this.aiV1 = new GoogleGenAI({ apiKey: resolvedKey });
    this.aiBeta = new GoogleGenAI({
      apiKey: resolvedKey,
      httpOptions: { apiVersion: "v1beta" },
    });
  }

  async runStructuredInteraction<T>(
    request: StructuredInteractionRequest,
  ): Promise<StructuredInteractionResult<T>> {
    const started = Date.now();
    const interaction = await this.aiV1.interactions.create({
      model: request.model,
      system_instruction: request.systemInstruction,
      input: request.input as never,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: request.schema,
      },
    });
    const latencyMs = Date.now() - started;

    const rawText = interaction.output_text ?? "";
    if (!rawText.trim()) {
      throw new Error(`Gemini interaction ${interaction.id} returned empty output_text.`);
    }
    const parsed = JSON.parse(rawText) as T;

    const usage = interaction.usage;
    const inputTokens = usage?.total_input_tokens ?? 0;
    const outputTokens = usage?.total_output_tokens ?? 0;
    const thoughtTokens = usage?.total_thought_tokens ?? 0;
    const cachedTokens = usage?.total_cached_tokens ?? 0;
    const totalTokens = usage?.total_tokens ?? inputTokens + outputTokens;

    return {
      interactionId: interaction.id,
      model: request.model,
      parsed,
      inputTokens,
      outputTokens,
      thoughtTokens,
      cachedTokens,
      totalTokens,
      estimatedCostUsd: estimateCostUsd(request.model, inputTokens, outputTokens),
      latencyMs,
    };
  }

  async transcribeAudio(params: {
    audioBase64: string;
    mimeType: string;
    languageHints?: string[];
  }): Promise<AudioTranscriptionResult> {
    const started = Date.now();
    const model = MODELS.transcribe;

    const interaction = await this.aiBeta.interactions.create({
      model,
      store: false,
      input: [
        {
          type: "audio",
          data: params.audioBase64,
          mime_type: params.mimeType,
        },
      ] as never,
      generation_config: {
        transcription_config: {
          mode: "smart",
          custom_vocabulary: [
            "FlowAI",
            "Amass",
            "Ape Global",
            "LCL",
            "FCL",
            "LTL",
            "FTL",
            "CFS",
            "HBL",
            "MBL",
            "CBM",
            "Incoterms",
            "FOB",
            "CIF",
            "DDP",
            "EXW",
            "Medellín",
            "Santa Cruz de la Sierra",
            "Puerto Cabello",
            "Valparaíso",
          ],
          ...(params.languageHints?.length ? { language_codes: params.languageHints } : {}),
        },
      } as never,
    });
    const latencyMs = Date.now() - started;

    const usage = interaction.usage;
    const inputTokens = usage?.total_input_tokens ?? 0;
    const outputTokens = usage?.total_output_tokens ?? 0;
    const totalTokens = usage?.total_tokens ?? inputTokens + outputTokens;

    return {
      interactionId: interaction.id,
      model,
      transcript: (interaction.output_text ?? "").trim(),
      inputTokens,
      outputTokens,
      totalTokens,
      estimatedCostUsd: estimateCostUsd(model, inputTokens, outputTokens),
      latencyMs,
    };
  }
}
