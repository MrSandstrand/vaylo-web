import { useState } from "react";
import { useApp, homeStatus } from "../store.jsx";
import { PLACES } from "../data.js";
import { Icon } from "../icons.jsx";
import { Ring, Row, Sheet, SectionH } from "../ui.jsx";

export function roomTone(room) {
  const lv = Math.max(...room.sensors.map(s => s.level));
  if (lv >= 3) return "alarm";
  if (lv === 1 && room.zone !== "Shower zone") return "ask";
  if (lv >= 2 && room.zone === "Shower zone") return "wet";
  if (lv >= 1) return "ask";
  if (room.sensors.some(s => s.temp < 4)) return "ask";
  if (room.sensors.some(s => s.rh > 65)) return "ask";
  return "ok";
}

export function ValveCard() {
  const { state, dispatch } = useApp();
  const [confirm, setConfirm] = useState(false);
  const open = state.valve === "open";
  const guest = state.persona.role === "guest";
  const toggle = () => {
    if (open) { dispatch({ type: "valve", to: "closed" }); dispatch({ type: "toast", toast: "Water closed. Everyone at home was told." }); }
    else setConfirm(true);
  };
  return (
    <>
      <div className="card valve">
        <span className={"badge-ic " + (open ? "" : "alarm")}><Icon name="valve" /></span>
        <div className="state"><b>{open ? "Water is on" : "Water is off"}</b><span className="small muted">{state.persona.place === "home" ? "Main valve · garage wall" : "Your unit's valve"}{state.power ? "" : " · on battery"}</span></div>
        <button className="bigtoggle" role="switch" aria-checked={open} aria-label={open ? "Water is on. Turn off the water" : "Water is off. Turn the water back on"} onClick={toggle} />
      </div>
      {confirm && (
        <Sheet title="Turn the water back on?" onClose={() => setConfirm(false)}>
          <div className="stack">
            <p className="muted">Check that the area is dry and the leak is fixed. Vaylo watches closely for the next hour.</p>
            {!guest && <p className="small muted">Anyone at home can close the water. Turning it back on is logged so everyone can see who did it.</p>}
            <button className="btn blue block" onClick={() => { dispatch({ type: "valve", to: "open" }); setConfirm(false); }}>Yes, it's dry. Turn it on</button>
            <button className="btn ghost block" onClick={() => setConfirm(false)}>Not yet</button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function HeroActions({ b, go, onGotThis }) {
  const { state, dispatch } = useApp();
  if (state.valve === "closed") return null;
  if (!b) return null;
  const close = () => { dispatch({ type: "valve", to: "closed" }); dispatch({ type: "toast", toast: "Water closed. Everyone at home was told." }); };
  switch (b.action) {
    case "check": return <div className="hero-actions"><button className="btn white" onClick={onGotThis}>I've got this</button><button className="btn light" onClick={close}>Close water</button></div>;
    case "freeze": return <div className="hero-actions"><button className="btn white" onClick={close}>Close now</button><button className="btn light" onClick={() => dispatch({ type: "resolve", title: "Heating turned on", sub: "Vaylo keeps watching the pipe temperature.", log: "Freeze warning handled." })}>I'm heating it</button></div>;
    case "humid": return <div className="hero-actions"><button className="btn white" onClick={() => go("room", { id: "living" })}>See climate</button><button className="btn light" onClick={() => dispatch({ type: "resolve", title: "AC keeps it dry", sub: "Back under 60 % in about 2 hours.", log: "Humidity alert acknowledged." })}>OK</button></div>;
    case "appliance": return <div className="hero-actions"><button className="btn white" onClick={() => go("appliance", { id: "heater" })}>See details</button><button className="btn light" onClick={() => dispatch({ type: "resolve", title: "We'll remind you in a month", log: "Water heater notice snoozed." })}>Later</button></div>;
    case "battery": return <div className="hero-actions"><button className="btn white" onClick={() => dispatch({ type: "resolve", title: "Batteries on their way", sub: "2 × CR123A, arrives Thursday.", log: "Ordered sensor batteries." })}>Order batteries</button><button className="btn light" onClick={() => dispatch({ type: "resolve", title: "Reminder set", log: "Battery reminder set." })}>Remind me</button></div>;
    default: return null;
  }
}

export default function Home({ go, openSOS, onGotThis }) {
  const { state, dispatch } = useApp();
  const p = state.persona, place = PLACES[p.place];
  const st = homeStatus(state);
  const b = state.banner;
  const rooms = state.rooms[p.place] || [];
  const allSensors = rooms.flatMap(r => r.sensors);
  const dry = rooms.filter(r => roomTone(r) === "ok" || roomTone(r) === "wet").length;
  const rh = Math.round(allSensors.reduce((a, s) => a + s.rh, 0) / allSensors.length);
  const resident = p.role === "resident";
  const closed = state.valve === "closed";
  const tone = closed ? "closed" : st.tone;
  const title = closed ? "Water is off" : b ? b.title : "Everything is dry";
  const sub = closed ? "The main valve is closed. Dry the area, then turn the water back on." : b ? b.sub : `${rooms.length} rooms, ${allSensors.length} sensors. Vaylo is learning what normal looks like in your home.`;

  if (state.settings.simple) return <SimpleHome tone={tone} title={title} sub={sub} />;

  return (
    <div className="stack">
      <section className="hero" data-tone={tone} aria-live="polite">
        <div className="hero-top">
          <span className="status-chip"><span className="dot" />{closed ? "Water off" : st.label}</span>
          <span className="chips" style={{ gap: 6 }}>
            {!state.online && <span className="status-chip" aria-label="Offline"><Icon name="wifiOff" size={16} /> Local</span>}
            {!state.power && <span className="status-chip" aria-label="On battery"><Icon name="bolt" size={16} /> Battery</span>}
            {state.away && <span className="status-chip"><Icon name="plane" size={16} /> Away</span>}
          </span>
        </div>
        <div className="hero-mid">
          <div>
            <h1>{title}</h1>
            <p className="sub">{sub}</p>
            {b?.timer && !closed && <p className="timer">{b.timer}</p>}
          </div>
          <Ring tone={tone} size={84} />
        </div>
        {closed ? null : <HeroActions b={b} go={go} onGotThis={onGotThis} />}
        {!b && !closed && <div className="hero-actions"><button className="btn light" onClick={() => go("rooms")}>See rooms</button><button className="btn light" onClick={() => dispatch({ type: "away", on: !state.away })}>{state.away ? "I'm home" : "I'm leaving"}</button></div>}
      </section>

      <ValveCard />

      {resident && (
        <button className="card row" style={{ minHeight: 76 }} onClick={openSOS}>
          <span className="badge-ic alarm"><Icon name="sos" /></span>
          <span className="grow"><span className="t">Home SOS</span><span className="s">Water coming from a neighbor or the ceiling? Tell the building in one tap.</span></span>
          <span className="end"><Icon name="chev" size={18} /></span>
        </button>
      )}

      <div className="stats">
        <div className="stat"><Icon name="drop" /><div><div className="v">{dry}/{rooms.length}</div><div className="l">rooms dry</div></div></div>
        <div className="stat"><Icon name="humid" /><div><div className="v">{rh}%</div><div className="l">humidity</div></div></div>
        <div className="stat"><Icon name={p.place === "home" ? "pulse" : "people"} /><div><div className="v">{p.place === "home" ? "5" : resident ? "1" : "4"}</div><div className="l">{p.place === "home" ? "appliances OK" : "gets alerts"}</div></div></div>
      </div>

      {resident && (
        <p className="small muted" style={{ padding: "0 4px" }}>
          <Icon name="building" size={16} style={{ verticalAlign: "-3px", marginRight: 6 }} />
          {p.place === "dorm" ? "Campus West manages the building water. You see your room and get alerts." : "Bayview Condos manages the main riser. You control your own unit."}
        </p>
      )}

      <SectionH title="Rooms" action={<button className="btn sm ghost" onClick={() => go("rooms")}>All</button>} />
      <div className="rooms">
        {rooms.slice(0, 4).map(r => {
          const t = roomTone(r), s0 = r.sensors[0];
          return (
            <button key={r.id} className="room" data-tone={t} onClick={() => go("room", { id: r.id })} aria-label={`${r.name}, ${t === "ok" ? "dry" : t === "wet" ? "wet, normal" : "needs attention"}`}>
              <span><span className="n">{r.name}</span><br /><span className="z">{r.zone}</span></span>
              <span className="meta"><span>{s0.temp.toFixed(0)}° · {s0.rh}%</span><span className={"chip " + (t === "ok" ? "ok" : t === "wet" ? "blue" : t)}>{t === "ok" ? "Dry" : t === "wet" ? "Drying" : t === "alarm" ? "Water" : "Check"}</span></span>
            </button>
          );
        })}
      </div>

      <SectionH title="Today" />
      <div className="list feed">
        {state.feed.slice(0, 4).map((f, i) => (
          <div key={i} className="row"><span className={"tdot " + (f.tone === "ok" ? "" : f.tone)} /><span className="grow"><span className="t">{f.text}</span><span className="s">{f.t}</span></span></div>
        ))}
      </div>
    </div>
  );
}

// Universal design: one screen, two huge buttons. For low vision, cognitive load or just a calm life.
function SimpleHome({ tone, title, sub }) {
  const { state, dispatch } = useApp();
  const open = state.valve === "open";
  return (
    <div className="simple">
      <section className="hero" data-tone={tone} style={{ minHeight: 0, alignItems: "center", textAlign: "center" }} aria-live="polite">
        <Ring tone={tone} size={140} />
        <h1 style={{ marginTop: 18, fontSize: "1.9rem" }}>{title}</h1>
        <p className="sub" style={{ fontSize: "1.05rem" }}>{sub}</p>
      </section>
      <button className="big" style={{ background: open ? "var(--alarm)" : "var(--blue)", color: "#fff" }} onClick={() => dispatch({ type: "valve", to: open ? "closed" : "open" })}>
        <Icon name="valve" size={40} /> {open ? "Turn water off" : "Turn water on"}
      </button>
      <button className="big" style={{ background: "#fff", color: "var(--ink)", boxShadow: "var(--shadow)" }} onClick={() => dispatch({ type: "toast", toast: "Calling Anna…" })}>
        <Icon name="call" size={40} /> Call for help
      </button>
      <p className="muted" style={{ textAlign: "center" }}>You can also say: "Alexa, turn off the water."</p>
    </div>
  );
}
