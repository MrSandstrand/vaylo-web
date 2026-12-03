import { useState } from "react";
import { useApp } from "../store.jsx";
import { APPLIANCES } from "../data.js";
import { Icon } from "../icons.jsx";
import { Row, SectionH, Sheet, Spark, Switch } from "../ui.jsx";

const tone = h => h >= 90 ? "ok" : h >= 75 ? "ask" : "alarm";

export function Appliances({ go }) {
  return (
    <div className="stack">
      <div className="card pad" style={{ background: "var(--ink)", color: "#fff" }}>
        <p className="kicker" style={{ color: "#CDB9A6" }}>Listening, not recording</p>
        <h2 style={{ color: "#fff", marginTop: 8 }}>The ears of your technical rooms.</h2>
        <p style={{ color: "#C9D3DE", marginTop: 8, fontSize: ".92rem" }}>Sound and vibration sensors learn each machine's normal fingerprint. When it changes, you hear about it before it breaks. Only patterns leave the house, never audio.</p>
      </div>
      <div className="list">
        {APPLIANCES.map(a => (
          <Row key={a.id} icon={a.icon} tone={tone(a.health) === "ok" ? "" : tone(a.health)} title={a.name} sub={`${a.where} · ${a.state}`}
            end={<><b style={{ color: `var(--${tone(a.health)})`, fontSize: "1rem" }}>{a.health}</b><Icon name="chev" size={18} /></>} onClick={() => go("appliance", { id: a.id })} />
        ))}
      </div>
      <button className="btn ghost block"><Icon name="plus" /> Add a sound sensor</button>
    </div>
  );
}

function Fingerprint({ health, seed = 1 }) {
  // Stylised frequency fingerprint: normal band vs. today
  const bars = Array.from({ length: 28 }, (_, i) => {
    const base = 0.35 + 0.45 * Math.abs(Math.sin((i + seed) * 0.55)) * (i < 6 ? 1.2 : 1);
    const dev = health < 90 && i > 17 && i < 23 ? 0.3 * (95 - health) / 10 : 0;
    return { base: Math.min(base, 1), now: Math.min(base + dev, 1) };
  });
  return (
    <svg viewBox="0 0 280 90" style={{ width: "100%", height: 90, display: "block" }} role="img" aria-label={health < 90 ? "Sound fingerprint differs from normal in the high frequencies" : "Sound fingerprint matches normal"}>
      {bars.map((b, i) => (
        <g key={i}>
          <rect x={i * 10 + 1} y={90 - b.base * 80} width="8" height={b.base * 80} rx="2" fill="#E8F1FB" />
          <rect x={i * 10 + 2.5} y={90 - b.now * 80} width="5" height={b.now * 80} rx="2" fill={b.now > b.base + .05 ? "#C98A14" : "#2A73C9"} />
        </g>
      ))}
    </svg>
  );
}

export function Appliance({ id }) {
  const { state, dispatch } = useApp();
  const a = APPLIANCES.find(x => x.id === id);
  const [book, setBook] = useState(false);
  const [share, setShare] = useState(true);
  if (!a) return null;
  const t = tone(a.health);
  return (
    <div className="stack">
      <div className="card pad">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span className={"badge-ic " + (t === "ok" ? "" : t)} style={{ width: 52, height: 52 }}><Icon name={a.icon} size={26} /></span>
          <div style={{ flex: 1 }}><h2>{a.name}</h2><p className="small muted">{a.where} · runs {a.runtime}</p></div>
          <div style={{ textAlign: "right" }}><div style={{ font: "800 2rem/1 var(--f-display)", color: `var(--${t})` }}>{a.health}</div><div className="tiny muted">health</div></div>
        </div>
        <p style={{ marginTop: 14 }}>{a.note}</p>
        {a.advice && <div className="card pad" style={{ background: "var(--ask-soft)", boxShadow: "none", marginTop: 14 }}><p className="small" style={{ fontWeight: 600 }}><Icon name="wrench" size={16} style={{ verticalAlign: "-3px", marginRight: 6 }} />{a.advice}</p></div>}
      </div>

      <SectionH title="Sound fingerprint" action={<span className="tiny muted">light = normal · dark = today</span>} />
      <div className="card pad"><Fingerprint health={a.health} seed={a.id.length} /><p className="tiny muted" style={{ marginTop: 8 }}>Low frequencies left, high right. Compared with the last 30 days.</p></div>

      <SectionH title="Health, last 12 weeks" />
      <div className="card pad"><Spark data={a.trend} min={70} max={100} color={t === "ok" ? "#2E8B57" : "#C98A14"} /></div>

      <SectionH title="Service" />
      <div className="list">
        <Row icon="wrench" tone="sand" title={a.service === "—" ? "No service partner yet" : a.service} sub={`Last service: ${a.lastService}`} />
        <Row icon="share" title="Share health data with the maker" sub="Helps them fix problems early" end={<Switch on={share} onChange={setShare} label="Share health data with the maker" />} />
      </div>
      <button className="btn primary block" onClick={() => setBook(true)}><Icon name="clock" /> Book service</button>

      {book && (
        <Sheet title="Book service" onClose={() => setBook(false)}>
          <div className="stack">
            <p className="muted">Vaylo sends {a.service === "—" ? "a Vaylo Pro partner" : a.service} the machine's sound history, so they bring the right parts the first time.</p>
            <div className="list">
              <Row icon="clock" title="Thu 10 Dec · 8–10 AM" sub="Earliest slot" end={<Icon name="check" />} />
              <Row icon="clock" title="Fri 11 Dec · 1–3 PM" />
            </div>
            <button className="btn primary block" onClick={() => { setBook(false); dispatch({ type: "toast", toast: "Service request sent. Confirmation coming by text." }); }}>Send request</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
