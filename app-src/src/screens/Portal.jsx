import { useState } from "react";
import { useApp } from "../store.jsx";
import { ACCESS_COLS, ACCESS_LEVELS, BUILDINGS, INCIDENTS, TECH } from "../data.js";
import { Icon, Wordmark } from "../icons.jsx";
import { Row, Sec, Sheet, StatusRing, SubTop, TabBar } from "../ui.jsx";

const NAV = [
  { id: "overview", label: "Overview", icon: "grid" },
  { id: "incidents", label: "Incidents", icon: "bell" },
  { id: "units", label: "Units", icon: "building" },
  { id: "tech", label: "Machines", icon: "pulse" },
  { id: "access", label: "Access", icon: "key" },
];
const ago = m => m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`;
const sevDot = s => s === "alarm" ? "red" : "amber";

// Live test home from the emulator shows up first, as its own unit.
function liveIncidents(state) {
  const d = state.liveDerived;
  if (!state.live || !d) return [];
  const b = d.building;
  if (b) {
    const inc = (u, c, homeId, valve) => ({ id: "L" + homeId + c.key, live: true, homeId, code: u.code, unit: u.unit, building: b.name, what: c.sos ? `Water from ${c.where.replace("Ceiling · from ", "")} above may reach the ceiling` : c.title + (c.where ? ` · ${c.where}` : ""), sev: c.tone === "alarm" ? "alarm" : "ask", age: 0, rank: c.sos ? 2 : c.tone === "alarm" ? 1 : 3, status: c.sos ? "Resident warned" : valve === "closed" ? "Valve closed automatically" : c.tone === "alarm" ? "Alarm in the unit" : "Resident asked to check", who: "Unassigned" });
    return [
      ...b.sos.map(e => ({ id: "Ls" + e.id, live: true, unit: (e.message.match(/unit (\w+)/) || [])[1] || "?", building: b.name, what: "Water through the ceiling (Home SOS)", sev: "alarm", age: Math.round((Date.now() - new Date(e.created_at)) / 60000), status: "Reported by the resident", who: "Unassigned" })),
      ...b.units.flatMap(u => u.conds.filter(c => c.tone === "alarm" || c.tone === "ask").map(c => inc(u, c, u.id, u.valve))),
      ...b.tech.conds.filter(c => c.tone === "alarm" || c.tone === "ask").map(c => inc({ unit: "Tech room" }, c, "tech", b.tech.valve)),
    ].sort((x, y) => (x.rank || 0) - (y.rank || 0)); // the source first, then the neighbours it reaches
  }
  return d.conds.filter(c => c.tone === "alarm" || c.tone === "ask").map(c => ({ id: "L" + c.key, live: true, unit: state.live.code, building: "Test home", what: c.title + (c.where ? ` · ${c.where}` : ""), sev: c.tone === "alarm" ? "alarm" : "ask", age: 0, status: d.valve === "closed" ? "Valve closed" : c.tone === "alarm" ? "Alarm at the home" : "Resident asked to check", who: "Unassigned" }));
}

export default function Portal() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState("overview");
  const [inc, setInc] = useState(null);
  const [demo, setList] = useState(INCIDENTS);
  const [liveDone, setLiveDone] = useState({});
  const list = [...liveIncidents(state).map(i => ({ ...i, ...liveDone[i.id] })), ...(state.liveDerived?.building ? [] : demo)];
  const open = list.filter(i => i.status !== "Resolved");
  const update = (id, patch) => id.startsWith("L") ? setLiveDone(m => ({ ...m, [id]: { ...m[id], ...patch } })) : setList(l => l.map(i => i.id === id ? { ...i, ...patch } : i));
  const title = { overview: "Today", incidents: "Incidents", units: "Units", tech: "Machines", access: "Access" }[tab];
  return (
    <div className="portal">
      <aside className="side" aria-label="Portal navigation">
        <div style={{ padding: "0 12px 24px" }}><Wordmark height={22} /><p className="label" style={{ marginTop: 8 }}>Portal</p></div>
        {NAV.map(n => <button key={n.id} aria-current={tab === n.id ? "page" : undefined} onClick={() => setTab(n.id)}><Icon name={n.icon} size={19} stroke={1.7} /> {n.label}{n.id === "incidents" && open.length ? <span style={{ marginLeft: "auto", color: "var(--red-text)" }}>{open.length}</span> : null}</button>)}
        <div style={{ flex: 1 }} />
        <button onClick={() => dispatch({ type: "logout" })}><Icon name="logout" size={19} stroke={1.7} /> Switch person</button>
      </aside>
      <div className="main has-tabs">
        <SubTop title={title} right={<button className="xbtn" style={{ marginRight: 10 }} aria-label="Switch person" onClick={() => dispatch({ type: "logout" })}><Icon name="switch" size={18} /></button>} />
        <main className="scroll">
          {tab === "overview" && <Overview open={open} onInc={setInc} go={setTab} />}
          {tab === "incidents" && <div className="list">{list.map(i => <Row key={i.id} dot={i.status === "Resolved" ? "" : sevDot(i.sev)} title={`${i.building} · ${i.unit}`} sub={`${i.what} · ${i.status}`} end={<>{ago(i.age)}<Icon name="chev" /></>} onClick={() => setInc(i.id)} />)}</div>}
          {tab === "units" && <Units />}
          {tab === "tech" && <Tech />}
          {tab === "access" && <Access />}
        </main>
        <TabBar tabs={NAV} current={tab} onChange={setTab} />
      </div>
      {inc && <IncidentSheet i={list.find(x => x.id === inc)} onClose={() => setInc(null)} update={update} />}
    </div>
  );
}

function Overview({ open, onInc, go }) {
  const { state } = useApp();
  const leaks = open.filter(i => i.sev === "alarm").length;
  const lv = open.find(i => i.live);
  const lb = state.live && state.liveDerived?.building;
  if (lb && !lv) return (
    <div>
      <StatusRing tone="ok" word="All good" small="live" />
      <div className="msg"><h1>All {lb.units.length} units in {lb.name} are dry.</h1><p>Nothing needs you right now. The technical room sounds normal.</p></div>
      <div className="acts"><button className="pill ghost" onClick={() => go("units")}>See the units</button></div>
    </div>
  );
  if (lv) return (
    <div>
      <StatusRing tone={lv.sev} word={lv.sev === "alarm" ? "Live alarm" : "Check?"} small="live" />
      <div className="msg"><h1>{lv.what}</h1><p>{lb ? `${lv.building} · unit ${lv.unit}` : `Test home ${lv.unit}`} · {lv.status}. This comes straight from the emulator.</p></div>
      <div className="acts"><button className="pill pri" onClick={() => onInc(lv.id)}>Open {lv.unit}</button><button className="pill ghost" onClick={() => go("incidents")}>All incidents</button></div>
      <div className="cols">
        <Sec title="Needs attention" action={<button className="linkbtn" onClick={() => go("incidents")}>All</button>}>
          <div className="list">{open.slice(0, 5).map(i => <Row key={i.id} dot={sevDot(i.sev)} title={`${i.building} · ${i.unit}`} sub={i.what} end={<>{i.live ? "now" : ago(i.age)}<Icon name="chev" /></>} onClick={() => onInc(i.id)} />)}</div>
        </Sec>
      </div>
    </div>
  );
  return (
    <div>
      <StatusRing tone={leaks ? "alarm" : open.length ? "ask" : "ok"} word={leaks ? `${leaks} need you` : open.length ? "Check?" : "All good"} small={leaks ? "now" : undefined} />
      <div className="msg">
        <h1>{leaks ? "Water came through a ceiling in Bayview A." : "All 216 homes are dry."}</h1>
        <p>{leaks ? "Maya in 4B is safe and has been told. Vaylo found the source in 5B above and closed its water four minutes ago." : "Nothing needs you right now."}</p>
      </div>
      <div className="acts">
        <button className="pill pri" onClick={() => onInc("i1")}>Open 4B</button>
        <button className="pill ghost" onClick={() => onInc("i2")}>Source in 5B</button>
      </div>
      <Sec title="People first" action={<span className="tiny muted">Who this touches</span>}>
        <div className="list">
          <Row dot="blue" title="Maya Torres · 4B" sub="Reported it with a photo. Got a message that help is coming." end="Told" />
          <Row dot="blue" title="Resident in 5B" sub="Away. Valve closed, message and call sent." end="Told" />
          <Row dot="amber" title="Ruth Hall · 3B, below" sub="Lives alone, prefers a phone call. Tom will knock on her door." end="Call" />
        </div>
      </Sec>
      <div className="kpis" style={{ marginTop: 48 }}>
        <div className="kpi"><b>216</b><span>homes protected</span></div>
        <div className="kpi"><b style={{ color: leaks ? "var(--red-text)" : undefined }}>{leaks}</b><span>active leaks</span></div>
        <div className="kpi"><b>1</b><span>unit valve closed</span></div>
        <div className="kpi"><b>3</b><span>sensors offline</span></div>
      </div>
      <div className="cols">
        <Sec title="Needs attention" action={<button className="linkbtn" onClick={() => go("incidents")}>All</button>}>
          <div className="list">{open.slice(0, 3).map(i => <Row key={i.id} dot={sevDot(i.sev)} title={`${i.building} · ${i.unit}`} sub={i.what} end={<>{ago(i.age)}<Icon name="chev" /></>} onClick={() => onInc(i.id)} />)}</div>
        </Sec>
        <Sec title="Buildings">
          <div className="list">{BUILDINGS.map(b => <Row key={b.id} dot={b.alerts ? "red" : b.offline ? "amber" : ""} title={b.name} sub={`${b.type} · ${b.units} units`} end={b.alerts ? "1 leak" : b.offline ? `${b.offline} offline` : "All dry"} />)}</div>
        </Sec>
      </div>
      <p className="small muted center" style={{ marginTop: 44, lineHeight: 1.6 }}>This year, 4 leaks were stopped before they reached a neighbor.<br />Four families stayed in their homes. About $186,000 in damage avoided.</p>
    </div>
  );
}

function IncidentSheet({ i, onClose, update }) {
  const { dispatch } = useApp();
  if (!i) return null;
  return (
    <Sheet title={`${i.building} · ${i.unit}`} onClose={onClose}>
      <p className="muted">{i.what}</p>
      <div className="list" style={{ marginTop: 12 }}>
        <Row title="Status" end={i.status} />
        <Row title="Detected" end={`${ago(i.age)} ago`} />
        <Row title="Assigned" end={i.who} />
        {i.unit === "4B" && <Row dot="blue" title="Vaylo found the source" sub="Unit 5B above: sink cabinet wet, valve closed automatically" />}
      </div>
      <div className="acts">
        <button className="pill ghost" onClick={() => { update(i.id, { who: "Tom (janitor)" }); dispatch({ type: "toast", toast: "Tom is on his way." }); }}>Send janitor</button>
        <button className="pill ghost" onClick={() => dispatch({ type: "toast", toast: "Message sent to the resident." })}>Message resident</button>
        <button className="pill pri wide" onClick={() => { update(i.id, { status: "Resolved" }); onClose(); dispatch({ type: "toast", toast: "Resolved and logged." }); }}>Mark as resolved</button>
      </div>
    </Sheet>
  );
}

function LiveUnits({ b }) {
  const { dispatch } = useApp();
  const [unit, setUnit] = useState(null);
  const floors = [...new Set(b.units.map(u => u.floor))].sort((x, y) => y - x);
  const u = unit && b.units.find(x => x.id === unit);
  const word = s => s === "alarm" ? "leak" : s === "ask" ? "needs a look" : s === "off" ? "offline" : "dry";
  return (
    <div>
      <p className="muted">{b.name} · live from the emulator</p>
      <div className="units" role="grid" aria-label="Units by floor" style={{ marginTop: 20, gridTemplateColumns: `repeat(${Math.max(...floors.map(f => b.units.filter(x => x.floor === f).length))}, minmax(0, 1fr))`, maxWidth: Math.max(...floors.map(f => b.units.filter(x => x.floor === f).length)) * 64 }}>
        {floors.map(f => b.units.filter(x => x.floor === f).sort((x, y) => x.unit.localeCompare(y.unit)).map(x =>
          <button key={x.id} className={"unit " + x.s} onClick={() => setUnit(x.id)} aria-label={`Unit ${x.unit}, ${word(x.s)}`}>{x.unit}</button>))}
      </div>
      <p className="tiny muted" style={{ marginTop: 12 }}><i className="dot" style={{ display: "inline-block", marginRight: 6 }} />Dry <i className="dot amber" style={{ display: "inline-block", margin: "0 6px 0 14px" }} />Needs a look <i className="dot red" style={{ display: "inline-block", margin: "0 6px 0 14px" }} />Leak</p>
      <Sec title="Building water">
        <div className="list">
          <Row dot={b.tech.valve === "closed" ? "red" : ""} title="Main riser valve" sub={b.tech.valve === "closed" ? "Closed" : "Open"} end={<button className="pill off sm" onClick={() => dispatch({ type: "toast", toast: "Closing a riser needs two people to confirm." })}>Close</button>} />
          {b.tech.rooms.flatMap(r => r.sensors).filter(s => s.type !== "Combo").slice(0, 4).map(s => <Row key={s.id} title={s.name} end={s.type === "Cable" ? (s.level ? "Wet" : "Dry") : `${s.temp.toFixed(1)} °C`} />)}
        </div>
      </Sec>
      {u && (
        <Sheet title={`Unit ${u.unit}`} onClose={() => setUnit(null)}>
          <StatusRing tone={u.valve === "closed" ? "closed" : u.s === "alarm" ? "alarm" : u.s === "ask" ? "ask" : "ok"} word={u.valve === "closed" ? "Water off" : u.s === "alarm" ? "Alarm" : u.s === "ask" ? "Check?" : u.s === "off" ? "Offline" : "All good"} size={150} />
          <div className="list" style={{ marginTop: 20 }}>
            {u.conds.filter(c => c.tone !== "ok").slice(0, 3).map(c => <Row key={c.key} dot={c.tone === "alarm" ? "red" : c.tone === "ask" ? "amber" : "blue"} title={c.title} sub={c.where} />)}
            <Row title="Sensors" end={u.rooms.join(", ") || "None"} />
            <Row title="Private to the resident" sub="Daily patterns and room humidity" />
          </div>
          <div className="acts">
            {u.valve === "closed"
              ? <button className="pill pri" onClick={() => { dispatch({ type: "valve", to: "open", homeId: u.id, by: "the building manager" }); setUnit(null); }}>Open valve</button>
              : <button className="pill off" onClick={() => { dispatch({ type: "valve", to: "closed", homeId: u.id, by: "the building manager" }); setUnit(null); }}>Close valve</button>}
            <a className="pill ghost" href={`?persona=tenant&live=${encodeURIComponent(u.code)}`} target="_blank" rel="noopener">Resident's view</a>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function Units() {
  const { state } = useApp();
  return state.live && state.liveDerived?.building ? <LiveUnits b={state.liveDerived.building} /> : <DemoUnits />;
}

function DemoUnits() {
  const { dispatch } = useApp();
  const [b, setB] = useState(0);
  const [unit, setUnit] = useState(null);
  const st = (f, u) => (b === 0 && f === 5 && u === 1) ? "alarm" : (b === 0 && f === 4 && u === 1) ? "ask" : (b === 1 && f === 2 && u === 6) ? "off" : (b === 2 && f === 2 && u === 4) ? "ask" : "";
  const name = (f, u) => `${f}${"ABCDEFGH"[u]}`;
  return (
    <div>
      <div className="seg" role="group" aria-label="Building">{["Bayview A", "Bayview B", "Campus West C"].map((n, i) => <button key={n} aria-pressed={b === i} onClick={() => setB(i)}>{n}</button>)}</div>
      <div className="units" role="grid" aria-label="Units by floor" style={{ marginTop: 20 }}>
        {[6, 5, 4, 3, 2, 1].map(f => Array.from({ length: 8 }, (_, u) => {
          const s = st(f, u);
          return <button key={f + "-" + u} className={"unit " + s} onClick={() => setUnit({ n: name(f, u), s })} aria-label={`Unit ${name(f, u)}, ${s === "alarm" ? "leak, valve closed" : s === "ask" ? "needs a look" : s === "off" ? "offline" : "dry"}`}>{name(f, u)}</button>;
        }))}
      </div>
      <p className="tiny muted" style={{ marginTop: 12 }}><i className="dot" style={{ display: "inline-block", marginRight: 6 }} />Dry <i className="dot amber" style={{ display: "inline-block", margin: "0 6px 0 14px" }} />Needs a look <i className="dot red" style={{ display: "inline-block", margin: "0 6px 0 14px" }} />Leak</p>
      <Sec title="Building water">
        <div className="list">
          <Row dot="" title="Main riser valve" sub="Tested Sunday · 2 in, motorized" end={<button className="pill off sm" onClick={() => dispatch({ type: "toast", toast: "Closing a riser needs two people to confirm." })}>Close</button>} />
          <Row title="Supply temperature" end="24.1 °C" />
        </div>
      </Sec>
      {unit && (
        <Sheet title={`Unit ${unit.n}`} onClose={() => setUnit(null)}>
          <StatusRing tone={unit.s === "alarm" ? "closed" : unit.s === "ask" ? "ask" : "ok"} word={unit.s === "alarm" ? "Water off" : unit.s === "ask" ? "Check?" : unit.s === "off" ? "Offline" : "All good"} size={150} />
          <div className="list" style={{ marginTop: 20 }}>
            <Row title="Resident" sub="Name hidden at your access level" end="Lease to Jun 2027" />
            <Row title="Sensors" end="Bath, kitchen, laundry" />
            <Row title="Private to the resident" sub="Daily patterns and room humidity" />
          </div>
          <div className="acts">
            <button className="pill off" onClick={() => { setUnit(null); dispatch({ type: "toast", toast: `Unit ${unit.n} valve closed. Resident told.` }); }}>Close valve</button>
            <button className="pill ghost" onClick={() => { setUnit(null); dispatch({ type: "toast", toast: "Message sent." }); }}>Message</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function Tech() {
  const { state } = useApp();
  const lb = state.live && state.liveDerived?.building;
  return lb ? <LiveTech lb={lb} /> : <DemoTech />;
}

function LiveTech({ lb }) {
  const { dispatch } = useApp();
  return (
    <div>
      <p className="muted" style={{ lineHeight: 1.6 }}>Pulse listens to the pumps and boilers in {lb.name}. Live from the emulator.</p>
      <Sec title="Technical room">
        <div className="list">{lb.tech.machines.map(m => <Row key={m.id} dot={m.health >= 90 ? "" : m.health >= 75 ? "amber" : "red"} title={m.name} sub={`${m.where} · ${m.state}`} end={m.health} />)}
          {!lb.tech.machines.length && <Row title="No Pulse sensors in the technical room" />}</div>
      </Sec>
      {lb.tech.machines.some(m => m.pattern !== "normal") && <button className="pill pri block" style={{ marginTop: 22 }} onClick={() => dispatch({ type: "toast", toast: "Service request sent with 30 days of sound data." })}>Request service</button>}
    </div>
  );
}

function DemoTech() {
  const { dispatch } = useApp();
  const tone = h => h >= 90 ? "" : h >= 75 ? "amber" : "red";
  return (
    <div>
      <figure className="photo wide-photo"><img src={import.meta.env.BASE_URL + "scout/techroom.jpg"} alt="Vaylo Scout listening to a circulation pump in a basement technical room" /><figcaption>Scout · pump room · 03:10</figcaption></figure>
      <p className="muted" style={{ marginTop: 22, lineHeight: 1.6 }}>A virtual janitor in every technical room. Vaylo listens for changes in pumps, boilers and fans, and Scout walks the rooms at night to look closer. Service gets booked before anything fails.</p>
      <Sec title="Technical rooms">
        <div className="list">{TECH.map(t => <Row key={t.id} dot={tone(t.health)} title={t.name} sub={`${t.where}${t.flag ? " · " + t.flag : ""}`} end={t.health} />)}</div>
      </Sec>
      <button className="pill pri block" style={{ marginTop: 22 }} onClick={() => dispatch({ type: "toast", toast: "Service request sent with 30 days of sound data." })}>Request service for the circulation pump</button>
    </div>
  );
}

function Access() {
  const { dispatch } = useApp();
  const [grant, setGrant] = useState(false);
  return (
    <div>
      <p className="muted">Residents get what they need for their own home. The people responsible for the building get the overview. Nobody gets more than their job needs.</p>
      <div style={{ overflowX: "auto", marginTop: 18 }}>
        <table className="matrix">
          <thead><tr><th>Level</th>{ACCESS_COLS.map(([k, l]) => <th key={k}>{l}</th>)}</tr></thead>
          <tbody>{ACCESS_LEVELS.map(a => <tr key={a.id}><td><b>{a.name}</b><br /><span className="tiny muted">{a.who}</span></td>{ACCESS_COLS.map(([k]) => <td key={k}>{a.can[k] ? <Icon name="check" size={18} className="yes" label="Yes" /> : <span className="no" aria-label="No">–</span>}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="tiny muted" style={{ marginTop: 8 }}>Residents: own unit only. Closing a main riser needs two people.</p>
      <Sec title="People with access" action={<button className="linkbtn" onClick={() => setGrant(true)}>Grant</button>}>
        <div className="list">
          <Row title="Gulf Coast Developments" sub="Building owner" end="3 buildings" />
          <Row title="Derek Lewis (you)" sub="Property manager" end="3 buildings" />
          <Row title="Tom Alvarez" sub="Janitor · on call tonight" end="Bayview A, B" />
          <Row dot="amber" title="Naples Plumbing Co." sub="Contractor · risers only" end="3 h 40 min left" />
          <Row title="216 residents" sub="Own unit only" end="Ends with lease" />
        </div>
      </Sec>
      {grant && (
        <Sheet title="Grant access" onClose={() => setGrant(false)}>
          <div className="list">{ACCESS_LEVELS.filter(a => a.id !== "dev").map(a => <Row key={a.id} title={a.name} sub={a.who} end={a.id === "con" ? <Icon name="check" size={20} /> : null} />)}</div>
          <p className="label" style={{ margin: "18px 0 10px" }}>Time limit</p>
          <div className="chips scope">{["4 hours", "Today", "1 week", "No limit"].map((t, i) => <button key={t} className="chip" aria-pressed={i === 0}>{t}</button>)}</div>
          <button className="pill pri block" style={{ marginTop: 20 }} onClick={() => { setGrant(false); dispatch({ type: "toast", toast: "Access link sent. Expires in 4 hours." }); }}>Send access link</button>
        </Sheet>
      )}
    </div>
  );
}
