import fs from "node:fs";
import path from "node:path";
import type {
  ChannelName,
  DetectedLanguage,
  FeatureName,
  ReviewStatus,
  UsageOutcome,
} from "./schemas.js";
import { MODELS } from "./config.js";

export interface TenantPolicy {
  tenantId: number;
  isEnabled: boolean;
  monthlyBudgetUsd: number;
  monthSpendUsd: number;
  docConfidenceThreshold: number;
  quoteConfidenceThreshold: number;
  requireHumanApproval: boolean;
  consecutiveNoEditDocApprovals: number;
  consecutiveNoEditQuoteApprovals: number;
  graduationTarget: number;
  defaultModel: string;
  fastModel: string;
  optOutContacts: string[];
  updatedAt: string;
}

export interface UsageLedgerEntry {
  id: number;
  createdAt: string;
  tenantId: number;
  customerId?: number;
  userId?: number;
  feature: FeatureName;
  channel: ChannelName;
  model: string;
  interactionId?: string;
  inputTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  cachedTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
  outcome: UsageOutcome;
  approverId?: number;
  errorMessage?: string;
}

export interface ReviewQueueItem {
  id: number;
  createdAt: string;
  updatedAt: string;
  tenantId: number;
  customerId?: number;
  shipmentId?: number;
  quoteId?: number;
  feature: "document_extraction" | "quote_intake";
  channel: "upload" | "whatsapp" | "web" | "email";
  externalContact?: string;
  detectedLanguage?: DetectedLanguage;
  status: ReviewStatus;
  overallConfidence: number;
  lowConfidenceFields: Array<{ field: string; confidence: number }>;
  missingFields: string[];
  extractedPayload: Record<string, unknown>;
  approvedPayload?: Record<string, unknown>;
  draftReply?: string;
  sourceFileName?: string;
  sourceMimeType?: string;
  sourceFileUrl?: string;
  modelUsed: string;
  usageLedgerId?: number;
  reviewedBy?: number;
  reviewedAt?: string;
  reviewNotes?: string;
  wasEdited: boolean;
}

interface PersistedState {
  nextLedgerId: number;
  nextReviewId: number;
  policies: Record<string, TenantPolicy>;
  ledger: UsageLedgerEntry[];
  reviewQueue: ReviewQueueItem[];
}

export class PilotStore {
  private state: PersistedState;
  private readonly persistPath?: string;

  constructor(persistPath?: string) {
    this.persistPath = persistPath;
    this.state = {
      nextLedgerId: 1,
      nextReviewId: 1,
      policies: {},
      ledger: [],
      reviewQueue: [],
    };
    if (this.persistPath && fs.existsSync(this.persistPath)) {
      const raw = fs.readFileSync(this.persistPath, "utf8");
      this.state = JSON.parse(raw) as PersistedState;
    }
  }

  private save(): void {
    if (!this.persistPath) return;
    fs.mkdirSync(path.dirname(this.persistPath), { recursive: true });
    fs.writeFileSync(this.persistPath, JSON.stringify(this.state, null, 2), "utf8");
  }

  getOrCreatePolicy(tenantId: number): TenantPolicy {
    const key = String(tenantId);
    if (!this.state.policies[key]) {
      this.state.policies[key] = {
        tenantId,
        isEnabled: true,
        monthlyBudgetUsd: 250,
        monthSpendUsd: 0,
        docConfidenceThreshold: 0.85,
        quoteConfidenceThreshold: 0.85,
        requireHumanApproval: true,
        consecutiveNoEditDocApprovals: 0,
        consecutiveNoEditQuoteApprovals: 0,
        graduationTarget: 50,
        defaultModel: MODELS.default,
        fastModel: MODELS.fast,
        optOutContacts: [],
        updatedAt: new Date().toISOString(),
      };
      this.save();
    }
    return this.state.policies[key];
  }

  updatePolicy(tenantId: number, patch: Partial<Omit<TenantPolicy, "tenantId">>): TenantPolicy {
    const current = this.getOrCreatePolicy(tenantId);
    const updated: TenantPolicy = {
      ...current,
      ...patch,
      tenantId,
      updatedAt: new Date().toISOString(),
    };
    this.state.policies[String(tenantId)] = updated;
    this.save();
    return updated;
  }

  assertTenantBudgetAndEnabled(tenantId: number): TenantPolicy {
    const policy = this.getOrCreatePolicy(tenantId);
    if (!policy.isEnabled) {
      throw new Error(`Gemini AI is disabled for tenant ${tenantId}.`);
    }
    if (policy.monthSpendUsd >= policy.monthlyBudgetUsd) {
      throw new Error(
        `Monthly Gemini AI budget cap ($${policy.monthlyBudgetUsd.toFixed(2)}) reached for tenant ${tenantId}.`,
      );
    }
    return policy;
  }

  recordOptOut(tenantId: number, contact: string): TenantPolicy {
    const policy = this.getOrCreatePolicy(tenantId);
    const normalized = contact.trim().toLowerCase();
    if (!policy.optOutContacts.includes(normalized)) {
      policy.optOutContacts.push(normalized);
      policy.updatedAt = new Date().toISOString();
      this.save();
    }
    return policy;
  }

  isOptedOut(tenantId: number, contact: string): boolean {
    const policy = this.getOrCreatePolicy(tenantId);
    return policy.optOutContacts.includes(contact.trim().toLowerCase());
  }

