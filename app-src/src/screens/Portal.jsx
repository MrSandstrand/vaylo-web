import { useState } from "react";
import { useApp } from "../store.jsx";
import { ACCESS_COLS, ACCESS_LEVELS, BUILDINGS, INCIDENTS, TECH } from "../data.js";
import { Icon, Vaylo } from "../icons.jsx";
import { Row, SectionH, Sheet, TabBar, TopBar } from "../ui.jsx";

const NAV = [
  { id: "overview", label: "Overview", icon: "grid" },
  { id: "incidents", label: "Incidents", icon: "bell" },
  { id: "units", label: "Units", icon: "building" },
  { id: "tech", label: "Machines", icon: "pulse" },
  { id: "access", label: "Access", icon: "key" },
];
const ago = m => m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;

export default function Portal() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState("overview");
  const [inc, setInc] = useState(null);
  const [incidents, setIncidents] = useState(INCIDENTS);
  const open = incidents.filter(i => i.status !== "Resolved");
  const titles = { overview: "Vaylo Portal", incidents: "Incidents", units: "Units", tech: "Technical rooms", access: "Access & roles" };
  const update = (id, patch) => setIncidents(list => list.map(i => i.id === id ? { ...i, ...patch } : i));

  return (
    <div className="portal">
      <aside className="side" aria-label="Portal navigation">
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 10px 22px" }}><Vaylo size={30} /><b style={{ font: "800 1.1rem/1 var(--f-display)" }}>Vaylo Portal</b></div>
        {NAV.map(n => <button key={n.id} aria-current={tab === n.id ? "page" : undefined} onClick={() => setTab(n.id)}><Icon name={n.icon} size={20} /> {n.label}{n.id === "incidents" && open.length ? <span className="chip alarm" style={{ marginLeft: "auto", height: 22 }}>{open.length}</span> : null}</button>)}
        <div style={{ flex: 1 }} />
        <button onClick={() => dispatch({ type: "logout" })}><Icon name="logout" size={20} /> Sign out</button>
      </aside>
      <div className="main has-tabs">
        <TopBar title={titles[tab]} sub={tab === "overview" ? "Derek Lewis · Property manager" : undefined}
          right={<button className="iconbtn boxed" aria-label="Switch person" onClick={() => dispatch({ type: "logout" })}><Icon name="switch" /></button>} />
        <main className="scroll">
          {tab === "overview" && <Overview open={open} onInc={setInc} go={setTab} />}
          {tab === "incidents" && <Incidents list={incidents} onInc={setInc} />}
          {tab === "units" && <Units />}
          {tab === "tech" && <Tech />}
          {tab === "access" && <Access />}
        </main>
        <TabBar tabs={NAV} current={tab} onChange={setTab} />
      </div>
      {inc && <IncidentSheet i={incidents.find(x => x.id === inc)} onClose={() => setInc(null)} update={update} />}
    </div>
  );
}

function Overview({ open, onInc, go }) {
  return (
    <div className="stack">
      <div className="stats four">
        <div className="stat"><Icon name="shield" /><div><div className="v">216</div><div className="l">units protected</div></div></div>
        <div className="stat"><Icon name="bell" style={{ color: "var(--alarm)" }} /><div><div className="v" style={{ color: "var(--alarm)" }}>{open.filter(i => i.sev === "alarm").length}</div><div className="l">active leaks</div></div></div>
        <div className="stat"><Icon name="valve" /><div><div className="v">1</div><div className="l">unit valve closed</div></div></div>
        <div className="stat"><Icon name="wifiOff" /><div><div className="v">3</div><div className="l">sensors offline</div></div></div>
      </div>
      <SectionH title="Needs attention now" action={<button className="btn sm ghost" onClick={() => go("incidents")}>All</button>} />
      <div className="list">
        {open.slice(0, 3).map(i => <Row key={i.id} icon={i.sev === "alarm" ? "drop" : "wrench"} tone={i.sev} title={`${i.building} · ${i.unit}`} sub={`${i.what} · ${ago(i.age)}`} onClick={() => onInc(i.id)} />)}
      </div>
      <SectionH title="Buildings" />
      <div className="grid2">
        {BUILDINGS.map(b => (
          <div key={b.id} className="card pad">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}><div><h3>{b.name}</h3><p className="small muted">{b.type} · {b.city}</p></div><Icon name="building" style={{ color: "var(--sand)" }} /></div>
            <div className="chips" style={{ marginTop: 12 }}>
              <span className="chip">{b.units} units</span>
              {b.alerts ? <span className="chip alarm">{b.alerts} leak</span> : <span className="chip ok">No leaks</span>}
              {b.offline ? <span className="chip ask">{b.offline} offline</span> : null}
            </div>
          </div>
        ))}
      </div>
      <p className="small muted">Saved this year: 4 leaks stopped before reaching a neighbor. Estimated avoided damage $186,000.</p>
    </div>
  );
}

