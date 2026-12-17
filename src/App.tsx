import { Communities, Laboratory, Reports, Audit, Settings } from "./Support";
import { Command, Cases } from "./Command";
import { Studio } from "./Studio";
import { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ScanLine,
  Network,
  LayoutDashboard,
  Radio,
  Users,
  Route,
  Scale,
  ShieldCheck,
  Folder,
  PanelLeft,
  Bell,
  Play,
  Pause,
  StepForward,
  RotateCcw,
  Search,
} from "lucide-react";
import { z } from "zod";
import { live, request, routes } from "./api";
import { scenarios, stamp, graph, clock } from "./model";
import { useClock, update, Workspace, Select } from "./ui";
import { Monitor, Accounts, NetworkView } from "./Explore";
const icons = [
  LayoutDashboard,
  Radio,
  Network,
  Users,
  Route,
  Scale,
  ShieldCheck,
  Folder,
  Network,
  ScanLine,
  Folder,
  ShieldCheck,
  PanelLeft,
];
export default function App() {
  const { scenario, minute, playing, speed, focus } = useClock();
  const { pathname } = useLocation(),
    nav = useNavigate(),
    client = useQueryClient();
  const path = "/" + pathname.split("/")[1],
    detail = pathname.split("/")[2];
  const [compact, setCompact] = useState(false),
    [search, setSearch] = useState(""),
    [alerts, setAlerts] = useState(false),
    [message, setMessage] = useState("");
  const query = "?minute=" + minute + "&scenario=" + scenario;
  const q = useQuery({
    queryKey: ["graph", query],
    queryFn: () => request("/graph/snapshot" + query, graph),
    retry: false,
    placeholderData: (x) =>
      x?.meta.analysisContext.scenarioId === scenarios[scenario] &&
      x.meta.analysisContext.observedAt <= stamp(minute)
        ? x
        : undefined,
  });
  const d = q.data?.data,
    context = q.data?.meta.analysisContext;
  useEffect(() => {
    if (!playing || q.isFetching) return;
    if (minute >= 180) {
      update({ playing: false });
      return;
    }
    const t = setTimeout(
      () => update({ minute: Math.min(180, Math.floor(minute) + 1) }),
      1200 / speed,
    );
    return () => clearTimeout(t);
  }, [minute, playing, speed, q.isFetching]);
  const selected = focus || "AC" + (1002 + scenario * 8);
  function change(i: number) {
    update({
      scenario: i,
      minute: [162, 42, 72, 102, 132][i],
      focus: "",
      playing: false,
    });
    nav("/");
  }
  return (
    <div className={"app " + (compact ? "compact" : "")}>
      <aside>
        <h1>
          <ScanLine size={28} />
          <span>MuleScope</span>
        </h1>
        <small>INVESTIGATION</small>
        {Object.entries(routes).map(([url, label], i) => {
          const Icon = icons[i];
          return (
            <NavLink key={url} title={label} to={url}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          );
        })}
        <footer>
          <span>
            Analyst · Demo
            <br />
          </span>
          <b>
            {live ? "Live" : "Synthetic"} ·{" "}
            {q.isError ? "Offline" : d ? "Connected" : "Loading"}
          </b>
        </footer>
      </aside>
      <div className="work">
        <header>
          <button title="Toggle sidebar" onClick={() => setCompact(!compact)}>
            <PanelLeft />
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const s = search.trim().toUpperCase();
              if (!s || !d) return;
              const a = d.accounts.find(
                (a) => a.id === s || a.name.toUpperCase().includes(s),
              );
              if (a) nav("/accounts/" + a.id);
              else if (d.cases.some((f) => f.id === s)) nav("/cases/" + s);
              else if (d.transactions.some((t) => t.id === s))
                nav("/transactions?q=" + s);
              else setMessage("No visible match");
              setSearch("");
            }}
          >
            <Search size={16} />
            <input
              placeholder="Find account, case or transfer"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          <Select
            label="Scenario"
            value={scenarios[scenario]}
            options={scenarios}
            on={(s) => change(scenarios.indexOf(s))}
          />
          <button title="Notifications" onClick={() => setAlerts(!alerts)}>
            <Bell />
            {d?.incidents.length}
          </button>
          <button
            title="Reset demo data"
            onClick={async () => {
              if (confirm("Erase all demo changes?")) {
                try {
                  await request("/simulation/reset", z.boolean(), {});
                  client.clear();
                  change(0);
                  location.assign("/");
                } catch {
                  setMessage("Reset failed");
                }
              }
            }}
          >
            <RotateCcw /> Reset
          </button>
        </header>
        {alerts && (
          <section>
            {d?.incidents.map((i) => (
              <button
                key={i.id}
                onClick={() => {
                  change(scenarios.indexOf(i.title));
                  setAlerts(false);
                  nav("/fund-tracer");
                }}
              >
                {i.id} · {i.title}
              </button>
            ))}
            {!d?.incidents.length && "No reports yet"}
          </section>
        )}
        <div className="strip">
          <b>18 Mar 2026 · {stamp(minute).slice(11, 19)} UTC</b>
          <input
            aria-label="Observation"
            type="range"
            min="0"
            max="180"
            value={minute}
            onChange={(e) =>
              update({ minute: +e.target.value, playing: false })
            }
          />
          <button
            title="Replay"
            onClick={() =>
              update({ playing: !playing, minute: minute === 180 ? 0 : minute })
            }
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            title="Step"
            disabled={minute === 180 || q.isFetching}
            onClick={async () => {
              update({ playing: false });
              try {
                const step = await request(
                  "/simulation/step" + query,
                  clock,
                  {},
                );
                update(step.data);
              } catch {
                setMessage("Step failed");
              }
            }}
          >
            <StepForward />
          </button>
          <Select
            label=""
            options={["1×", "2×", "4×"]}
            value={speed + "×"}
            on={(x) => update({ speed: parseInt(x) })}
          />
        </div>
        <main>
          <div className="row">
            <h1>{routes[path as keyof typeof routes] || "Unknown route"}</h1>
            <small>
              {q.isFetching ? "Updating observation…" : context?.snapshotId}
            </small>
          </div>
          {message && (
            <button onClick={() => setMessage("")}>{message} ×</button>
          )}
          {q.isError ? (
            <button onClick={() => q.refetch()}>API unavailable · Retry</button>
          ) : (
            d &&
            context && (
              <Workspace.Provider
                value={{
                  d,
                  query,
                  snapshot: context.snapshotId,
                  focus: selected,
                  save: async (a) => {
                    try {
                      await request("/cases" + query, z.boolean(), a);
                      await client.invalidateQueries({ queryKey: ["graph"] });
                      setMessage("Case updated");
                      return true;
                    } catch (e) {
                      setMessage(String(e));
                      return false;
                    }
                  },
                }}
              >
                <fieldset disabled={q.isPlaceholderData}>
                  {path === "/communities" && <Communities />}
                  {path === "/model-lab" && <Laboratory />}
                  {path === "/reports" && <Reports />}
                  {path === "/audit" && <Audit />}
                  {path === "/settings" && <Settings />}
                  {path === "/" && <Command />}
                  {path === "/cases" && <Cases key={detail} id={detail} />}
                  {/studio$|fund-tracer$/.test(path) && <Studio path={path} />}
                  {path === "/transactions" && <Monitor />}
                  {path === "/network" && <NetworkView />}
                  {path === "/accounts" && <Accounts id={detail} />}
                </fieldset>
              </Workspace.Provider>
            )
          )}
        </main>
      </div>
    </div>
  );
}
