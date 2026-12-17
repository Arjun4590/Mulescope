import { useState, useRef, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import cytoscape from "cytoscape";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  useDesk,
  Account,
  Risk,
  Profile,
  Panel,
  Metrics,
  cash,
  time,
  Select,
  Field,
  update,
} from "./ui";
import { sum, linked } from "./engines";
import type { Tx } from "./model";
export function Monitor({ account }: { account?: string }) {
  const { d } = useDesk(),
    r = d.intel,
    [params] = useSearchParams();
  const [search, set] = useState(""),
    [min, minSet] = useState(0),
    [chosen, pick] = useState(""),
    [mode, filter] = useState("All");
  const q = search || params.get("q") || "";
  const score = (t: Tx) => Math.max(r.direct[t.from], r.direct[t.to]);
  const data = (account ? linked(d.transactions, account) : d.transactions)
    .filter(
      (t) =>
        score(t) >= min &&
        [t.from, t.to, t.channel, t.id]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()) &&
        (mode === "All" || t.channel === mode),
    )
    .reverse();
  const columns: ColumnDef<Tx>[] = [
    {
      header: "Transfer",
      accessorKey: "id",
      cell: (x) => (
        <button onClick={() => pick(x.row.original.id)}>
          {x.row.original.id}
        </button>
      ),
    },
    { header: "Time", accessorKey: "at", cell: (x) => time(x.row.original.at) },
    ...(["from", "to"] as const).map((k) => ({
      header: k === "from" ? "Sender" : "Receiver",
      accessorKey: k,
      cell: (x: { row: { original: Tx } }) => (
        <Account id={x.row.original[k]} />
      ),
    })),
    {
      header: "Amount",
      accessorKey: "value",
      cell: (x) => cash(x.row.original.value),
    },
    { header: "Rail", accessorKey: "channel" },
    {
      header: "Endpoint risk",
      accessorFn: score,
      cell: (x) => <Risk n={score(x.row.original)} />,
    },
  ];
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    autoResetPageIndex: false,
  });
  const t = data.find((t) => t.id === chosen);
  return (
    <Panel title={"Recorded transfers · " + data.length}>
      <div className="tools">
        <input
          placeholder="Search transfers"
          value={search}
          onChange={(e) => {
            set(e.target.value);
            table.firstPage();
          }}
        />
        <Select
          label="Rail"
          value={mode}
          options={["All", "IMPS", "NEFT", "UPI"]}
          on={(x) => {
            filter(x);
            table.firstPage();
          }}
        />
        <Field
          label="Min risk"
          value={min}
          max={100}
          on={(x) => {
            minSet(x);
            table.firstPage();
          }}
        />
        {params.has("q") && (
          <Link to="/transactions">Clear transfer filter</Link>
        )}
      </div>
      {t && (
        <section>
          <button onClick={() => pick("")}>Close ×</button> <b>{t.id}</b> ·
          Posted · {d.balances[t.to] === null ? "External exit" : "Internal"} ·
          Visible {time(t.known)} UTC
          <p>
            Evidence {t.id} ·{" "}
            {d.cases
              .filter((f) => f.evidence.includes(t.id))
              .map((f) => (
                <Link key={f.id} to={"/cases/" + f.id}>
                  {f.id}{" "}
                </Link>
              ))}
          </p>
          <div className="grid2">
            {[t.from, t.to].map((id) => (
              <div key={id}>
                <Profile id={id} />
              </div>
            ))}
          </div>
        </section>
      )}
      <table>
        <thead>
          {table.getHeaderGroups().map((h) => (
            <tr key={h.id}>
              {h.headers.map((x) => (
                <th
                  key={x.id}
                  onClick={x.column.getToggleSortingHandler()}
                  style={{ cursor: "pointer" }}
                >
                  {String(x.column.columnDef.header)}{" "}
                  {x.column.getIsSorted() === "desc"
                    ? "↓"
                    : x.column.getIsSorted()
                      ? "↑"
                      : "↕"}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((c) => (
                <td key={c.id}>
                  {flexRender(c.column.columnDef.cell, c.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tools">
        <button
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          Previous
        </button>
        {data.length
          ? table.getState().pagination.pageIndex +
            1 +
            " / " +
            table.getPageCount()
          : "No matching transfers"}
        <button
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          Next
        </button>
      </div>
    </Panel>
  );
}
export function NetworkView() {
  const { d, focus } = useDesk(),
    r = d.intel,
    ref = useRef<HTMLDivElement>(null),
    cy = useRef<cytoscape.Core | null>(null);
  const [layout, set] = useState("breadthfirst"),
    [min, setMin] = useState(0),
    [risk, setRisk] = useState(0),
    [pattern, setPattern] = useState("All"),
    [wide, expand] = useState(true);
  const [find, search] = useState("");
  const group = r.community[focus],
    members = Object.keys(r.community).filter((k) => r.community[k] === group);
  const nodes = (wide ? members : [focus, ...r.peers[focus]]).filter(
    (k) =>
      k === focus ||
      (r.direct[k] >= risk && (pattern === "All" || r.factors[k][pattern])),
  );
  const transfers = d.transactions.filter(
    (t) =>
      nodes.includes(t.from) && nodes.includes(t.to) && t.value >= min * 100,
  );
  const edges = new Map<string, Tx[]>();
  for (const t of transfers) {
    const k = t.from + t.to;
    edges.set(k, [...(edges.get(k) || []), t]);
  }
  useEffect(() => {
    const path = r.paths[focus].path;
    const graph = (cy.current = cytoscape({
      container: ref.current!,
      elements: [
        ...nodes.map((id) => ({
          data: {
            id,
            color:
              id === focus
                ? "#38bdf8"
                : r.direct[id] >= 50
                  ? "#fb775d"
                  : r.direct[id] >= 25
                    ? "#fbbf24"
                    : "#46c6aa",
          },
        })),
        ...[...edges.values()].map((ts) => ({
          data: {
            source: ts[0].from,
            target: ts[0].to,
            label: cash(sum(ts.map((t) => t.value))) + " ×" + ts.length,
            color:
              path.includes(ts[0].from) && path.includes(ts[0].to)
                ? "#c4a3ff"
                : "#53728f",
          },
        })),
      ],
      layout: { name: layout },
      style: [
        {
          selector: "node",
          style: {
            label: "data(id)",
            color: "#e2eeff",
            "background-color": "data(color)",
            "font-size": 12,
            "text-margin-y": -6,
          },
        },
        {
          selector: "edge",
          style: {
            label: "data(label)",
            "line-color": "data(color)",
            "target-arrow-shape": "triangle",
            "target-arrow-color": "data(color)",
            "curve-style": "bezier",
            width: 2,
            "font-size": 10,
            color: "#c3d5eb",
            "text-background-opacity": 1,
            "text-background-color": "#151e2e",
          },
        },
      ],
    }));
    graph.on("tap", "node", (e) => update({ focus: e.target.id() }));
    return () => {
      graph.destroy();
    };
  }, [d, focus, wide, layout, min, risk, pattern]);
  return (
    <>
      <div className="tools">
        <input
          placeholder="Search node"
          value={find}
          onChange={(e) => {
            search(e.target.value);
            const a = d.accounts.find(
              (a) => a.id === e.target.value.toUpperCase(),
            );
            if (a) update({ focus: a.id });
          }}
        />
        <Select
          label="Account"
          options={d.accounts.map((a) => a.id)}
          value={focus}
          on={(focus) => update({ focus })}
        />
        <Select
          label="Community"
          options={[...new Set(Object.values(r.community))]}
          value={group}
          on={(v) =>
            update({
              focus: Object.keys(r.community).find((k) => r.community[k] === v),
            })
          }
        />
        <Select
          label="Pattern"
          options={[
            "All",
            ...new Set(Object.values(r.factors).flatMap(Object.keys)),
          ]}
          value={pattern}
          on={setPattern}
        />
        <Field label="Min ₹" value={min} on={setMin} />
        <Field label="Min risk" value={risk} on={setRisk} max={100} />
        <Select
          label="Layout"
          options={["breadthfirst", "circle", "grid", "cose"]}
          value={layout}
          on={set}
        />
        <button onClick={() => expand(!wide)}>
          {wide ? "One hop" : "Expand community"}
        </button>
        <button
          onClick={() => {
            const a = document.createElement("a");
            a.href = cy.current!.png({ bg: "#151e2e", full: true });
            a.download = group + ".png";
            a.click();
          }}
        >
          Export PNG
        </button>
      </div>
      <div className="graph">
        <Panel title={group + " · Directed movement"}>
          <small>
            Selected cyan · High red · Moderate amber · Low green · Context
            purple
          </small>
          <div ref={ref} style={{ height: 430 }} />
          <p>
            {nodes.length} nodes · {transfers.length} transfers ·{" "}
            {cash(sum(transfers.map((t) => t.value)))} · Density{" "}
            {(
              edges.size / Math.max(1, nodes.length * (nodes.length - 1))
            ).toFixed(2)}
          </p>
          {nodes.map((id) => (
            <button key={id} onClick={() => update({ focus: id })}>
              {id} <Risk n={r.direct[id]} />
            </button>
          ))}
        </Panel>
        <Panel title="Evidence inspector">
          <Profile id={focus} />
          <History compact id={focus} />
        </Panel>
      </div>
    </>
  );
}
export function Accounts({ id }: { id?: string }) {
  const { d, save } = useDesk(),
    [search, set] = useState(""),
    nav = useNavigate();
  const a = d.accounts.find((a) => a.id === id);
  if (!id)
    return (
      <Panel title="Account directory">
        <input
          placeholder="Filter accounts"
          value={search}
          onChange={(e) => set(e.target.value)}
        />
        {d.accounts
          .filter((a) =>
            (a.name + a.id).toLowerCase().includes(search.toLowerCase()),
          )
          .map((a) => (
            <p key={a.id}>
              <Account id={a.id} /> · {a.name} ·{" "}
              <Risk n={d.intel.direct[a.id]} />
            </p>
          ))}
      </Panel>
    );
  if (!a) return <p>Account unavailable</p>;
  const ts = linked(d.transactions, id);
  return (
    <>
      <Metrics
        items={{
          Opening: cash(a.opening),
          Observed: cash(d.balances[id]),
          Inbound: cash(sum(ts.filter((t) => t.to === id).map((t) => t.value))),
          Outbound: cash(
            sum(ts.filter((t) => t.from === id).map((t) => t.value)),
          ),
        }}
      />
      <div className="grid2">
        <Panel title="Behavioral evidence">
          <Profile id={id} />
        </Panel>
        <Panel title="Connected accounts">
          {d.intel.peers[id].map((k) => (
            <p key={k}>
              <Account id={k} /> · <Risk n={d.intel.direct[k]} />
            </p>
          ))}
          <div className="tools">
            <button
              onClick={() => {
                update({ focus: id });
                nav("/network");
              }}
            >
              Investigate network
            </button>
            <button
              disabled={!ts.length}
              onClick={async () => {
                const key = "C" + Date.now();
                if (
                  !(await save({
                    id: key,
                    version: 0,
                    kind: "Create",
                    value: id,
                  }))
                )
                  return;
                nav("/cases/" + key);
              }}
            >
              Create case
            </button>
          </div>
        </Panel>
      </div>
      <AccountActions key={id} id={id} />
      <History id={id} />
      <Monitor account={id} />
    </>
  );
}

import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { money, request } from "./api";
import { Chart, useAnalysis } from "./Studio";
const historySchema = z.array(
  z.object({
    time: z.iso.datetime(),
    direct: money,
    contextual: money,
    inbound: money,
    outbound: money,
    members: z.array(z.string()),
  }),
);
export function History({
  id,
  compact = false,
}: {
  id: string;
  compact?: boolean;
}) {
  const { snapshot, query } = useDesk();
  const q = useQuery({
    queryKey: ["history", snapshot, id],
    queryFn: async () =>
      (
        await request(
          "/accounts/" + id + "/risk-history" + query,
          historySchema,
        )
      ).data,
  });
  if (!q.data)
    return q.isError ? (
      <button onClick={() => q.refetch()}>Retry history</button>
    ) : (
      <p>Loading history…</p>
    );
  const points = q.data;
  if (compact)
    return (
      <details>
        <summary>Membership changes</summary>
        {points.map((x, i) => (
          <p key={x.time}>
            {time(x.time)} · {x.members.length} members ·{" "}
            {x.members
              .filter((k) => !points[i - 1]?.members.includes(k))
              .join(", ")}
          </p>
        ))}
      </details>
    );
  return (
    <Panel title="Behavior over time · cumulative INR and risk">
      <Chart
        option={{
          tooltip: { trigger: "axis" },
          legend: { textStyle: { color: "#a8bad1" } },
          xAxis: { type: "category", data: points.map((p) => time(p.time)) },
          yAxis: [{ type: "value", max: 100 }, { type: "value" }],
          series: [
            { type: "line", name: "Direct", data: points.map((p) => p.direct) },
            {
              type: "line",
              name: "Contextual",
              data: points.map((p) => p.contextual),
            },
            {
              type: "bar",
              name: "Inbound",
              yAxisIndex: 1,
              data: points.map((p) => p.inbound / 100),
            },
            {
              type: "bar",
              name: "Outbound",
              yAxisIndex: 1,
              data: points.map((p) => p.outbound / 100),
            },
          ],
        }}
      />
    </Panel>
  );
}
function AccountActions({ id }: { id: string }) {
  const { d, save } = useDesk(),
    { analysis, incident } = useAnalysis();
  const [file, choose] = useState(""),
    [tx, select] = useState("");
  const ts = linked(d.transactions, id),
    f = d.cases.find((f) => f.id === file);
  const held = analysis.data?.trace.held.find((h) => h.id === id);
  return (
    <Panel title="Incident attribution & evidence">
      <p>
        {incident?.id || "No selected report"} ·{" "}
        {held ? cash(held.value) : "No observed holding for this incident"} ·{" "}
        {d.balances[id] === null ? "External" : "Internal account"}
      </p>
      {held && (
        <Link to="/intervention-studio">
          Review intervention alternatives →
        </Link>
      )}
      <div className="tools">
        <Select
          label="Transfer"
          value={tx}
          options={["", ...ts.map((t) => t.id)]}
          on={select}
        />
        <Select
          label="Case"
          value={file}
          options={["", ...d.cases.map((c) => c.id)]}
          on={choose}
        />
        <button
          disabled={
            !f || !ts.some((t) => t.id === tx) || f.evidence.includes(tx)
          }
          onClick={() =>
            f &&
            save({ id: f.id, version: f.version, kind: "Attach", value: tx })
          }
        >
          Attach evidence
        </button>
      </div>
    </Panel>
  );
}
