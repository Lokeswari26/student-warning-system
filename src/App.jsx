import { useEffect, useState } from "react";
import { score, plan, CAPACITY } from "./engine.js";
import { makeStudents } from "./data.js";

const STEPS = {
  new: [["Send check-in", "contacted"]],
  contacted: [["Student replied", "replied"], ["No reply: escalate", "escalated"]],
  replied: [["Give study support", "monitoring"], ["Refer (student agreed)", "referred"]],
  escalated: [["Student replied", "replied"]],
  monitoring: [["Back on track: close", "closed"]],
  referred: [["Close my case", "closed"]],
  closed: [],
};

// Signature visual: weekly logins against the student's own normal (dashed).
function Drift({ s }) {
  const y = (v) => 44 - v * 6;
  return (
    <svg viewBox="0 0 120 48" className="drift" role="img" aria-label={`Logins ${s.logins.join(", ")}, normal ${s.normal}`}>
      <line x1="0" x2="120" y1={y(s.normal)} y2={y(s.normal)} strokeDasharray="4 4" />
      <polyline points={s.logins.map((v, i) => `${4 + i * 37},${y(v)}`).join(" ")} />
    </svg>
  );
}

export default function App() {
  const [all, setAll] = useState(makeStudents);
  const [pick, setPick] = useState("Aditya");
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);

  const update = (name, patch, note) =>
    setAll((list) => list.map((s) => (s.name === name ? { ...s, ...patch, log: note ? [...s.log, note] : s.log } : s)));

  const { today, next } = plan(all, now);
  const s = all.find((x) => x.name === pick) || all[0];
  const r = score(s, all);
  const strongCount = r.parts.filter((p) => p.pts >= 8).length;
  const cases = all.filter((x) => x.stage !== "new" || x.contacted);
  const counts = all.reduce(
    (acc, x) => {
      const lvl = score(x, all).level;
      acc[lvl] = (acc[lvl] || 0) + 1;
      return acc;
    },
    { red: 0, watch: 0, ok: 0 }
  );

  const Row = (x) => (
    <button key={x.name} className={`row ${x.name === pick ? "on" : ""}`} onClick={() => setPick(x.name)}>
      <strong>{score(x, all).total}</strong>
      <span>{x.name}<small>{x.stage === "new" && !x.contacted ? `${Math.max(0, Math.ceil((x.due - now) / 36e5))}h left` : x.stage}</small></span>
      <Drift s={x} />
    </button>
  );

  return (
    <main>
      <header>
        <h1>DriftLine</h1>
        <p>{all.length} monitored · {counts.red} Red · {counts.watch} Yellow · {counts.ok} Green · {today.length}/{CAPACITY} planned today</p>
        <button onClick={() => { update("Aditya", { logins: [6, 6, 4, 1], missed: 3, late: 2 }, "Simulated crunch: portal drop + missed labs + deadlines"); setPick("Aditya"); }}>
          Simulate Aditya’s crunch
        </button>
        <button onClick={() => setPick("Priya")}>View Priya (baseline)</button>
        <button onClick={() => { setAll(makeStudents()); setPick("Aditya"); }}>Reset</button>
      </header>
      <nav>
        <h2>Today</h2>{today.length ? today.map(Row) : <p>No open check-ins left today.</p>}
        <h2>Next in line</h2>{next.length ? next.map(Row) : <p>No one waiting.</p>}
        <h2>Open and closed cases</h2>{cases.map(Row)}
        <h2>Whole group</h2>
        <div className="dots">{all.map((x) => (
          <button key={x.name} className={score(x, all).level} title={x.name} aria-label={x.name} onClick={() => setPick(x.name)} />
        ))}</div>
      </nav>
      <article>
        <h2>{s.name}, {s.course}</h2>
        <p className="big">{r.total}<small> / 100 ({r.level.toUpperCase()}), check-in line is 65</small></p>
        <Drift s={s} />
        <p>🔒 Study signals only. Counselling records are not shown.</p>
        <p>2-Signal Rule: <strong>{strongCount}</strong> strong signal(s) active (needs 2+ strong signals and 65+ score for Red; 0–39 Green, 40–64 Yellow).</p>
        <ul>{r.parts.map((p) => <li key={p.key}>{p.label} <b>+{p.pts}</b>{p.classWide && <small> reduced, common in this course</small>}</li>)}</ul>
        {r.action && <p className="mark">Suggested help: {r.action}</p>}
        {(r.level === "red" || s.stage !== "new") && STEPS[s.stage].map(([label, stage]) => (
          <button key={stage} onClick={() => update(s.name, { stage, contacted: s.contacted || stage === "contacted" }, label)}>{label}</button>
        ))}
        <button className="urgent" onClick={() => update(s.name, {}, "Urgent: contact crisis support now")}>Urgent help now</button>
        <ol>{s.log.map((l, i) => <li key={i}>{l}</li>)}</ol>
      </article>
    </main>
  );
}