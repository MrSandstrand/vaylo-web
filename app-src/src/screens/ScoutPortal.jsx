import { useState } from "react";
import { useApp } from "../store.jsx";
import { CLASSES, FINDINGS, ALL_GOOD, ROUNDS, COLD, TRADES, STORE } from "../scoutData.js";
import { Icon, Wordmark } from "../icons.jsx";
import { Row, Sec, Sheet, StatusRing, SubTop, TabBar, Spark, Switch } from "../ui.jsx";

const img = f => import.meta.env.BASE_URL + "scout/" + f;
const NAV = [
  { id: "morning", label: "Morning", icon: "sun" },
  { id: "night", label: "Night", icon: "clock" },
  { id: "cold", label: "Cold", icon: "snow" },
  { id: "trades", label: "Service", icon: "wrench" },
  { id: "scout", label: "Scout", icon: "eye" },
];
const dotOf = t => ({ alarm: "red", ask: "amber", info: "blue", ok: "" }[t]);

// Live mode: findings, cold chain and Scout come from the emulator's store. Otherwise the demo night.
export default function ScoutPortal() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState("morning");
  const [open, setOpen] = useState(null);
  const [localDone, setDone] = useState({});
  const live = state.live && state.liveDerived?.store;
  const list = live ? live.findings : FINDINGS;
  const done = live ? Object.fromEntries(list.map(f => [f.id, f.done || localDone[f.id]])) : localDone;
  const left = list.filter(f => !done[f.id]);
  const markDone = id => { const f = list.find(x => x.id === id); if (live && f && !f.sensor) dispatch({ type: "findingDone", id, done: true }); else setDone(d => ({ ...d, [id]: true })); };
  const title = { morning: "Good morning", night: "Last night", cold: "Cold chain", trades: "Service", scout: "Scout" }[tab];
  return (
    <div className="portal">
      <aside className="side" aria-label="Scout navigation">
        <div style={{ padding: "0 12px 28px" }}><Wordmark height={22} /><p className="label" style={{ marginTop: 10 }}>Scout</p></div>
        {NAV.map(n => <button key={n.id} aria-current={tab === n.id ? "page" : undefined} onClick={() => setTab(n.id)}><Icon name={n.icon} size={19} stroke={1.7} /> {n.label}{n.id === "morning" && left.length ? <span style={{ marginLeft: "auto", color: "var(--ink-3)" }}>{left.length}</span> : null}</button>)}
        <div style={{ flex: 1 }} />
        <p className="tiny muted" style={{ padding: "0 12px 12px" }}>{live ? live.name : STORE.name}<br />{live ? "Live from the emulator" : STORE.city}</p>
        <button onClick={() => dispatch({ type: "logout" })}><Icon name="logout" size={19} stroke={1.7} /> Switch person</button>
      </aside>
      <div className="main has-tabs">
        <SubTop title={title} right={<button className="xbtn" style={{ marginRight: 10 }} aria-label="Switch person" onClick={() => dispatch({ type: "logout" })}><Icon name="switch" size={18} /></button>} />
        <main className="scroll">
          {tab === "morning" && <Morning list={list} allGood={live ? live.allGood : ALL_GOOD} left={left} done={done} onOpen={setOpen} go={setTab} />}
          {tab === "night" && <Night list={list} live={live} onOpen={setOpen} />}
          {tab === "cold" && <Cold cold={live ? live.cold : COLD} />}
          {tab === "trades" && <Trades />}
          {tab === "scout" && <ScoutUnit live={live} />}
        </main>
        <TabBar tabs={NAV} current={tab} onChange={setTab} />
      </div>
      {open && <Finding f={list.find(f => f.id === open)} done={done[open]} onClose={() => setOpen(null)} onDone={() => { markDone(open); setOpen(null); dispatch({ type: "toast", toast: "Done. Logged with time and photo." }); }} />}
    </div>
  );
}