function Incidents({ list, onInc }) {
  return (
    <div className="list">
      {list.map(i => <Row key={i.id} icon={i.sev === "alarm" ? "drop" : "wrench"} tone={i.status === "Resolved" ? "ok" : i.sev} title={`${i.building} · ${i.unit}`} sub={`${i.what} · ${i.status} · ${i.who} · ${ago(i.age)}`} onClick={() => onInc(i.id)} />)}
    </div>
  );
}

function IncidentSheet({ i, onClose, update }) {
  const { dispatch } = useApp();
  if (!i) return null;
  return (
    <Sheet title={`${i.building} · ${i.unit}`} onClose={onClose}>
      <div className="stack">
        <span className={"chip " + (i.status === "Resolved" ? "ok" : i.sev)}>{i.status}</span>
        <h3>{i.what}</h3>
        <div className="list">
          <Row icon="clock" title="Detected" sub={ago(i.age)} />
          <Row icon="people" title="Assigned" sub={i.who} />
          {i.unit === "4B" && <Row icon="sparkle" tone="sand" title="Vaylo found the source" sub="Unit 5B above: kitchen sink cabinet wet, valve closed automatically" />}
        </div>
        <div className="btn-row">
          <button className="btn ghost" onClick={() => { update(i.id, { who: "Tom (janitor)" }); dispatch({ type: "toast", toast: "Tom was notified and is on his way." }); }}>Send janitor</button>
          <button className="btn ghost" onClick={() => dispatch({ type: "toast", toast: "Message sent to the resident." })}>Message resident</button>
        </div>
        <button className="btn primary block" onClick={() => { update(i.id, { status: "Resolved" }); onClose(); dispatch({ type: "toast", toast: "Incident resolved. Report added to the building log." }); }}>Mark as resolved</button>
      </div>
    </Sheet>
  );
}

