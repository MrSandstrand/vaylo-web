import { useState } from "react";
import { useApp, homeStatus } from "../store.jsx";
import { Icon } from "../icons.jsx";
import { Row, Sec, Sheet, StatusRing, Switch } from "../ui.jsx";

export function roomTone(room) {
  const lv = Math.max(...room.sensors.map(s => s.level));
  if (lv >= 3) return "alarm";
  if (lv >= 1 && room.zone === "Shower zone") return "wet";
  if (room.sensors.some(s => s.level >= 1 && !s.paused)) return "ask";
  if (room.sensors.some(s => s.temp < 4 || (s.rh > 65 && room.zone !== "Shower zone") || (s.batt != null && s.batt < 15) || (s.limit != null && s.temp > s.limit))) return "ask";
  return "ok";
}
export const roomDot = t => ({ ok: "", wet: "blue", ask: "amber", alarm: "red" }[t] || "");
export function roomStatus(room) {
  const t = roomTone(room), s = room.sensors;
  if (t === "alarm") return "Water";
  if (t === "wet") return "Wet · drying";
  if (s.some(x => x.level === 1)) return "Damp";
  if (s.some(x => x.temp < 4)) return `${Math.min(...s.map(x => x.temp)).toFixed(0)} °C`;
  if (s.some(x => x.rh > 65)) return `${Math.max(...s.map(x => x.rh))} %`;
  if (s.some(x => x.batt != null && x.batt < 15)) return "Battery";
  if (s.some(x => x.limit != null && x.temp > x.limit)) return "Too warm";
  return "Dry";
}

const WORD = { ok: "All good", ask: "Check?", alarm: "Alarm", closed: "Water off", restored: "All good", info: "All good" };
const INFO_WORD = { offline: "Offline", power: "On battery", battery: "Battery", away: "Away" };