function Morning({ list, allGood, left, done, onOpen, go }) {
  const life = left.filter(f => f.cls === "life").length;
  const tone = life ? "alarm" : left.length ? "ask" : "restored";
  return (
    <div>
      <StatusRing tone={tone} word={left.length ? `${left.length} to do` : "Ready"} small={left.length ? `before ${STORE.opens}` : "to open"} />
      <div className="msg">
        <h1>{left.length ? "Ready to open, after a few things." : "Everything is ready. Have a good day."}</h1>
        <p>{list.some(f => f.live) || !list.length ? "Scout and the Vaylo sensors watched the store while you slept." : "Scout walked the store three times while you slept."} {life ? "One thing is about people's safety, so it comes first." : "Nothing affects anyone's safety."}</p>
      </div>
      <div className="acts"><button className="pill pri wide" onClick={() => onOpen(left[0]?.id)} disabled={!left.length}>Start with the first one</button></div>

      {CLASSES.map(c => {
        const items = list.filter(f => f.cls === c.id);
        if (!items.length) return null;
        return (
          <Sec key={c.id} title={c.label} action={<span className="tiny muted">{c.sub}</span>}>
            <div className="list">{items.map(f => <FindRow key={f.id} f={f} done={done[f.id]} onClick={() => onOpen(f.id)} />)}</div>
          </Sec>
        );
      })}

      <Sec title="All good">
        <div className="list">{allGood.map(t => <Row key={t} lead={<Icon name="check" size={18} style={{ color: "var(--green)" }} />} title={t} />)}</div>
      </Sec>
      <p className="small muted center" style={{ marginTop: 40, lineHeight: 1.6 }}>Scout kept watch so your team could sleep.<br /><button className="linkbtn" onClick={() => go("night")}>See the whole night</button></p>
    </div>
  );
}

function FindRow({ f, done, onClick }) {
  return (
    <button className={"row find" + (done ? " done" : "")} onClick={onClick}>
      <span className="thumb"><img src={img(f.img)} alt="" /><i className={"dot " + dotOf(f.tone)} /></span>
      <span className="grow"><span className="t">{f.title}</span><span className="s">{done ? "Done" : f.todo} · {f.where}</span></span>
      <span className="end">{done ? <Icon name="check" size={18} style={{ color: "var(--green)" }} /> : <Icon name="chev" />}</span>
    </button>
  );
}

function Finding({ f, done, onClose, onDone }) {
  const { dispatch } = useApp();
  if (!f) return null;
  return (
    <Sheet title={f.title} onClose={onClose}>
      <figure className="photo"><img src={img(f.img)} alt={`Scout photo: ${f.title}`} /><figcaption>Scout · {f.time} · {f.where}</figcaption></figure>
      <div className="story">
        <p><b>What Scout saw.</b> {f.seen}</p>
        <p><b>Why it matters.</b> {f.why}</p>
      </div>
      <div className="list" style={{ marginTop: 22 }}>
        <Row title="Next step" end={f.todo} />
        <Row title="Who" end={f.owner} />
      </div>
      <div className="acts">
        <button className="pill ghost" onClick={() => dispatch({ type: "toast", toast: "Sent to the team's phones." })}>Share with team</button>
        <button className="pill pri" onClick={onDone} disabled={done}>{done ? "Done" : "Mark as done"}</button>
      </div>
    </Sheet>
  );
}

function Night({ list, live, onOpen }) {
  const rounds = live ? Array.from({ length: live.scout?.round || 0 }, (_, i) => ({ t: `Round ${i + 1}`, dur: "about 4 min", photos: 120 + i * 7, note: i === (live.scout.round - 1) ? `${list.filter(f => f.live && !f.sensor).length} findings so far` : "Done" })) : ROUNDS;
  return (
    <div>
      <figure className="photo wide-photo"><img src={img("aisle.jpg")} alt="Scout patrolling the frozen food aisle at night" /><figcaption>02:21 · Aisle 9 · second round</figcaption></figure>
      <Sec title="Map of the night" action={<span className="tiny muted">Tap a number</span>}>
        <StoreMap list={list} onOpen={onOpen} />
      </Sec>
      <Sec title="Rounds">
        <div className="list">{!rounds.length && <Row title="No rounds yet" sub="Start a round on Scout in the emulator" />}{rounds.map(r => <Row key={r.t} lead={<span className="time">{r.t}</span>} title={r.note} sub={`${r.dur} · ${r.photos} photos, heat and sound`} />)}</div>
      </Sec>
      <p className="small muted" style={{ marginTop: 28, lineHeight: 1.6 }}>Scout compares every round with the nights before. A moved pallet, a warmer cable, a door that was locked yesterday but not today. Small changes, found while they are still small.</p>
    </div>
  );
}

