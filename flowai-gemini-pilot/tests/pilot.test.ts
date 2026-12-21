import assert from "node:assert/strict";
import type http from "node:http";
import { Readable } from "node:stream";
import test from "node:test";
import { extractFreightDocument } from "../src/document-intelligence.js";
import type {
  AudioTranscriptionResult,
  GeminiGateway,
  StructuredInteractionRequest,
  StructuredInteractionResult,
} from "../src/gemini-client.js";
import { processQuoteIntake } from "../src/quote-intake.js";
import type { ExtractedFreightDocument, QuoteIntakeExtraction } from "../src/schemas.js";
import { createPilotRequestHandler } from "../src/server.js";
import { PilotStore } from "../src/store.js";

class MockGeminiGateway implements GeminiGateway {
  public lastRequest?: StructuredInteractionRequest;
  public nextResult: unknown;
  public nextTranscript = "Hola, necesito cotizar 4 pallets de café desde Medellín a Miami, 1200 kg.";

  async runStructuredInteraction<T>(
    request: StructuredInteractionRequest,
  ): Promise<StructuredInteractionResult<T>> {
    this.lastRequest = request;
    return {
      interactionId: "int_mock_001",
      model: request.model,
      parsed: this.nextResult as T,
      inputTokens: 1200,
      outputTokens: 320,
      thoughtTokens: 0,
      cachedTokens: 0,
      totalTokens: 1520,
      estimatedCostUsd: 0.00124,
      latencyMs: 420,
    };
  }

  async transcribeAudio(): Promise<AudioTranscriptionResult> {
    return {
      interactionId: "int_tx_001",
      model: "gemini-transcribe-1",
      transcript: this.nextTranscript,
      inputTokens: 600,
      outputTokens: 80,
      totalTokens: 680,
      estimatedCostUsd: 0.000228,
      latencyMs: 310,
    };
  }
}

test("Document intelligence extracts BOL fields, flags low-confidence fields, and queues for human review", async () => {
  const store = new PilotStore();
  const gateway = new MockGeminiGateway();
  const mockDoc: ExtractedFreightDocument = {
    document_type: "bill_of_lading",
    document_number: "BOL-MIA-2026-901",
    hbl_number: "HBL99281",
    mbl_number: "MBL44120",
    shipper_name: "Andes Roasters SAS",
    shipper_address: "Medellín, Colombia",
    consignee_name: "Atlantic Coffee Imports LLC",
    consignee_address: "Miami, FL 33166",
    origin_port: "Cartagena",
    destination_port: "Miami",
    incoterms: "FOB",
    commodity: "Roasted coffee beans",
    hs_codes: ["0901.21"],
    pieces: 12,
    gross_weight_kg: 4850,
    volume_cbm: 14.2,
    dimensions_summary: "12 Euro pallets",
    ship_date: "2026-12-18",
    eta_date: "2026-12-24",
    is_hazardous: false,
    overall_confidence: 0.91,
    field_confidences: {
      document_number: 0.98,
      shipper_name: 0.96,
      consignee_name: 0.95,
      origin_port: 0.94,
      destination_port: 0.97,
      commodity: 0.93,
      hs_codes: 0.62,
      pieces: 0.97,
      gross_weight_kg: 0.95,
      volume_cbm: 0.78,
      ship_date: 0.92,
    },
    warnings: ["HS code smudge in bottom-right table"],
  };
  gateway.nextResult = mockDoc;

  const result = await extractFreightDocument(store, gateway, {
    tenantId: 10,
    customerId: 401,
    userId: 7,
    fileName: "bol_andes.pdf",
    mimeType: "application/pdf",
    fileBase64: Buffer.from("%PDF-1.4 fake").toString("base64"),
  });

  assert.equal(result.requiresHumanReview, true);
  assert.equal(result.reviewItem.status, "pending_review");
  assert.equal(result.reviewItem.tenantId, 10);
  assert.deepEqual(
    result.lowConfidenceFields.map((f) => f.field),
    ["hs_codes", "volume_cbm"],
  );
  assert.equal(gateway.lastRequest?.model, "gemini-4-hydrogen");
  assert.equal(gateway.lastRequest?.input[1]?.type, "document");
});