function Units() {
  const { dispatch } = useApp();
  const [b, setB] = useState(0);
  const [unit, setUnit] = useState(null);
  const floors = 6, per = 8;
  const state = (f, u) => {
    if (b === 0 && f === 5 && u === 2) return "alarm";
    if (b === 0 && f === 4 && u === 2) return "ask";
    if (b === 1 && f === 2 && u === 6) return "off";
    if (b === 2 && f === 2 && u === 4) return "ask";
    return "";
  };
  const name = (f, u) => `${f}${"ABCDEFGH"[u]}`;
  return (
    <div className="stack">
      <div className="seg" role="group" aria-label="Building">{["Bayview A", "Bayview B", "Campus West C"].map((n, i) => <button key={n} aria-pressed={b === i} onClick={() => setB(i)}>{n}</button>)}</div>
      <div className="card pad">
        <div className="units" role="grid" aria-label="Units by floor">
          {Array.from({ length: floors }, (_, k) => floors - k).map(f => Array.from({ length: per }, (_, u) => {
            const s = state(f, u);
            return <button key={f + "-" + u} className={"unit " + s} onClick={() => setUnit({ n: name(f, u), s })} aria-label={`Unit ${name(f, u)}, ${s === "alarm" ? "leak, valve closed" : s === "ask" ? "needs a look" : s === "off" ? "sensor offline" : "dry"}`}>{name(f, u)}</button>;
          }))}
        </div>
        <div className="chips" style={{ marginTop: 14 }}><span className="chip ok">Dry</span><span className="chip ask">Needs a look</span><span className="chip alarm">Leak</span><span className="chip">Offline</span></div>
      </div>
      <SectionH title="Building water" />
      <div className="list">
        <Row icon="valve" title="Main riser valve" sub="Open · tested Sunday · 2 in, motorized" end={<button className="btn sm ghost" onClick={() => dispatch({ type: "toast", toast: "Closing the main riser needs two people to confirm." })}>Close</button>} />
        <Row icon="thermo" title="Supply temperature" sub="24.1 °C · normal" />
      </div>
      {unit && (
        <Sheet title={`Unit ${unit.n}`} onClose={() => setUnit(null)}>
          <div className="stack">
            <span className={"chip " + (unit.s || "ok")}>{unit.s === "alarm" ? "Leak · valve closed" : unit.s === "ask" ? "Needs a look" : unit.s === "off" ? "Sensor offline" : "Dry"}</span>
            <div className="list">
              <Row icon="people" title="Resident" sub="Lease until Jun 2027 · name hidden at your access level" />
              <Row icon="drop" title="3 sensors" sub="Bathroom, kitchen, laundry" />
              <Row icon="lock" title="Private to the resident" sub="Daily patterns, room humidity details" />
            </div>
            <div className="btn-row">
              <button className="btn danger" onClick={() => { setUnit(null); dispatch({ type: "toast", toast: `Unit ${unit.n} valve closed. Resident notified.` }); }}>Close unit valve</button>
              <button className="btn ghost" onClick={() => { setUnit(null); dispatch({ type: "toast", toast: "Message sent to the resident." }); }}>Message</button>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function Tech() {
  const { dispatch } = useApp();
  return (
    <div className="stack">
      <p className="muted">A virtual janitor in every technical room. Vaylo listens for changes in pumps, boilers and fans, and books service before they fail.</p>
      <div className="list">
        {TECH.map(t => <Row key={t.id} icon={t.icon} tone={t.health >= 90 ? "" : t.health >= 75 ? "ask" : "alarm"} title={t.name} sub={`${t.where}${t.flag ? " · " + t.flag : ""}`} end={<b style={{ color: t.health >= 90 ? "var(--ok)" : t.health >= 75 ? "var(--ask)" : "var(--alarm)", fontSize: "1rem" }}>{t.health}</b>} />)}
      </div>
      <button className="btn primary block" onClick={() => dispatch({ type: "toast", toast: "Service request sent to Grundfos with 30 days of sound data." })}><Icon name="wrench" /> Request service for the circulation pump</button>
    </div>
  );
}

function Access() {
  const { dispatch } = useApp();
  const [grant, setGrant] = useState(false);
  return (
    <div className="stack">
      <p className="muted">Residents get what they need for their own home. The people responsible for the building get the overview. Nobody gets more than their job needs.</p>
      <div className="card pad" style={{ overflowX: "auto" }}>
        <table className="matrix">
          <thead><tr><th>Level</th>{ACCESS_COLS.map(([k, l]) => <th key={k}>{l}</th>)}</tr></thead>
          <tbody>
            {ACCESS_LEVELS.map(a => (
              <tr key={a.id}><td><b>{a.name}</b><br /><span className="tiny muted">{a.who}</span></td>
                {ACCESS_COLS.map(([k]) => <td key={k}>{a.can[k] ? <Icon name="check" size={18} className="yes" label="Yes" /> : <Icon name="x" size={16} className="no" label="No" />}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="tiny muted" style={{ marginTop: 10 }}>"Own unit" for residents. Closing a main riser always needs two people.</p>
      </div>
      <SectionH title="People with access" action={<button className="btn sm primary" onClick={() => setGrant(true)}><Icon name="plus" size={18} /> Grant</button>} />
      <div className="list">
        <Row icon="building" tone="sand" title="Gulf Coast Developments" sub="Building owner · all 3 buildings" />
        <Row icon="people" title="Derek Lewis (you)" sub="Property manager · all 3 buildings" />
        <Row icon="wrench" title="Tom Alvarez" sub="Janitor · Bayview A + B · on call tonight" />
        <Row icon="key" tone="ask" title="Naples Plumbing Co." sub="Contractor · Bayview A risers · expires in 3 h 40 min" />
        <Row icon="home" title="216 residents" sub="Own unit only · access ends with the lease" />
      </div>
      {grant && (
        <Sheet title="Grant access" onClose={() => setGrant(false)}>
          <div className="stack">
            <div className="opts">
              {ACCESS_LEVELS.filter(a => a.id !== "dev").map(a => <button key={a.id} className="opt" aria-pressed={a.id === "con"}>{a.id === "con" ? <Icon name="check" /> : <Icon name="key" style={{ opacity: .35 }} />}<span>{a.name}<span className="small muted" style={{ display: "block", fontWeight: 400 }}>{a.who}</span></span></button>)}
            </div>
            <p className="small" style={{ fontWeight: 600 }}>Time limit</p>
            <div className="seg">{["4 hours", "Today", "1 week", "No limit"].map((t, i) => <button key={t} aria-pressed={i === 0}>{t}</button>)}</div>
            <button className="btn primary block" onClick={() => { setGrant(false); dispatch({ type: "toast", toast: "Access link sent. It expires in 4 hours." }); }}>Send access link</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
