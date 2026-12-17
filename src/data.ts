import { type Data, type Tx, type Clock, stamp, scenarios } from "./model";
export function seed(s = 402): Data {
  const rand = (n: number) =>
    Math.floor(
      ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32) * n,
    );
  const key = (i: number) => "AC" + (1001 + i);
  const accounts = Array.from({ length: 202 }, (_, i) => ({
    id: key(i),
    name:
      i >= 200
        ? "External " + i
        : ["Asha", "Dev", "Ira", "Neel", "Mira", "Ravi", "Sam", "Tara"][
            rand(8)
          ] +
          " " +
          (i + 101),
    opening:
      i >= 200
        ? null
        : i < 40 && [1, 2, 3, 4, 7].includes(i % 8)
          ? 0
          : 50000000,
  }));
  const transactions: Tx[] = [];
  function add(i: number, j: number, v: number, m: number, delay = 0) {
    const id = "TX" + (10001 + transactions.length);
    transactions.push({
      id,
      from: key(i),
      to: key(j),
      value: v * 100,
      at: stamp(m),
      known: stamp(m + delay),
      channel: ["UPI", "IMPS", "NEFT"][rand(3)],
    });
    return id;
  }
  for (let k = 0; k < 2200; k++) {
    const a = rand(160),
      b = ((a + 1 + rand(4)) % 5) + 5 * Math.floor(a / 5);
    add(40 + a, 40 + b, 50 + rand(2400), rand(180));
  }
  const incidents = scenarios.map((title, i) => {
    const a = i * 8,
      m = [150, 30, 60, 90, 120][i];
    const tx = add(a, a + 1, 100000, m);
    add(a + 1, a + 2, 65000, m + 1);
    add(a + 1, a + 3, 25000, m + 2);
    add(a + 2, a + 4, 40000, m + 3);
    add(a + 4, 200, 25000, m + 4);
    add(a + 3, a + 1, 5000, m + 5);
    add(a + 5, a + 1, 2000, m + 6);
    add(a + 6, a + 1, 3000, m + 7);
    add(a + 1, a + 7, 4000, m + 8);
    add(a + 7, a + 4, 1000, m + 9, 2);
    return { id: "IR" + (401 + i), title, tx, known: stamp(m + 3) };
  });
  // Additional distinguishing motifs appear after the shared initial incident.
  add(11, 12, 9000, 36);
  add(12, 9, 8000, 37);
  add(9, 11, 7000, 38);
  add(21, 17, 9000, 62);
  add(22, 17, 8000, 63);
  add(17, 23, 6000, 64);
  add(23, 201, 5000, 65);
  add(28, 27, 10000, 95);
  add(27, 26, 9000, 96);
  add(26, 31, 8000, 97);
  add(31, 201, 6000, 98);
  add(37, 38, 6000, 119);
  add(38, 39, 5000, 121);
  add(39, 35, 3000, 130);
  // Break availability ties without exposing the next event in a snapshot.
  const occupied = new Set<number>();
  for (const t of [
    ...transactions.slice(2200),
    ...transactions.slice(0, 2200),
  ]) {
    let ms = Date.parse(t.known);
    while (occupied.has(ms)) ms += 1000;
    occupied.add(ms);
    if (t.known === t.at) t.at = new Date(ms).toISOString();
    t.known = new Date(ms).toISOString();
  }
  transactions.sort((a, b) => a.at.localeCompare(b.at));
  const cases: Data["cases"] = incidents.flatMap((incident, i) =>
    [
      [30, 72, 91],
      [20, 58, 87],
      [45, 83, 94],
      [15, 44, 79],
      [10, 33, 72],
    ].map(([minutes, utility, risk], j) => {
      const account = key(i * 8 + j + 1);
      const evidence = transactions
        .filter((t) => [t.from, t.to].includes(account))
        .sort((a, b) => a.known.localeCompare(b.known))
        .map((t) => t.id);
      return {
        id: incident.id + "-" + String.fromCharCode(65 + j),
        account,
        evidence,
        minutes: i === 0 ? minutes : 10 + rand(9) * 5,
        utility: i === 0 ? utility : 25 + rand(65),
        risk: i === 0 ? risk : 40 + rand(60),
        status: "Detected" as const,
        owner: "",
        version: 1,
        history: ["Detected"],
        known: transactions.find((t) => t.id === evidence[0])!.known,
      };
    }),
  );
  return {
    accounts,
    transactions,
    incidents,
    cases,
    analysts: ["Leena", "Kiran", "Rahul", "Sana"],
  };
}
export function observe(db: Data, c: Clock) {
  const observedAt = stamp(c.minute);
  const transactions = db.transactions.filter(
    (t) => t.known <= observedAt && t.at <= observedAt,
  );
  const ids = new Set(transactions.map((t) => t.id));
  const balances: Record<string, number | null> = Object.fromEntries(
    db.accounts.map((a) => [a.id, a.opening]),
  );
  for (const t of transactions) {
    for (const [id, n] of [
      [t.from, -1],
      [t.to, 1],
    ] as const) {
      const b = balances[id];
      if (b !== null) {
        const next = b + n * t.value;
        if (next < 0 || !Number.isSafeInteger(next))
          throw Error("Invalid ledger " + t.id);
        balances[id] = next;
      }
    }
  }
  const data = {
    ...db,
    transactions,
    balances,
    cases: db.cases
      .filter((f) => f.known <= observedAt)
      .map((f) => ({ ...f, evidence: f.evidence.filter((e) => ids.has(e)) })),
    incidents: db.incidents.filter(
      (i) => i.known <= observedAt && ids.has(i.tx),
    ),
  };
  return {
    data,
    context: {
      scenarioId: scenarios[c.scenario],
      observedAt,
      snapshotId: "v1-r1-p1-" + c.scenario + "-" + c.minute,
      datasetVersion: "v1",
      modelVersion: "rules-1",
      policyVersion: "p1",
    },
  };
}