test("Multilingual quote intake handles Spanish voice note, asks only missing fields, and flags hallucinated prices", async () => {
  const store = new PilotStore();
  const gateway = new MockGeminiGateway();
  const mockIntake: QuoteIntakeExtraction = {
    detected_language: "es",
    intent: "quote_request",
    origin: "Medellín",
    destination: "Miami",
    freight_mode: "air",
    service_type: "door-to-airport",
    commodity: "Café",
    weight_kg: 1200,
    volume_cbm: null,
    pieces: 4,
    dimensions_summary: null,
    incoterms: null,
    is_hazardous: false,
    ready_for_pricing: false,
    missing_fields: ["dimensions_summary", "incoterms"],
    overall_confidence: 0.93,
    draft_reply:
      "Gracias por escribir a Ape Global. Para preparar su cotización de Medellín a Miami (4 pallets, 1200 kg), ¿podría confirmarnos las medidas de los pallets y el Incoterm?",
    audio_transcript: null,
  };
  gateway.nextResult = mockIntake;

  const result = await processQuoteIntake(store, gateway, {
    tenantId: 10,
    channel: "whatsapp",
    externalContact: "+573001112233",
    attachmentBase64: Buffer.from("OggS-fake-voice").toString("base64"),
    attachmentMimeType: "audio/ogg",
  });

  assert.equal(result.status, "pending_review");
  assert.equal(result.priceHallucinationFlagged, false);
  assert.equal(result.reviewItem.detectedLanguage, "es");
  assert.deepEqual(result.reviewItem.missingFields, ["dimensions_summary", "incoterms"]);
  assert.equal(
    (result.reviewItem.extractedPayload as { audio_transcript: string }).audio_transcript,
    gateway.nextTranscript,
  );

  // Price hallucination guardrail test
  gateway.nextResult = {
    ...mockIntake,
    draft_reply: "Your estimated rate is $1,450 USD.",
  };
  const flagged = await processQuoteIntake(store, gateway, {
    tenantId: 10,
    channel: "web",
    externalContact: "buyer@example.com",
    messageText: "Need air quote Miami to São Paulo",
  });
  assert.equal(flagged.status, "pending_review");
  assert.equal(flagged.priceHallucinationFlagged, true);
  assert.ok(flagged.reviewItem.lowConfidenceFields.some((f) => f.field === "draft_reply_price_guardrail"));
});

test("STOP / PARAR opt-out blocks outreach immediately without calling Gemini", async () => {
  const store = new PilotStore();
  const gateway = new MockGeminiGateway();

  const res1 = await processQuoteIntake(store, gateway, {
    tenantId: 22,
    channel: "whatsapp",
    externalContact: "+5511999990000",
    messageText: "PARAR",
  });
  assert.equal(res1.status, "opted_out");
  assert.equal(res1.optOutSaved, true);
  assert.equal(gateway.lastRequest, undefined);

  const res2 = await processQuoteIntake(store, gateway, {
    tenantId: 22,
    channel: "whatsapp",
    externalContact: "+5511999990000",
    messageText: "Preciso de uma cotação",
  });
  assert.equal(res2.status, "opted_out");
  assert.equal(gateway.lastRequest, undefined);
});

test("Strict multi-tenant isolation, monthly budget cap, and 50-approval graduation counter", async () => {
  const store = new PilotStore();
  const gateway = new MockGeminiGateway();
  gateway.nextResult = {
    detected_language: "pt",
    intent: "quote_request",
    origin: "São Paulo",
    destination: "Buenos Aires",
    freight_mode: "ocean_lcl",
    service_type: "CFS-CFS",
    commodity: "Autopeças",
    weight_kg: 850,
    volume_cbm: 3.1,
    pieces: 2,
    dimensions_summary: "2 pallets 120x100x130cm",
    incoterms: "FOB",
    is_hazardous: false,
    ready_for_pricing: true,
    missing_fields: [],
    overall_confidence: 0.96,
    draft_reply: "Recebemos os dados da sua carga de São Paulo para Buenos Aires. Nossa equipe enviará a cotação em breve.",
    audio_transcript: null,
  };

  const t1 = await processQuoteIntake(store, gateway, {
    tenantId: 1,
    channel: "whatsapp",
    externalContact: "+5511988887777",
    messageText: "Cotação São Paulo para Buenos Aires 2 pallets 850kg",
  });
  assert.equal(t1.status, "pending_review");

  // Tenant 2 must NEVER see or approve Tenant 1's item
  assert.equal(store.listReviewItems(2).length, 0);
  assert.throws(
    () =>
      store.decideReviewItem({
        tenantId: 2,
        reviewId: t1.reviewItem.id,
        approverId: 99,
        decision: "approve",
      }),
    /not found for tenant 2/,
  );

  // Clean approval increments no-edit graduation streak
  const approved = store.decideReviewItem({
    tenantId: 1,
    reviewId: t1.reviewItem.id,
    approverId: 5,
    decision: "approve",
  });
  assert.equal(approved.policy.consecutiveNoEditQuoteApprovals, 1);

  // Edited approval resets graduation streak to 0
  const t1Second = await processQuoteIntake(store, gateway, {
    tenantId: 1,
    channel: "web",
    externalContact: "ops@client.com",
    messageText: "Another quote request",
  });
  assert.equal(t1Second.status, "pending_review");
  const edited = store.decideReviewItem({
    tenantId: 1,
    reviewId: t1Second.reviewItem.id,
    approverId: 5,
    decision: "edit_and_approve",
    editedReply: "Adjusted reply text",
  });
  assert.equal(edited.policy.consecutiveNoEditQuoteApprovals, 0);

  // Monthly budget cap blocks calls when reached
  store.updatePolicy(1, { monthlyBudgetUsd: 0.001 });
  await assert.rejects(
    () =>
      processQuoteIntake(store, gateway, {
        tenantId: 1,
        channel: "web",
        externalContact: "ops@client.com",
        messageText: "Over budget request",
      }),
    /budget cap/,
  );
});

