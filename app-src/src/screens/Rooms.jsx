import { useState } from "react";
import { useApp } from "../store.jsx";
import { Icon } from "../icons.jsx";
import { Levels, Row, SectionH, Spark, levelText } from "../ui.jsx";
import { roomTone } from "./Home.jsx";

export function Rooms({ go }) {
  const { state } = useApp();
  const rooms = state.rooms[state.persona.place] || [];
  return (
    <div className="stack">
      <p className="muted">Every room has its own rules. A shower floor is allowed to be wet. A sink cabinet is not.</p>
      <div className="list">
        {rooms.map(r => {
          const t = roomTone(r);
          return <Row key={r.id} icon={r.zone === "Shower zone" ? "drop" : r.zone === "Climate" ? "humid" : r.zone === "Technical" ? "wrench" : "home"} tone={t === "ok" ? "" : t === "wet" ? "" : t}
            title={r.name} sub={`${r.zone} · ${r.sensors.length} sensor${r.sensors.length > 1 ? "s" : ""} · ${t === "ok" ? "Dry" : t === "wet" ? "Drying, normal" : "Needs a look"}`} onClick={() => go("room", { id: r.id })} />;
        })}
      </div>
      {state.persona.role === "owner" && <button className="btn ghost block"><Icon name="plus" /> Add a sensor</button>}
      <p className="tiny muted" style={{ textAlign: "center" }}>Tap the drop on a sensor three times to pair it. No app hunting needed.</p>
    </div>
  );
}

const ZONES = ["Shower zone", "Dry zone", "Technical", "Climate"];
const SENS = ["Relaxed", "Balanced", "Strict"];

export function Room({ id }) {
  const { state, dispatch } = useApp();
  const room = (state.rooms[state.persona.place] || []).find(r => r.id === id);
  const [zone, setZone] = useState(room?.zone);
  const [sens, setSens] = useState("Balanced");
  const canEdit = ["owner", "member"].includes(state.persona.role) || state.persona.role === "resident";
  if (!room) return null;
  const learned = room.zone === "Shower zone"
    ? ["Showers on weekdays 6:45–7:30 and evenings", "Floor dries in about 35 minutes", "Warm water (30–38 °C) means showering"]
    : room.zone === "Climate" ? ["Humidity peaks after 6 pm when cooking", "AC dry mode keeps it at 55 %"]
      : room.zone === "Technical" ? ["Water heater pan is always dry", "AC drain pan gets condensation in August"]
        : ["Normally always dry", "Dishwasher runs around 9 pm"];
  const learnedByUser = state.learned.filter(l => (l.room || "").toLowerCase().includes(room.name.toLowerCase().split(" ")[0]));
  return (
    <div className="stack">
      {room.sensors.map(s => {
        const t = s.level >= 3 ? "alarm" : s.level >= 1 && room.zone !== "Shower zone" ? "ask" : "";
        return (
          <div key={s.id} className="card pad stack">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className={"badge-ic " + t}><Icon name="drop" /></span>
              <div style={{ flex: 1 }}><h3>{s.name}</h3><p className="small muted">{s.type} sensor · {levelText(s.level)}</p></div>
              <span className={"chip " + (s.level === 0 ? "ok" : t || "blue")}>{levelText(s.level)}</span>
            </div>
            <Levels level={s.level} tone={t} />
            <div className="stats" style={{ marginTop: 14 }}>
              <div className="stat" style={{ minHeight: 76 }}><Icon name="thermo" size={18} /><div><div className="v" style={{ fontSize: "1.1rem" }}>{s.temp.toFixed(1)}°</div><div className="l">{s.temp > 29 && s.level ? "warm water" : s.temp < 4 ? "freeze risk" : "temperature"}</div></div></div>
              <div className="stat" style={{ minHeight: 76 }}><Icon name="humid" size={18} /><div><div className="v" style={{ fontSize: "1.1rem" }}>{s.rh}%</div><div className="l">humidity</div></div></div>
              <div className="stat" style={{ minHeight: 76 }}><Icon name={s.batt == null ? "bolt" : "battery"} size={18} /><div><div className="v" style={{ fontSize: "1.1rem", color: s.batt != null && s.batt < 15 ? "var(--alarm)" : undefined }}>{s.batt == null ? "Wired" : s.batt + "%"}</div><div className="l">{s.batt == null ? "powered" : "battery"}</div></div></div>
            </div>
            <div style={{ marginTop: 14 }}>
              <p className="tiny muted" style={{ marginBottom: 6 }}>Humidity, last 24 hours</p>
              <Spark data={[s.rh - 6, s.rh - 4, s.rh - 5, s.rh + 9, s.rh + 3, s.rh - 2, s.rh - 3, s.rh + 6, s.rh + 1, s.rh - 1, s.rh, s.rh]} band={[40, 60]} color="#2A73C9" min={30} max={80} />
            </div>
          </div>
        );
      })}

      <SectionH title="Room rules" />
      <div className="card pad stack">
        <div>
          <p className="small" style={{ fontWeight: 600, marginBottom: 8 }}>What kind of room is this?</p>
          <div className="seg" role="group" aria-label="Zone type">{ZONES.map(z => <button key={z} aria-pressed={zone === z} disabled={!canEdit} onClick={() => setZone(z)}>{z.replace(" zone", "")}</button>)}</div>
          <p className="tiny muted" style={{ marginTop: 8 }}>{zone === "Shower zone" ? "Allowed to get wet. Vaylo asks only if it stays wet longer than 60 minutes." : zone === "Dry zone" ? "Should always be dry. Vaylo asks at the first damp reading." : zone === "Technical" ? "Water heaters, AC, pumps. Any water closes the valve." : "No water expected. Vaylo watches humidity and mold risk."}</p>
        </div>
        <div>
          <p className="small" style={{ fontWeight: 600, marginBottom: 8, marginTop: 8 }}>Sensitivity</p>
          <div className="seg" role="group" aria-label="Sensitivity">{SENS.map(z => <button key={z} aria-pressed={sens === z} disabled={!canEdit} onClick={() => setSens(z)}>{z}</button>)}</div>
        </div>
        {!canEdit && <p className="tiny muted">Only people who live here can change room rules.</p>}
      </div>

      <SectionH title="What Vaylo has learned" />
      <div className="list">
        {learnedByUser.map((l, i) => <Row key={"u" + i} icon="sparkle" tone="sand" title={l.reason} sub={`You taught this · ${l.duration}`} />)}
        {learned.map((l, i) => <Row key={i} icon="sparkle" title={l} sub="Learned from the last 3 weeks" />)}
      </div>
      <button className="btn ghost block" onClick={() => dispatch({ type: "toast", toast: "Test alarm sent to everyone at home." })}><Icon name="bell" /> Test this room's alarm</button>
    </div>
  );
}
