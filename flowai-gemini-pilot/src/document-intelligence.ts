import { ALLOWED_DOCUMENT_MIME_TYPES } from "./config.js";
import type { GeminiGateway, MultimodalInputBlock } from "./gemini-client.js";
import {
  CHECKED_DOCUMENT_CONFIDENCE_KEYS,
  DOCUMENT_EXTRACTION_SCHEMA,
  type ExtractedFreightDocument,
} from "./schemas.js";
import type { PilotStore, ReviewQueueItem } from "./store.js";

export interface ExtractFreightDocumentInput {
  tenantId: number;
  customerId?: number;
  shipmentId?: number;
  userId?: number;
  channel?: "upload" | "whatsapp" | "web" | "email";
  fileName: string;
  mimeType: string;
  fileBase64: string;
  fileUrl?: string;
  notes?: string;
  useComplexModel?: boolean;
}

export interface ExtractFreightDocumentResult {
  reviewItem: ReviewQueueItem;
  requiresHumanReview: true;
  confidenceThreshold: number;
  lowConfidenceFields: Array<{ field: string; confidence: number }>;
  usageLedgerId: number;
}

const SYSTEM_INSTRUCTION =
  "You are FlowAI Freight Document Intelligence for Ape Global. Extract structured logistics fields from bills of lading, commercial invoices, packing lists, airway bills, and delivery photos. Return valid JSON matching the schema. Never invent rates, HS codes, weights, dimensions, or dates; set missing fields to null with confidence 0.0.";

export async function extractFreightDocument(
  store: PilotStore,
  gateway: GeminiGateway,
  input: ExtractFreightDocumentInput,
): Promise<ExtractFreightDocumentResult> {
  if (!ALLOWED_DOCUMENT_MIME_TYPES.has(input.mimeType)) {
    throw new Error(
      `Unsupported document MIME type "${input.mimeType}". Accepted: ${[...ALLOWED_DOCUMENT_MIME_TYPES].join(", ")}.`,
    );
  }
  if (!input.fileBase64.trim()) {
    throw new Error("fileBase64 is required for document extraction.");
  }

  const policy = store.assertTenantBudgetAndEnabled(input.tenantId);
  const model = input.useComplexModel ? "gemini-4-neon" : policy.defaultModel;
  const channel = input.channel ?? "upload";

  const mediaBlock: MultimodalInputBlock =
    input.mimeType === "application/pdf"
      ? { type: "document", data: input.fileBase64, mime_type: input.mimeType }
      : { type: "image", data: input.fileBase64, mime_type: input.mimeType };

  const promptParts = [
    `Extract freight paperwork fields from "${input.fileName}".`,
    "Provide honest per-field confidence scores between 0.0 and 1.0.",
    "Flag blurry, cropped, or ambiguous values in warnings.",
  ];
  if (input.notes?.trim()) {
    promptParts.push(`Operator notes: ${input.notes.trim()}`);
  }

  try {
    const aiResult = await gateway.runStructuredInteraction<ExtractedFreightDocument>({
      model,
      systemInstruction: SYSTEM_INSTRUCTION,
      input: [{ type: "text", text: promptParts.join(" ") }, mediaBlock],
      schema: DOCUMENT_EXTRACTION_SCHEMA as unknown as Record<string, unknown>,
    });

    const extracted = aiResult.parsed;
    const lowConfidenceFields = CHECKED_DOCUMENT_CONFIDENCE_KEYS.map((field) => ({
      field,
      confidence: Number(extracted.field_confidences?.[field] ?? 0),
    })).filter((entry) => entry.confidence < policy.docConfidenceThreshold);

    const ledgerRow = store.addUsageLedger({
      tenantId: input.tenantId,
      customerId: input.customerId,
      userId: input.userId,
      feature: "document_extraction",
      channel,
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

    // Guardrail: ALWAYS enqueue in ai_review_queue; never write directly into a booking.
    const reviewItem = store.addReviewItem({
      tenantId: input.tenantId,
      customerId: input.customerId,
      shipmentId: input.shipmentId,
      feature: "document_extraction",
      channel,
      status: "pending_review",
      overallConfidence: Number(extracted.overall_confidence ?? 0),
      lowConfidenceFields,
      missingFields: [],
      extractedPayload: extracted as unknown as Record<string, unknown>,
      sourceFileName: input.fileName,
      sourceMimeType: input.mimeType,
      sourceFileUrl: input.fileUrl,
      modelUsed: aiResult.model,
      usageLedgerId: ledgerRow.id,
    });

    return {
      reviewItem,
      requiresHumanReview: true,
      confidenceThreshold: policy.docConfidenceThreshold,
      lowConfidenceFields,
      usageLedgerId: ledgerRow.id,
    };
  } catch (error) {
    store.addUsageLedger({
      tenantId: input.tenantId,
      customerId: input.customerId,
      userId: input.userId,
      feature: "document_extraction",
      channel,
      model,
      inputTokens: 0,
      outputTokens: 0,
      thoughtTokens: 0,
      cachedTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      latencyMs: 0,
      outcome: "failed",
      errorMessage: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}