async function invokeHandler(
  handler: http.RequestListener,
  method: string,
  url: string,
  body?: unknown,
): Promise<{ status: number; json: Record<string, any> }> {
  const payload = body !== undefined ? JSON.stringify(body) : "";
  const req = Readable.from(payload ? [Buffer.from(payload)] : []) as unknown as http.IncomingMessage;
  req.method = method;
  req.url = url;
  req.headers = { host: "127.0.0.1", "content-type": "application/json" };

  let statusCode = 200;
  let rawBody = "";
  const res = {
    writeHead(code: number) {
      statusCode = code;
      return this;
    },
    end(chunk?: string | Buffer) {
      if (chunk) rawBody += chunk.toString();
      return this;
    },
  } as unknown as http.ServerResponse;

  await handler(req, res);
  return { status: statusCode, json: rawBody ? JSON.parse(rawBody) : {} };
}

test("HTTP handler exposes multi-tenant extract, intake, review queue, decision, and usage summary endpoints", async () => {
  const store = new PilotStore();
  const gateway = new MockGeminiGateway();
  gateway.nextResult = {
    detected_language: "en",
    intent: "quote_request",
    origin: "Miami",
    destination: "Santa Cruz de la Sierra",
    freight_mode: "air",
    service_type: "door-to-airport",
    commodity: "Medical sensors",
    weight_kg: 180,
    volume_cbm: 0.9,
    pieces: 3,
    dimensions_summary: "3 cartons",
    incoterms: "CIP",
    is_hazardous: false,
    ready_for_pricing: true,
    missing_fields: [],
    overall_confidence: 0.94,
    draft_reply:
      "Thanks for reaching out to Ape Global. Our team has your Miami to Santa Cruz de la Sierra air freight details and will follow up with rates shortly.",
    audio_transcript: null,
  };

  const handler = createPilotRequestHandler({ store, gateway });

  const health = await invokeHandler(handler, "GET", "/health");
  assert.equal(health.status, 200);
  assert.equal(health.json.status, "ok");

  const intake = await invokeHandler(handler, "POST", "/api/gemini/quote-intake", {
    tenant_id: 50,
    channel: "web",
    external_contact: "logistics@bolivia.bo",
    message_text: "Need air quote Miami to Santa Cruz de la Sierra, 3 cartons 180kg CIP",
  });
  assert.equal(intake.status, 201);

  const queue = await invokeHandler(
    handler,
    "GET",
    "/api/gemini/review-queue?tenant_id=50&status=pending_review",
  );
  assert.equal(queue.status, 200);
  assert.equal(queue.json.count, 1);

  const decision = await invokeHandler(
    handler,
    "POST",
    `/api/gemini/review-queue/${intake.json.reviewItem.id}/decision`,
    {
      tenant_id: 50,
      approver_id: 12,
      decision: "approve",
    },
  );
  assert.equal(decision.status, 200);

  const usage = await invokeHandler(handler, "GET", "/api/gemini/usage-summary?tenant_id=50");
  assert.equal(usage.status, 200);
  assert.equal(usage.json.totals.approvedNoEdit, 1);
  assert.equal(usage.json.policy.consecutiveNoEditQuoteApprovals, 1);

  const missing = await invokeHandler(handler, "GET", "/api/gemini/does-not-exist");
  assert.equal(missing.status, 404);
});
