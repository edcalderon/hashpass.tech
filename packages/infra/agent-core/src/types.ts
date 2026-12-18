export type Evidence = {source: string; status: "ok" | "not_configured" | "unavailable" | "demo"; coverage?: string; items?: unknown[]};
export type ModelSummary = {source: "inference"; status: "ok" | "not_configured" | "approval_required" | "unavailable"; model?: string; content?: string};
