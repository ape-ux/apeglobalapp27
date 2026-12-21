import {
  ALLOWED_AUDIO_MIME_TYPES,
  ALLOWED_DOCUMENT_MIME_TYPES,
  AMERICAS_GATEWAYS,
  OPT_OUT_KEYWORDS,
} from "./config.js";
import type { GeminiGateway, MultimodalInputBlock } from "./gemini-client.js";
import { QUOTE_INTAKE_SCHEMA, type QuoteIntakeExtraction } from "./schemas.js";
import type { PilotStore, ReviewQueueItem } from "./store.js";

export interface QuoteIntakeInput {
  tenantId: number;
  customerId?: number;
  userId?: number;
  channel: "whatsapp" | "web" | "email";
  externalContact: string;
  messageText?: string;
  attachmentBase64?: string;
  attachmentMimeType?: string;
}

export type QuoteIntakeResult =
  | {
      status: "opted_out";
      optOutSaved: boolean;
      message: string;
    }
  | {
      status: "pending_review";
      requiresHumanReview: true;
      reviewItem: ReviewQueueItem;
      priceHallucinationFlagged: boolean;
      usageLedgerId: number;
    };

const SYSTEM_INSTRUCTION = `You are FlowAI Quote Intake Assistant for Ape Global across the Americas (${AMERICAS_GATEWAYS.join(", ")}).
Rules:
1. Detect the customer's language (en, es, or pt) and write draft_reply in that exact language.
2. Extract origin, destination, freight_mode, commodity, weight_kg, volume_cbm, pieces, dimensions_summary, incoterms, and is_hazardous.
3. Ask ONLY for missing required fields needed to prepare a quote (origin, destination, mode/service, commodity, weight or dimensions).
4. NEVER invent or quote prices, dollar amounts, carrier rates, transit guarantees, or booking confirmations. All drafts go to a human specialist for approval before sending.`;

const PRICE_HALLUCINATION_PATTERN = /(\$\s?\d|\bUSD\s?\d|\bR\$\s?\d|\bEUR\s?\d|\b\d+(?:,\d{3})*(?:\.\d{2})?\s?(?:dollars|usd|reais)\b)/i;

