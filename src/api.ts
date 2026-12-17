import { z } from "zod";
export const routes = {
  "/": "Command Center",
  "/transactions": "Transaction Monitor",
  "/network": "Network Explorer",
  "/accounts": "Account Intelligence",
  "/fund-tracer": "Golden-Hour Tracer",
  "/investigation-studio": "Investigation Budget",
  "/intervention-studio": "Intervention Studio",
  "/cases": "Case Management",
  "/communities": "Communities",
  "/model-lab": "Model Laboratory",
  "/reports": "Reports",
  "/audit": "Governance & Audit",
  "/settings": "Settings",
};
export const live = import.meta.env.VITE_API_MODE === "live",
  base = import.meta.env.VITE_API_BASE_URL || "/api/v1";
export const money = z.int().nonnegative();
export const context = z.object({
  scenarioId: z.string(),
  snapshotId: z.string(),
  observedAt: z.iso.datetime(),
  datasetVersion: z.string(),
  policyVersion: z.string(),
  modelVersion: z.string(),
});
export const failure = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    requestId: z.string(),
  }),
});
export const envelope = <T extends z.ZodType>(data: T) =>
  z.object({
    data,
    meta: z.object({
      requestId: z.string(),
      analysisContext: context,
      total: z.int().optional(),
      page: z.int().optional(),
      pageSize: z.int().optional(),
    }),
  });
export const job = <T extends z.ZodType>(result: T) =>
  z.object({
    jobId: z.string(),
    status: z.enum(["queued", "running", "completed", "failed", "cancelled"]),
    progress: z.number().min(0).max(100),
    context,
    result: result.optional(),
    error: failure.optional(),
  });
export async function request<T extends z.ZodType>(
  path: string,
  schema: T,
  body?: unknown,
  key = crypto.randomUUID(),
) {
  const r = await fetch(
    base + path,
    body === undefined
      ? {}
      : {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": key,
          },
          body: JSON.stringify(body),
        },
  );
  const json = await r.json();
  if (!r.ok) throw Error(failure.parse(json).error.message);
  return envelope(schema).parse(json);
}