function StoreMap({ list, onOpen }) {
  const P = [[318, 34], [276, 58], [218, 176], [334, 120], [150, 176], [96, 30], [62, 176], [276, 120]];
  const pins = Object.fromEntries(list.map((f, i) => [f.pin, P[i % P.length]]));
  return (
    <svg className="map" viewBox="0 0 360 230" role="group" aria-label="Store floor plan with Scout's route and five findings">
      <rect x="4" y="4" width="352" height="222" rx="18" fill="#F6F8FA" stroke="#E3E7EC" />
      <rect x="250" y="12" width="98" height="128" rx="10" fill="#fff" stroke="#E3E7EC" />
      <text x="262" y="132" className="mt">Back room</text>
      {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={30 + i * 34} y="40" width="14" height="120" rx="7" fill="#E9EDF1" />)}
      <rect x="30" y="196" width="200" height="12" rx="6" fill="#DCE8F6" />
      <text x="30" y="190" className="mt">Freezers</text>
      <text x="22" y="28" className="mt">Entrance</text>
      <path d="M300 200 L300 160 L240 160 L240 30 L20 30 L20 176 L230 176 L230 30 M240 100 L330 100 L330 26" fill="none" stroke="var(--blue)" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" opacity=".7" />
      <rect x="288" y="196" width="24" height="18" rx="9" fill="var(--ink)" /><text x="300" y="208" textAnchor="middle" className="mt w">Dock</text>
      {list.map(f => {
        const [x, y] = pins[f.pin];
        const c = { alarm: "var(--red)", ask: "var(--amber)", info: "var(--blue)" }[f.tone];
        return <g key={f.id} className="pin" role="button" tabIndex={0} aria-label={`${f.pin}: ${f.title}`} onClick={() => onOpen(f.id)} onKeyDown={e => e.key === "Enter" && onOpen(f.id)}>
          <circle cx={x} cy={y} r="13" fill="#fff" stroke={c} strokeWidth="3" /><text x={x} y={y + 4} textAnchor="middle" className="pn">{f.pin}</text></g>;
      })}
    </svg>
  );
}