  addUsageLedger(entry: Omit<UsageLedgerEntry, "id" | "createdAt">): UsageLedgerEntry {
    const record: UsageLedgerEntry = {
      ...entry,
      id: this.state.nextLedgerId++,
      createdAt: new Date().toISOString(),
    };
    this.state.ledger.push(record);

    if (record.estimatedCostUsd > 0) {
      const policy = this.getOrCreatePolicy(record.tenantId);
      policy.monthSpendUsd = Number((policy.monthSpendUsd + record.estimatedCostUsd).toFixed(6));
      policy.updatedAt = new Date().toISOString();
    }
    this.save();
    return record;
  }

  addReviewItem(
    item: Omit<ReviewQueueItem, "id" | "createdAt" | "updatedAt" | "wasEdited">,
  ): ReviewQueueItem {
    const now = new Date().toISOString();
    const record: ReviewQueueItem = {
      ...item,
      id: this.state.nextReviewId++,
      createdAt: now,
      updatedAt: now,
      wasEdited: false,
    };
    this.state.reviewQueue.push(record);
    this.save();
    return record;
  }

  listReviewItems(
    tenantId: number,
    filters?: { status?: ReviewStatus; feature?: "document_extraction" | "quote_intake" },
  ): ReviewQueueItem[] {
    return this.state.reviewQueue
      .filter((item) => {
        if (item.tenantId !== tenantId) return false;
        if (filters?.status && item.status !== filters.status) return false;
        if (filters?.feature && item.feature !== filters.feature) return false;
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  decideReviewItem(params: {
    tenantId: number;
    reviewId: number;
    approverId: number;
    decision: "approve" | "edit_and_approve" | "reject";
    editedPayload?: Record<string, unknown>;
    editedReply?: string;
    reviewNotes?: string;
  }): { item: ReviewQueueItem; policy: TenantPolicy } {
    const item = this.state.reviewQueue.find(
      (r) => r.id === params.reviewId && r.tenantId === params.tenantId,
    );
    if (!item) {
      throw new Error(`Review queue item ${params.reviewId} not found for tenant ${params.tenantId}.`);
    }
    if (item.status !== "pending_review") {
      throw new Error(`Review queue item ${params.reviewId} is already ${item.status}.`);
    }

    const now = new Date().toISOString();
    if (params.decision === "approve") {
      item.status = "approved";
      item.approvedPayload = item.extractedPayload;
      item.wasEdited = false;
    } else if (params.decision === "edit_and_approve") {
      item.status = "edited_and_approved";
      item.approvedPayload = params.editedPayload ?? item.extractedPayload;
      if (params.editedReply !== undefined) {
        item.draftReply = params.editedReply;
      }
      item.wasEdited = true;
    } else {
      item.status = "rejected";
      item.wasEdited = false;
    }

    item.reviewedBy = params.approverId;
    item.reviewedAt = now;
    item.reviewNotes = params.reviewNotes;
    item.updatedAt = now;

    if (item.usageLedgerId) {
      const ledgerRow = this.state.ledger.find(
        (l) => l.id === item.usageLedgerId && l.tenantId === params.tenantId,
      );
      if (ledgerRow) {
        ledgerRow.outcome = item.status;
        ledgerRow.approverId = params.approverId;
      }
    }

    const policy = this.getOrCreatePolicy(params.tenantId);
    if (item.feature === "document_extraction") {
      policy.consecutiveNoEditDocApprovals =
        item.status === "approved" ? policy.consecutiveNoEditDocApprovals + 1 : 0;
    } else {
      policy.consecutiveNoEditQuoteApprovals =
        item.status === "approved" ? policy.consecutiveNoEditQuoteApprovals + 1 : 0;
    }
    policy.updatedAt = now;

    this.save();
    return { item, policy };
  }

  getUsageSummary(tenantId: number): {
    tenantId: number;
    policy: TenantPolicy;
    totals: {
      requests: number;
      inputTokens: number;
      outputTokens: number;
      totalTokens: number;
      estimatedCostUsd: number;
      approvedNoEdit: number;
      editedAndApproved: number;
      rejected: number;
      pendingReview: number;
    };
    recentLedger: UsageLedgerEntry[];
  } {
    const policy = this.getOrCreatePolicy(tenantId);
    const tenantLedger = this.state.ledger
      .filter((l) => l.tenantId === tenantId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const totals = tenantLedger.reduce(
      (acc, row) => {
        acc.requests += 1;
        acc.inputTokens += row.inputTokens;
        acc.outputTokens += row.outputTokens;
        acc.totalTokens += row.totalTokens;
        acc.estimatedCostUsd = Number((acc.estimatedCostUsd + row.estimatedCostUsd).toFixed(6));
        if (row.outcome === "approved") acc.approvedNoEdit += 1;
        if (row.outcome === "edited_and_approved") acc.editedAndApproved += 1;
        if (row.outcome === "rejected") acc.rejected += 1;
        if (row.outcome === "queued_for_review") acc.pendingReview += 1;
        return acc;
      },
      {
        requests: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        estimatedCostUsd: 0,
        approvedNoEdit: 0,
        editedAndApproved: 0,
        rejected: 0,
        pendingReview: 0,
      },
    );

    return {
      tenantId,
      policy,
      totals,
      recentLedger: tenantLedger.slice(0, 50),
    };
  }
}
