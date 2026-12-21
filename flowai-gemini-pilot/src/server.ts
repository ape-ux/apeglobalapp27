import http from "node:http";
import { MODELS } from "./config.js";
import { extractFreightDocument } from "./document-intelligence.js";
import { LiveGeminiGateway, type GeminiGateway } from "./gemini-client.js";
import { processQuoteIntake } from "./quote-intake.js";
import type { ReviewStatus } from "./schemas.js";
import { PilotStore } from "./store.js";

async function readJsonBody<T>(req: http.IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;
  const maxBytes = 20 * 1024 * 1024; // 20 MB inline limit for pilot PDFs/images/audio
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new Error("Request body exceeds 20 MB limit.");
    }
    chunks.push(buf);
  }
  const text = Buffer.concat(chunks).toString("utf8").trim();
  return (text ? JSON.parse(text) : {}) as T;
}

function sendJson(res: http.ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(body));
}

export function createPilotRequestHandler(options?: {
  store?: PilotStore;
  gateway?: GeminiGateway;
}): http.RequestListener {
  const store = options?.store ?? new PilotStore(process.env.PILOT_STORE_PATH);
  let gateway = options?.gateway;

  const getGateway = (): GeminiGateway => {
    if (!gateway) {
      gateway = new LiveGeminiGateway();
    }
    return gateway;
  };

  return async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "127.0.0.1"}`);
      const pathname = url.pathname;
      const method = req.method ?? "GET";

      if (method === "GET" && pathname === "/health") {
        return sendJson(res, 200, {
          status: "ok",
          service: "flowai-gemini-pilot",
          models: MODELS,
          liveGeminiConfigured: Boolean(
            options?.gateway || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
          ),
        });
      }

      if (method === "POST" && pathname === "/api/gemini/documents/extract") {
        const body = await readJsonBody<{
          tenant_id: number;
          customer_id?: number;
          shipment_id?: number;
          user_id?: number;
          channel?: "upload" | "whatsapp" | "web" | "email";
          file_name: string;
          mime_type: string;
          file_base64: string;
          file_url?: string;
          notes?: string;
          use_complex_model?: boolean;
        }>(req);

        if (!body.tenant_id || !body.file_name || !body.mime_type || !body.file_base64) {
          return sendJson(res, 400, {
            error: "tenant_id, file_name, mime_type, and file_base64 are required.",
          });
        }

        const result = await extractFreightDocument(store, getGateway(), {
          tenantId: Number(body.tenant_id),
          customerId: body.customer_id,
          shipmentId: body.shipment_id,
          userId: body.user_id,
          channel: body.channel,
          fileName: body.file_name,
          mimeType: body.mime_type,
          fileBase64: body.file_base64,
          fileUrl: body.file_url,
          notes: body.notes,
          useComplexModel: body.use_complex_model,
        });
        return sendJson(res, 201, result);
      }

      if (method === "POST" && pathname === "/api/gemini/quote-intake") {
        const body = await readJsonBody<{
          tenant_id: number;
          customer_id?: number;
          user_id?: number;
          channel?: "whatsapp" | "web" | "email";
          external_contact: string;
          message_text?: string;
          attachment_base64?: string;
          attachment_mime_type?: string;
        }>(req);

        if (!body.tenant_id || !body.external_contact) {
          return sendJson(res, 400, {
            error: "tenant_id and external_contact are required.",
          });
        }

        const result = await processQuoteIntake(store, getGateway(), {
          tenantId: Number(body.tenant_id),
          customerId: body.customer_id,
          userId: body.user_id,
          channel: body.channel ?? "whatsapp",
          externalContact: body.external_contact,
          messageText: body.message_text,
          attachmentBase64: body.attachment_base64,
          attachmentMimeType: body.attachment_mime_type,
        });
        return sendJson(res, result.status === "opted_out" ? 200 : 201, result);
      }

      if (method === "GET" && pathname === "/api/gemini/review-queue") {
        const tenantId = Number(url.searchParams.get("tenant_id"));
        if (!tenantId) {
          return sendJson(res, 400, { error: "tenant_id query parameter is required." });
        }
        const status = (url.searchParams.get("status") as ReviewStatus | null) ?? undefined;
        const feature =
          (url.searchParams.get("feature") as "document_extraction" | "quote_intake" | null) ??
          undefined;
        const items = store.listReviewItems(tenantId, { status, feature });
        return sendJson(res, 200, { tenant_id: tenantId, count: items.length, items });
      }

      const decisionMatch = pathname.match(/^\/api\/gemini\/review-queue\/(\d+)\/decision$/);
      if (method === "POST" && decisionMatch) {
        const reviewId = Number(decisionMatch[1]);
        const body = await readJsonBody<{
          tenant_id: number;
          approver_id: number;
          decision: "approve" | "edit_and_approve" | "reject";
          edited_payload?: Record<string, unknown>;
          edited_reply?: string;
          review_notes?: string;
        }>(req);

        if (!body.tenant_id || !body.approver_id || !body.decision) {
          return sendJson(res, 400, {
            error: "tenant_id, approver_id, and decision are required.",
          });
        }

        const result = store.decideReviewItem({
          tenantId: Number(body.tenant_id),
          reviewId,
          approverId: Number(body.approver_id),
          decision: body.decision,
          editedPayload: body.edited_payload,
          editedReply: body.edited_reply,
          reviewNotes: body.review_notes,
        });
        return sendJson(res, 200, result);
      }

      if (method === "GET" && pathname === "/api/gemini/usage-summary") {
        const tenantId = Number(url.searchParams.get("tenant_id"));
        if (!tenantId) {
          return sendJson(res, 400, { error: "tenant_id query parameter is required." });
        }
        return sendJson(res, 200, store.getUsageSummary(tenantId));
      }

      return sendJson(res, 404, { error: "Not found" });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const status =
        message.includes("not found") ? 404 : message.includes("budget cap") || message.includes("disabled") ? 403 : 400;
      return sendJson(res, status, { error: message });
    }
  };
}

export function createPilotServer(options?: {
  store?: PilotStore;
  gateway?: GeminiGateway;
}): http.Server {
  return http.createServer(createPilotRequestHandler(options));
}

const isDirectRun =
  process.argv[1] && new URL(`file:///${process.argv[1].replace(/\\/g, "/")}`).href === import.meta.url;

if (isDirectRun) {
  const port = Number(process.env.PORT ?? 4310);
  const host = process.env.HOST ?? "127.0.0.1";
  const server = createPilotServer();
  server.listen(port, host, () => {
    console.log(`FlowAI Gemini Pilot listening at http://${host}:${port}`);
  });
}