function Cold({ cold }) {
  const { dispatch } = useApp();
  return (
    <div>
      <p className="muted" style={{ lineHeight: 1.6 }}>Every fridge and freezer, every minute, day and night. The log your inspector asks for writes itself.</p>
      <div className="list" style={{ marginTop: 24 }}>
        {cold.map(c => (
          <div key={c.id} className="row" style={{ display: "block" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <i className={"dot " + dotOf(c.tone)} aria-hidden="true" />
              <span className="grow"><span className="t">{c.name}</span><span className="s">{c.where}{c.note ? " · " + c.note : ""}</span></span>
              <span className="end" style={{ color: "var(--ink)", fontWeight: 600 }}>{c.now.toFixed(1)} °C</span>
            </div>
            <div style={{ marginTop: 10 }}><Spark data={c.data} color={c.tone === "ask" ? "#E2A11B" : "#2A73C9"} /></div>
          </div>
        ))}
      </div>
      <button className="pill ghost block" style={{ marginTop: 28 }} onClick={() => dispatch({ type: "toast", toast: "Food safety log for November saved as PDF." })}>Export food safety log</button>
    </div>
  );
}

function Trades() {
  const { dispatch } = useApp();
  const [sent, setSent] = useState({});
  const groups = [
    { title: "Needs your OK", items: TRADES.filter(t => t.state === "Needs your OK" && !sent[t.id]) },
    { title: "Booked", items: TRADES.filter(t => ["Confirmed", "Booked"].includes(t.state) || sent[t.id]) },
    { title: "Suggested", items: TRADES.filter(t => t.state === "Suggested" && !sent[t.id]) },
  ];
  const send = t => { setSent(s => ({ ...s, [t.id]: true })); dispatch({ type: "toast", toast: `Sent to ${t.who}.` }); };
  return (
    <div>
      <p className="muted" style={{ lineHeight: 1.6 }}>One report, the right trade, before it becomes a fire, a flood or a freezer of lost food. Every request goes out with Scout's photos, heat images and sound.</p>
      {groups.map(g => g.items.length ? (
        <Sec key={g.title} title={g.title}>
          <div className="list">
            {g.items.map(t => {
              const ask = !sent[t.id] && t.state !== "Confirmed" && t.state !== "Booked";
              return (
                <div key={t.id} className="job">
                  <div className="job-top"><span className="label">{t.trade}</span><span className="when">{sent[t.id] ? "Sent" : t.when}</span></div>
                  <p className="job-what">{t.what}</p>
                  <p className="job-who">{t.who} · {t.sent}</p>
                  {ask && <button className={"pill sm " + (t.state === "Needs your OK" ? "pri" : "ghost")} onClick={() => send(t)}>{t.state === "Needs your OK" ? "Send request" : "Book"}</button>}
                </div>
              );
            })}
          </div>
        </Sec>
      ) : null)}
      <Sec title="This year">
        <div className="kpis">
          <div className="kpi"><b>11</b><span>problems fixed before they broke</span></div>
          <div className="kpi"><b>$0</b><span>food thrown out for cold failures</span></div>
          <div className="kpi"><b>4</b><span>call-outs instead of emergencies</span></div>
          <div className="kpi"><b>2 h</b><span>saved every morning</span></div>
        </div>
      </Sec>
    </div>
  );
}

function ScoutUnit({ live }) {
  const { dispatch } = useApp();
  const [where, setWhere] = useState(null);
  const [quiet, setQuiet] = useState(true);
  return (
    <div>
      <figure className="photo hero-photo"><img src={img("hero.jpg")} alt="Vaylo Scout, a small rounded white robot with a navy base and a camera mast" /></figure>
      <div className="list" style={{ marginTop: 24 }}>
        <Row dot={live?.scout?.status === "patrolling" ? "blue" : ""} title={live?.scout ? (live.scout.status === "patrolling" ? "On patrol now" : "Docked and charging") : "Docked and charging"} end={`${live?.scout?.battery ?? 94} %`} />
        <Row title="Next round" end="Tonight 23:00" />
        <Row title="Rounds" end="23:00 · 02:00 · 05:00" />
      </div>
      <Sec title="Send Scout now">
        <div className="chips scope">{["Back corridor", "Aisle 9 freezers", "Storage room", "Loading dock"].map(w => <button key={w} className="chip" aria-pressed={where === w} onClick={() => setWhere(w)}>{w}</button>)}</div>
        <button className="pill pri block" style={{ marginTop: 18 }} disabled={!where} onClick={() => dispatch({ type: "toast", toast: `Scout is on its way to ${where}.` })}>{where ? `Go to ${where.toLowerCase()}` : "Choose a place"}</button>
      </Sec>
      <Sec title="What Scout carries">
        <div className="list">
          <Row lead={<Icon name="camera" size={20} />} title="Camera and heat camera" sub="Sees what moved, and what is warmer than it should be" />
          <Row lead={<Icon name="ear" size={20} />} title="Ears for machines" sub="Compressors, fans and pumps that start to sound wrong" />
          <Row lead={<Icon name="drop" size={20} />} title="Water, smoke and air" sub="Leaks on the floor, smoke, humidity and temperature" />
          <Row lead={<Icon name="lock" size={20} />} title="Doors and locks" sub="Checks every door it can see, every round" />
        </div>
      </Sec>
      <Sec title="Respect">
        <div className="list">
          <Row title="Only when the store is closed" end={<Switch on={quiet} onChange={setQuiet} label="Only patrol when closed" />} />
          <Row title="Faces are blurred automatically" sub="Scout looks at the building, not at people" />
          <Row title="No voice recording" sub="It listens to machines, never to conversations" />
        </div>
      </Sec>
    </div>
  );
}
