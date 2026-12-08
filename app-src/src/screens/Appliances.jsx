import { useState } from "react";
import { useApp } from "../store.jsx";
import { APPLIANCES } from "../data.js";
import { Icon } from "../icons.jsx";
import { Row, Sec, Sheet, Spark, StatusRing, Switch } from "../ui.jsx";

// In live mode the machines come from Pulse sensors in the emulator.
export const machinesOf = state => state.live && state.liveDerived ? state.liveDerived.machines : APPLIANCES;
const tone = h => h >= 90 ? "ok" : h >= 75 ? "ask" : "alarm";
const dot = h => ({ ok: "", ask: "amber", alarm: "red" }[tone(h)]);

export function Appliances({ go }) {
  const { state } = useApp();
  const list = machinesOf(state);
  return (
    <div>
      <p className="muted">Sound and vibration sensors learn each machine's normal hum. When it changes, you hear about it before it breaks. Only patterns leave the house, never audio.</p>
      <Sec title="Machines">
        <div className="list">
          {!list.length && <Row title="No Pulse sensors yet" sub="Add one in the emulator to hear a machine here" />}
          {list.map(a => <Row key={a.id} dot={dot(a.health)} title={a.name} sub={`${a.where} · ${a.state}`} end={<>{a.health}<Icon name="chev" /></>} onClick={() => go("appliance", { id: a.id })} />)}
        </div>
      </Sec>
      <button className="pill ghost block" style={{ marginTop: 22 }}><Icon name="plus" size={18} /> Add a sound sensor</button>
    </div>
  );
}

function Fingerprint({ health, seed = 1 }) {
  const bars = Array.from({ length: 28 }, (_, i) => {
    const base = 0.35 + 0.45 * Math.abs(Math.sin((i + seed) * 0.55));
    const dev = health < 90 && i > 17 && i < 23 ? 0.3 * (95 - health) / 10 : 0;
    return { base: Math.min(base, 1), now: Math.min(base + dev, 1) };
  });
  return (
    <svg viewBox="0 0 280 80" style={{ width: "100%", height: 80, display: "block" }} role="img" aria-label={health < 90 ? "Sound differs from normal in the high frequencies" : "Sound matches normal"}>
      {bars.map((b, i) => (
        <g key={i}>
          <rect x={i * 10 + 2} y={80 - b.base * 72} width="6" height={b.base * 72} rx="3" fill="rgba(42,115,201,.14)" />
          {b.now > b.base + .05 && <rect x={i * 10 + 2} y={80 - b.now * 72} width="6" height={(b.now - b.base) * 72} rx="3" fill="#E2A11B" />}
        </g>
      ))}
    </svg>
  );
}

export function Appliance({ id }) {
  const { state, dispatch } = useApp();
  const a = machinesOf(state).find(x => x.id === id);
  const [book, setBook] = useState(false);
  const [share, setShare] = useState(true);
  if (!a) return null;
  return (
    <div>
      <StatusRing tone={tone(a.health)} word={String(a.health)} small="health" size={170} />
      <div className="msg"><h1>{a.state}</h1><p>{a.note}</p></div>
      {a.advice && <p className="note" style={{ color: "#9A6B0E" }}>{a.advice}</p>}
      <div className="acts"><button className="pill pri wide" onClick={() => setBook(true)}>Book service</button></div>

      <Sec title="Sound fingerprint">
        <Fingerprint health={a.health} seed={a.id.length} />
        <p className="tiny muted" style={{ marginTop: 6 }}>Light = its normal hum over 30 days. Yellow = what's new this week.</p>
      </Sec>
      <Sec title="Health, last 12 weeks"><Spark data={a.trend} min={70} max={100} color={tone(a.health) === "ok" ? "#2F9A6A" : "#E2A11B"} /></Sec>
      <Sec title="Details">
        <div className="list">
          <Row title="Where" end={a.where} />
          <Row title={a.live ? "Listening" : "Runs"} end={a.runtime} />
          {a.live && <Row title="Closes the water on fault" sub="Only if you set this rule" end={a.rule ? "On" : "Off"} />}
          <Row title="Last service" end={a.lastService} />
          <Row title="Service partner" end={a.service === "—" ? "Vaylo Pro" : a.service} />
          <Row title="Share health data with the maker" sub="Helps them fix problems early" end={<Switch on={share} onChange={setShare} label="Share health data with the maker" />} />
        </div>
      </Sec>

      {book && (
        <Sheet title="Book service" onClose={() => setBook(false)}>
          <p className="muted">Vaylo sends {a.service === "—" ? "a Vaylo Pro partner" : a.service} the machine's sound history, so they bring the right parts the first time.</p>
          <div className="list" style={{ marginTop: 14 }}>
            <Row dot="blue" title="Thu 10 Dec · 8–10 AM" sub="Earliest slot" end={<Icon name="check" />} />
            <Row title="Fri 11 Dec · 1–3 PM" />
          </div>
          <button className="pill pri block" style={{ marginTop: 20 }} onClick={() => { setBook(false); dispatch({ type: "toast", toast: "Service request sent." }); }}>Send request</button>
        </Sheet>
      )}
    </div>
  );
}
