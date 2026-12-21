# FlowAI Gemini Phase 1 Pilot (Multi-Tenant)

Implements **Phase 1 (Weeks 1–6)** of the Ape Global / FlowAI Google Gemini proposal across all FlowAI tenant workspaces:

1. **Freight Document Intelligence** (`POST /api/gemini/documents/extract`) — Multimodal extraction of Bills of Lading, Commercial Invoices, Packing Lists, Air Waybills, and delivery photos (PDF, JPEG, PNG, WebP) using `gemini-4-hydrogen` via the Gemini Interactions API (`v1`). Returns per-field confidence scores, flags fields below the tenant threshold (`0.85`), and **always queues drafts into `ai_review_queue`**.
2. **Multilingual EN/ES/PT Quote Intake Assistant** (`POST /api/gemini/quote-intake`) — Handles WhatsApp, web, and email messages (text, photos, PDFs, and voice notes via `gemini-transcribe-1` on `v1beta`), enforces immediate `STOP`/`UNSUBSCRIBE`/`PARAR`/`SAIR` opt-outs, asks only for missing fields in the customer's language, guards against invented rates/prices, and **always queues drafts for staff approval**.
3. **Human Review Queue & 50-Approval Graduation Gate** (`GET /api/gemini/review-queue`, `POST /api/gemini/review-queue/:id/decision`) — Strict `tenant_id` isolation, tracks consecutive no-edit approvals toward the 50-approval graduation target, and logs every token/cost/approver entry in `ai_usage_ledger`.

## Quick Start

```bash
cd flowai-gemini-pilot
npm install
npm test
```

To run the HTTP service with live Gemini API calls:

```bash
cp .env.example .env
# Set GEMINI_API_KEY in .env
npm run dev
```

## Matching Xano Backend Files

All matching multi-tenant XanoScript definitions live in the repository root and passed `xano_validate_xanoscript`:

- `tables/ai_usage_ledger.xs`
- `tables/ai_review_queue.xs`
- `tables/ai_tenant_policy.xs`
- `functions/gemini_interactions_call.xs`
- `functions/gemini_extract_freight_document.xs`
- `functions/gemini_quote_intake.xs`
- `apis/gemini_pilot/` (5 multi-tenant authenticated endpoints)
