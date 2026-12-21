export type FeatureName =
  | "document_extraction"
  | "quote_intake"
  | "voice_transcription"
  | "ops_copilot"
  | "email_triage"
  | "analytics_narration";

export type ChannelName = "upload" | "whatsapp" | "web" | "email" | "api";

export type ReviewStatus =
  | "pending_review"
  | "approved"
  | "edited_and_approved"
  | "rejected"
  | "expired";

export type UsageOutcome =
  | "queued_for_review"
  | "approved"
  | "edited_and_approved"
  | "rejected"
  | "failed"
  | "opt_out_blocked";

export type DetectedLanguage = "en" | "es" | "pt" | "other";

export interface ExtractedFreightDocument {
  document_type:
    | "bill_of_lading"
    | "commercial_invoice"
    | "packing_list"
    | "air_waybill"
    | "delivery_receipt"
    | "other";
  document_number: string | null;
  hbl_number: string | null;
  mbl_number: string | null;
  shipper_name: string | null;
  shipper_address: string | null;
  consignee_name: string | null;
  consignee_address: string | null;
  origin_port: string | null;
  destination_port: string | null;
  incoterms: string | null;
  commodity: string | null;
  hs_codes: string[];
  pieces: number | null;
  gross_weight_kg: number | null;
  volume_cbm: number | null;
  dimensions_summary: string | null;
  ship_date: string | null;
  eta_date: string | null;
  is_hazardous: boolean;
  overall_confidence: number;
  field_confidences: Record<string, number>;
  warnings: string[];
}

export interface QuoteIntakeExtraction {
  detected_language: DetectedLanguage;
  intent: "quote_request" | "tracking_inquiry" | "document_submission" | "general_question";
  origin: string | null;
  destination: string | null;
  freight_mode:
    | "ocean_lcl"
    | "ocean_fcl"
    | "air"
    | "trucking_ltl"
    | "trucking_ftl"
    | "drayage"
    | null;
  service_type: string | null;
  commodity: string | null;
  weight_kg: number | null;
  volume_cbm: number | null;
  pieces: number | null;
  dimensions_summary: string | null;
  incoterms: string | null;
  is_hazardous: boolean;
  ready_for_pricing: boolean;
  missing_fields: string[];
  overall_confidence: number;
  draft_reply: string;
  audio_transcript: string | null;
}

export const DOCUMENT_EXTRACTION_SCHEMA = {
  type: "object",
  properties: {
    document_type: {
      type: "string",
      enum: [
        "bill_of_lading",
        "commercial_invoice",
        "packing_list",
        "air_waybill",
        "delivery_receipt",
        "other",
      ],
    },
    document_number: { type: ["string", "null"] },
    hbl_number: { type: ["string", "null"] },
    mbl_number: { type: ["string", "null"] },
    shipper_name: { type: ["string", "null"] },
    shipper_address: { type: ["string", "null"] },
    consignee_name: { type: ["string", "null"] },
    consignee_address: { type: ["string", "null"] },
    origin_port: { type: ["string", "null"] },
    destination_port: { type: ["string", "null"] },
    incoterms: { type: ["string", "null"] },
    commodity: { type: ["string", "null"] },
    hs_codes: { type: "array", items: { type: "string" } },
    pieces: { type: ["integer", "null"] },
    gross_weight_kg: { type: ["number", "null"] },
    volume_cbm: { type: ["number", "null"] },
    dimensions_summary: { type: ["string", "null"] },
    ship_date: { type: ["string", "null"] },
    eta_date: { type: ["string", "null"] },
    is_hazardous: { type: "boolean" },
    overall_confidence: { type: "number" },
    field_confidences: {
      type: "object",
      properties: {
        document_number: { type: "number" },
        shipper_name: { type: "number" },
        consignee_name: { type: "number" },
        origin_port: { type: "number" },
        destination_port: { type: "number" },
        commodity: { type: "number" },
        hs_codes: { type: "number" },
        pieces: { type: "number" },
        gross_weight_kg: { type: "number" },
        volume_cbm: { type: "number" },
        ship_date: { type: "number" },
      },
    },
    warnings: { type: "array", items: { type: "string" } },
  },
  required: [
    "document_type",
    "is_hazardous",
    "overall_confidence",
    "field_confidences",
    "warnings",
  ],
} as const;

export const QUOTE_INTAKE_SCHEMA = {
  type: "object",
  properties: {
    detected_language: { type: "string", enum: ["en", "es", "pt", "other"] },
    intent: {
      type: "string",
      enum: ["quote_request", "tracking_inquiry", "document_submission", "general_question"],
    },
    origin: { type: ["string", "null"] },
    destination: { type: ["string", "null"] },
    freight_mode: {
      type: ["string", "null"],
      enum: ["ocean_lcl", "ocean_fcl", "air", "trucking_ltl", "trucking_ftl", "drayage", null],
    },
    service_type: { type: ["string", "null"] },
    commodity: { type: ["string", "null"] },
    weight_kg: { type: ["number", "null"] },
    volume_cbm: { type: ["number", "null"] },
    pieces: { type: ["integer", "null"] },
    dimensions_summary: { type: ["string", "null"] },
    incoterms: { type: ["string", "null"] },
    is_hazardous: { type: "boolean" },
    ready_for_pricing: { type: "boolean" },
    missing_fields: { type: "array", items: { type: "string" } },
    overall_confidence: { type: "number" },
    draft_reply: { type: "string" },
    audio_transcript: { type: ["string", "null"] },
  },
  required: [
    "detected_language",
    "intent",
    "is_hazardous",
    "ready_for_pricing",
    "missing_fields",
    "overall_confidence",
    "draft_reply",
  ],
} as const;

export const CHECKED_DOCUMENT_CONFIDENCE_KEYS = [
  "document_number",
  "shipper_name",
  "consignee_name",
  "origin_port",
  "destination_port",
  "commodity",
  "hs_codes",
  "pieces",
  "gross_weight_kg",
  "volume_cbm",
  "ship_date",
] as const;