export function ValveRow() {
  const { state, dispatch } = useApp();
  const [confirm, setConfirm] = useState(false);
  const open = state.valve === "open";
  const set = on => {
    if (!on) { dispatch({ type: "valve", to: "closed" }); dispatch({ type: "toast", toast: "Water closed. Everyone at home was told." }); }
    else setConfirm(true);
  };
  return (
    <>
      <Row dot={open ? "" : "red"} title={open ? "Water is on" : "Water is off"} sub={(state.persona.place === "home" ? "Main valve" : "Your unit's valve") + (state.power ? "" : " · on battery")}
        end={<Switch on={open} onChange={set} label={open ? "Water is on. Turn off the water" : "Water is off. Turn it back on"} />} />
      {confirm && (
        <Sheet title="Turn the water back on?" onClose={() => setConfirm(false)}>
          <p className="muted">Check that it's dry and the leak is fixed. Vaylo watches closely for the next hour.</p>
          <div className="acts">
            <button className="pill ghost" onClick={() => setConfirm(false)}>Not yet</button>
            <button className="pill pri" onClick={() => { dispatch({ type: "valve", to: "open" }); setConfirm(false); }}>Turn it on</button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function Actions({ go, onGotThis }) {
  const { state, dispatch } = useApp();
  const b = state.banner;
  const close = () => { dispatch({ type: "valve", to: "closed" }); dispatch({ type: "toast", toast: "Water closed. Everyone at home was told." }); };
  if (state.valve === "closed") return <div className="acts"><button className="pill pri wide" onClick={() => dispatch({ type: "valve", to: "open" })}>Turn water back on</button></div>;
  if (!b) return null;
  const A = (a, b2) => <div className="acts">{a}{b2}</div>;
  switch (b.action) {
    case "check": return A(<button className="pill pri" onClick={onGotThis}>I've got this</button>, <button className="pill off" onClick={close}>Turn water off</button>);
    case "freeze": return A(<button className="pill pri" onClick={() => dispatch({ type: "resolve", title: "Heating is on", sub: "Vaylo keeps watching the pipe temperature.", log: "Freeze warning handled." })}>I'm heating it</button>, <button className="pill off" onClick={close}>Turn water off</button>);
    case "humid": return A(<button className="pill pri" onClick={() => dispatch({ type: "resolve", title: "AC keeps it dry", sub: "Back under 60 % in about 2 hours.", log: "Humidity alert acknowledged." })}>OK</button>, <button className="pill ghost" onClick={() => go("room", { id: "living" })}>See room</button>);
    case "appliance": return A(<button className="pill pri" onClick={() => go("appliance", { id: b.machine || "heater" })}>See details</button>, <button className="pill ghost" onClick={() => dispatch({ type: "resolve", title: "We'll remind you in a month", log: "Water heater notice snoozed." })}>Later</button>);
    case "battery": return A(<button className="pill pri" onClick={() => dispatch({ type: "resolve", title: "Batteries on their way", sub: "2 × CR123A, arrives Thursday.", log: "Ordered sensor batteries." })}>Order batteries</button>, <button className="pill ghost" onClick={() => dispatch({ type: "resolve", title: "Reminder set", log: "Battery reminder set." })}>Remind me</button>);
    default: return null;
  }
}

export default function Home({ go, openSOS, onGotThis }) {
  const { state, dispatch } = useApp();
  const p = state.persona;
  const st = homeStatus(state);
  const b = state.banner;
  const rooms = state.rooms[p.place] || [];
  const n = rooms.flatMap(r => r.sensors).length;
  const closed = state.valve === "closed";
  const tone = closed ? "closed" : st.tone;
  const word = closed ? "Water off" : (b?.tone === "info" && INFO_WORD[state.scenario]) || WORD[tone] || "All good";
  const title = closed ? "We closed the main valve" : b ? b.title : "Everything is dry";
  const sub = closed ? "Dry the area, then turn the water back on." : b ? b.sub : `${n} sensors checked in. Water is on.`;

  if (state.settings.simple) return <SimpleHome tone={tone} word={word} title={title} sub={sub} />;

  return (
    <div aria-live="polite">
      <StatusRing tone={tone} word={word} />
      <div className="msg"><h1>{title}</h1><p>{sub}</p></div>
      {b?.timer && !closed && <p className="note">{b.timer}</p>}
      <Actions go={go} onGotThis={onGotThis} />

      <Sec title="Rooms" action={<button className="linkbtn" onClick={() => go("rooms")}>All</button>}>
        <div className="list">
          {rooms.map(r => <Row key={r.id} dot={roomDot(roomTone(r))} title={r.name} end={<>{roomStatus(r)}<Icon name="chev" /></>} onClick={() => go("room", { id: r.id })} />)}
        </div>
      </Sec>

      <Sec title="Water">
        <div className="list">
          <ValveRow />
          {p.role === "resident" && <Row dot="red" title="Home SOS" sub="Water coming from a neighbor or the ceiling?" onClick={openSOS} />}
          {p.role !== "resident" && <Row title="Away mode" sub="Stricter rules while the house is empty" end={<Switch on={state.away} onChange={on => dispatch({ type: "away", on })} label="Away mode" />} />}
        </div>
      </Sec>

      <Sec title="Today">
        <div className="list">
          {state.feed.slice(0, 4).map((f, i) => <Row key={i} dot={f.tone === "ok" ? "" : f.tone === "alarm" ? "red" : "amber"} title={f.text} end={f.t} />)}
        </div>
      </Sec>
      {p.role === "resident" && <p className="tiny muted center" style={{ marginTop: 18 }}>{p.place === "dorm" ? "Campus West manages the building's water." : "Bayview Condos manages the main riser."} You control your own {p.place === "dorm" ? "room" : "unit"}.</p>}
    </div>
  );
}

// Universal design: one screen, two big buttons.
function SimpleHome({ tone, word, title, sub }) {
  const { state, dispatch } = useApp();
  const open = state.valve === "open";
  return (
    <div aria-live="polite">
      <StatusRing tone={tone} word={word} size={210} />
      <div className="msg"><h1 style={{ fontSize: "1.8rem" }}>{title}</h1><p style={{ fontSize: "1.05rem" }}>{sub}</p></div>
      <button className="big" style={{ background: open ? "var(--red)" : "var(--ink)", color: "#fff", marginTop: 28 }} onClick={() => dispatch({ type: "valve", to: open ? "closed" : "open" })}>
        {open ? "Turn water off" : "Turn water on"}
      </button>
      <button className="big" style={{ background: "#fff", color: "var(--ink)", boxShadow: "inset 0 0 0 2px var(--line)" }} onClick={() => dispatch({ type: "toast", toast: "Calling Anna…" })}>
        Call for help
      </button>
      <p className="muted center" style={{ marginTop: 14 }}>Or say: "Alexa, turn off the water."</p>
    </div>
  );
}
