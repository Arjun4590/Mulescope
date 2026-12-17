import Dexie, { type Table } from "dexie";
import { http, HttpResponse } from "msw";
import { setupWorker } from "msw/browser";
import { base } from "./api";
import { seed, observe } from "./data";
import { inputs, action, type Event, clock, type Data } from "./model";
import { apply } from "./workflow";
import { intelligence } from "./engines";
import { job } from "./api";
import { result, stamp, scenarios } from "./model";
import type { z } from "zod";
type Job = z.infer<ReturnType<typeof job<typeof result>>>;
const jobs = new Map<string, Job>();
const db = new Dexie("MuleScope");
db.version(1).stores({ records: "", events: "", keys: "" });
const records: Table<Data, string> = db.table("records");
export async function start() {
  if (!(await records.get("seed-3"))) await records.put(seed(), "seed-3");
  const compute = new Worker(new URL("./analysis.worker.ts", import.meta.url), {
    type: "module",
  });
  compute.onmessage = ({ data }) => {
    const task = jobs.get(data.jobId);
    if (!task) return;
    const parsed = result.safeParse(data.result);
    jobs.set(
      task.jobId,
      parsed.success
        ? { ...task, status: "completed", progress: 100, result: parsed.data }
        : {
            ...task,
            status: "failed",
            error: {
              error: {
                code: "INVALID",
                message: data.error || "Invalid result",
                requestId: task.jobId,
              },
            },
          },
    );
  };
  const worker = setupWorker(
    http.all(base + "/*", async ({ request }) => {
      const url = new URL(request.url),
        path = url.pathname.slice(base.length);
      const requestId = crypto.randomUUID();
      const error = (message: string, status = 400) =>
        HttpResponse.json(
          { error: { code: "HTTP_" + status, message, requestId } },
          { status },
        );
      const parsed = clock.safeParse({
        minute: Number(url.searchParams.get("minute") ?? 162),
        scenario: Number(url.searchParams.get("scenario") ?? 0),
      });
      if (!parsed.success) return error("Invalid observation");
      const c = parsed.data;
      const canonical = (await records.get("seed-3"))!;
      const { data, context } = observe(canonical, c);
      const events: Event[] = await db.table("events").toArray();
      for (const e of events) if (e.at <= context.observedAt) apply(data, e);
      const visible = events.filter((e) => e.at <= context.observedAt);
      context.snapshotId += "-" + visible.length;
      const ok = (data: unknown) =>
        HttpResponse.json({
          data,
          meta: { requestId, analysisContext: context },
        });
      if (request.method === "POST" && path === "/simulation/step") {
        const next = canonical.transactions
          .map((t) => t.known)
          .filter((t) => t > context.observedAt)
          .sort()[0];
        return ok({
          ...c,
          minute: next
            ? (Date.parse(next) - Date.parse(stamp(0))) / 60000
            : 180,
        });
      }
      if (request.method === "POST" && path === "/simulation/reset") {
        await db.transaction("rw", db.tables, async () => {
          await db.table("events").clear();
          await db.table("keys").clear();
          await records.put(seed(), "seed-3");
        });
        jobs.clear();
        return ok(true);
      }
      if (request.method === "POST" && path === "/cases") {
        const key = request.headers.get("Idempotency-Key");
        const a = action.safeParse(await request.json().catch(() => null));
        if (!key || !a.success) return error("Invalid mutation");
        return db.transaction(
          "rw",
          db.table("events"),
          db.table("keys"),
          async () => {
            const keys = db.table("keys"),
              log = db.table("events");
            const prev = await keys.get(key);
            if (prev)
              return JSON.stringify(prev) === JSON.stringify(a.data)
                ? ok(true)
                : error("Key conflict", 409);
            if (
              (await log.count()) !== events.length ||
              events.some((e) => e.at > context.observedAt)
            )
              return error("Return to latest observation before editing", 409);
            const e = {
              ...a.data,
              seq: events.length + 1,
              at: context.observedAt,
            };
            try {
              apply(data, e);
            } catch (err) {
              return error(String(err), 409);
            }
            await log.add(e, e.seq);
            await keys.add(a.data, key);
            return ok(true);
          },
        );
      }
      if (
        request.method === "POST" &&
        [
          "/fund-traces",
          "/investigation/optimization-runs",
          "/intervention/optimization-runs",
          "/graph/analysis-runs",
        ].includes(path)
      ) {
        const p = inputs.safeParse(await request.json().catch(() => null));
        if (!p.success) return error("Invalid parameters");
        const jobId = crypto.randomUUID();
        const task: Job = { jobId, context, status: "queued", progress: 0 };
        jobs.set(jobId, task);
        compute.postMessage({ ledger: data, params: p.data, jobId });
        if (jobs.size > 100) jobs.delete(jobs.keys().next().value!);
        return ok(task);
      }
      if (request.method === "GET") {
        const task = jobs.get(path.split("/").at(-1)!);
        if (task)
          return task.context.snapshotId === context.snapshotId
            ? ok(task)
            : error("Stale analysis", 409);

        if (path === "/graph/snapshot")
          return ok({ ...data, events: visible, intel: intelligence(data) });
        const history = path.match(/^[/]accounts[/]([^/]+)[/]risk-history$/);
        if (history) {
          const id = history[1];
          if (!data.accounts.some((a) => a.id === id))
            return error("Unknown account", 404);
          const points = [
            ...new Set([
              0,
              ...data.transactions
                .filter((t) => [t.from, t.to].includes(id))
                .map(
                  (t) => (Date.parse(t.known) - Date.parse(stamp(0))) / 60000,
                ),
              c.minute,
            ]),
          ].sort((a, b) => a - b);
          return ok(
            points
              .filter(
                (_, i) =>
                  i % Math.ceil(points.length / 10) === 0 ||
                  i === points.length - 1,
              )
              .map((minute) => {
                const d = observe(canonical, { ...c, minute }).data;
                const r = intelligence(d);
                const ts = d.transactions.filter(
                  (t) => t.to === id || t.from === id,
                );
                return {
                  time: stamp(minute),
                  direct: r.direct[id],
                  contextual: r.paths[id].score,
                  members: Object.keys(r.community).filter(
                    (k) => r.community[k] === r.community[id],
                  ),
                  inbound: ts
                    .filter((t) => t.to === id)
                    .reduce((v, t) => v + t.value, 0),
                  outbound: ts
                    .filter((t) => t.from === id)
                    .reduce((v, t) => v + t.value, 0),
                };
              }),
          );
        }
        if (path === "/simulation/state") return ok(c);
        if (path === "/system/status")
          return ok({ mode: "mock", datasetVersion: context.datasetVersion });
        if (path === "/users/me") return ok({ role: "Analyst", demo: true });
        if (path === "/simulation/scenarios") return ok(scenarios);
        if (path === "/investigators") return ok(data.analysts);
        if (path === "/investigation/candidates")
          return ok(
            data.cases.filter(
              (f) =>
                ![
                  "Closed",
                  "Dismissed",
                  "Recommendation review",
                  "Escalated",
                ].includes(f.status),
            ),
          );
        if (path === "/audit/events") return ok(visible);
        if (path.startsWith("/audit/events/")) {
          const e = visible.find((e) => String(e.seq) === path.split("/")[3]);
          return e ? ok(e) : error("Unknown event", 404);
        }
        const [, resource, id, part] = path.split("/");
        if (resource === "accounts" && id && part) {
          const account = data.accounts.find((a) => a.id === id);
          if (!account) return error("Unknown account", 404);
          if (part === "transactions")
            return ok(
              data.transactions.filter((t) => t.to === id || t.from === id),
            );
          if (part === "cases")
            return ok(data.cases.filter((f) => f.account === id));
          const r = intelligence(data);
          if (part === "risk")
            return ok({ direct: r.direct[id], contextual: r.paths[id] });
          if (part === "explanations") return ok(r.factors[id]);
          if (part === "behavior")
            return ok({
              opening: account.opening,
              observed: data.balances[id],
              peers: r.peers[id],
            });
        }
        if (
          resource === "transactions" &&
          id &&
          part === "evidence" &&
          data.transactions.some((t) => t.id === id)
        )
          return ok(data.cases.filter((f) => f.evidence.includes(id)));
        if (resource === "cases" && id && part) {
          const f = data.cases.find((f) => f.id === id);
          if (!f) return error("Unknown case", 404);
          if (part === "timeline") return ok(f.history);
          if (part === "evidence")
            return ok(
              data.transactions.filter((t) => f.evidence.includes(t.id)),
            );
          if (part === "related")
            return ok(
              data.cases.filter(
                (g) =>
                  g !== f && g.evidence.some((e) => f.evidence.includes(e)),
              ),
            );
          if (part === "notes")
            return ok(visible.filter((e) => e.id === id && e.kind === "Note"));
        }
        if (
          resource === "graph" &&
          part &&
          data.accounts.some((a) => a.id === part)
        ) {
          const r = intelligence(data);
          if (id === "neighborhood") return ok(r.peers[part]);
          if (id === "propagation") return ok(r.paths[part]);
        }
        if (path === "/graph/communities" || resource === "communities") {
          const r = intelligence(data);
          const groups = [...new Set(Object.values(r.community))].map(
            (key) => ({
              id: key,
              members: Object.keys(r.community).filter(
                (k) => r.community[k] === key,
              ),
            }),
          );
          if (!id || resource === "graph") return ok(groups);
          const g = groups.find((g) => g.id === id);
          if (!g) return error("Unknown community", 404);
          if (!part) return ok(g);
          if (part === "members") return ok(g.members);
          if (part === "evidence")
            return ok(
              data.transactions.filter(
                (t) => g.members.includes(t.to) && g.members.includes(t.from),
              ),
            );
        }
        const lists: Record<string, { id: string }[]> = {
          accounts: data.accounts,
          transactions: data.transactions,
          incidents: data.incidents,
          cases: data.cases,
          evidence: data.transactions,
        };
        if (Object.hasOwn(lists, resource) && !part) {
          const items = lists[resource];
          if (id) {
            const item = items.find((x) => x.id === id);
            return item ? ok(item) : error("Unknown identifier", 404);
          }
          const query = url.searchParams;
          const term = (query.get("q") || "").toLowerCase();
          const matches = items.filter((x) =>
            Object.values(x).join(" ").toLowerCase().includes(term),
          );
          const page = Number(query.get("page") ?? 1),
            pageSize = Number(
              query.get("pageSize") ?? Math.max(1, items.length),
            );
          if (![page, pageSize].every((n) => Number.isSafeInteger(n) && n > 0))
            return error("Invalid pagination");
          const sort = query.get("sort");
          if (sort && matches.length) {
            if (!Object.hasOwn(matches[0], sort)) return error("Invalid sort");
            matches.sort((a, b) =>
              String(Reflect.get(a, sort)).localeCompare(
                String(Reflect.get(b, sort)),
                "en",
                { numeric: true },
              ),
            );
            if (query.get("order") === "desc") matches.reverse();
          }
          return HttpResponse.json({
            data: matches.slice((page - 1) * pageSize, page * pageSize),
            meta: {
              requestId,
              analysisContext: context,
              total: matches.length,
              page,
              pageSize,
            },
          });
        }
      }
      return error("Resource unavailable", 404);
    }),
  );
  await worker.start();
}