export async function processQuoteIntake(
  store: PilotStore,
  gateway: GeminiGateway,
  input: QuoteIntakeInput,
): Promise<QuoteIntakeResult> {
  const normalizedMsg = (input.messageText ?? "").trim().toUpperCase();

  // 1. Explicit opt-out or previously opted-out contact — block before invoking Gemini.
  if (OPT_OUT_KEYWORDS.has(normalizedMsg) || store.isOptedOut(input.tenantId, input.externalContact)) {
    const optOutSaved = OPT_OUT_KEYWORDS.has(normalizedMsg);
    if (optOutSaved) {
      store.recordOptOut(input.tenantId, input.externalContact);
    }
    store.addUsageLedger({
      tenantId: input.tenantId,
      customerId: input.customerId,
      userId: input.userId,
      feature: "quote_intake",
      channel: input.channel,
      model: "none",
      inputTokens: 0,
      outputTokens: 0,
      thoughtTokens: 0,
      cachedTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      latencyMs: 0,
      outcome: "opt_out_blocked",
    });
    return {
      status: "opted_out",
      optOutSaved,
      message: "Contact opted out. No AI-drafted or automated messages will be queued.",
    };
  }

  const policy = store.assertTenantBudgetAndEnabled(input.tenantId);

  let audioTranscript: string | null = null;
  const inputBlocks: MultimodalInputBlock[] = [];

  // 2. If a WhatsApp/web voice note is attached, transcribe it cleanly with gemini-transcribe-1 first.
  if (input.attachmentBase64 && input.attachmentMimeType) {
    if (ALLOWED_AUDIO_MIME_TYPES.has(input.attachmentMimeType)) {
      const tx = await gateway.transcribeAudio({
        audioBase64: input.attachmentBase64,
        mimeType: input.attachmentMimeType,
        languageHints: ["en-US", "es-419", "pt-BR"],
      });
      audioTranscript = tx.transcript;
      store.addUsageLedger({
        tenantId: input.tenantId,
        customerId: input.customerId,
        userId: input.userId,
        feature: "voice_transcription",
        channel: input.channel,
        model: tx.model,
        interactionId: tx.interactionId,
        inputTokens: tx.inputTokens,
        outputTokens: tx.outputTokens,
        thoughtTokens: 0,
        cachedTokens: 0,
        totalTokens: tx.totalTokens,
        estimatedCostUsd: tx.estimatedCostUsd,
        latencyMs: tx.latencyMs,
        outcome: "queued_for_review",
      });
    } else if (ALLOWED_DOCUMENT_MIME_TYPES.has(input.attachmentMimeType)) {
      const blockType = input.attachmentMimeType === "application/pdf" ? "document" : "image";
      inputBlocks.push({
        type: blockType,
        data: input.attachmentBase64,
        mime_type: input.attachmentMimeType,
      });
    } else {
      throw new Error(`Unsupported attachment MIME type "${input.attachmentMimeType}".`);
    }
  }

  const promptSections = [
    `Channel: ${input.channel}`,
    `Contact: ${input.externalContact}`,
  ];
  if (input.messageText?.trim()) {
    promptSections.push(`Customer message:\n${input.messageText.trim()}`);
  }
  if (audioTranscript) {
    promptSections.push(`Voice note transcript:\n${audioTranscript}`);
  }

  if (!input.messageText?.trim() && !audioTranscript && inputBlocks.length === 0) {
    throw new Error("Provide messageText or a supported image, PDF, or audio attachment.");
  }

  const fullBlocks: MultimodalInputBlock[] = [
    { type: "text", text: promptSections.join("\n\n") },
    ...inputBlocks,
  ];

  const aiResult = await gateway.runStructuredInteraction<QuoteIntakeExtraction>({
    model: policy.defaultModel,
    systemInstruction: SYSTEM_INSTRUCTION,
    input: fullBlocks,
    schema: QUOTE_INTAKE_SCHEMA as unknown as Record<string, unknown>,
  });

  const extracted: QuoteIntakeExtraction = {
    ...aiResult.parsed,
    audio_transcript: audioTranscript ?? aiResult.parsed.audio_transcript ?? null,
  };

  // 3. Anti-price-hallucination guardrail: flag if draft_reply ever contains currency/rate figures.
  const priceHallucinationFlagged = PRICE_HALLUCINATION_PATTERN.test(extracted.draft_reply);
  const lowConfidenceFields: Array<{ field: string; confidence: number }> = [];
  if (extracted.overall_confidence < policy.quoteConfidenceThreshold) {
    lowConfidenceFields.push({
      field: "overall_confidence",
      confidence: extracted.overall_confidence,
    });
  }
  if (priceHallucinationFlagged) {
    lowConfidenceFields.push({
      field: "draft_reply_price_guardrail",
      confidence: 0,
    });
  }

  const ledgerRow = store.addUsageLedger({
    tenantId: input.tenantId,
    customerId: input.customerId,
    userId: input.userId,
    feature: "quote_intake",
    channel: input.channel,
    model: aiResult.model,
    interactionId: aiResult.interactionId,
    inputTokens: aiResult.inputTokens,
    outputTokens: aiResult.outputTokens,
    thoughtTokens: aiResult.thoughtTokens,
    cachedTokens: aiResult.cachedTokens,
    totalTokens: aiResult.totalTokens,
    estimatedCostUsd: aiResult.estimatedCostUsd,
    latencyMs: aiResult.latencyMs,
    outcome: "queued_for_review",
  });

  const reviewItem = store.addReviewItem({
    tenantId: input.tenantId,
    customerId: input.customerId,
    feature: "quote_intake",
    channel: input.channel,
    externalContact: input.externalContact,
    detectedLanguage: extracted.detected_language,
    status: "pending_review",
    overallConfidence: Number(extracted.overall_confidence ?? 0),
    lowConfidenceFields,
    missingFields: extracted.missing_fields ?? [],
    extractedPayload: extracted as unknown as Record<string, unknown>,
    draftReply: extracted.draft_reply,
    sourceMimeType: input.attachmentMimeType,
    modelUsed: aiResult.model,
    usageLedgerId: ledgerRow.id,
  });

  return {
    status: "pending_review",
    requiresHumanReview: true,
    reviewItem,
    priceHallucinationFlagged,
    usageLedgerId: ledgerRow.id,
  };
}
