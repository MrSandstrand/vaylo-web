import { useState } from "react";
import { useApp } from "../store.jsx";
import { Icon } from "../icons.jsx";
import { Levels, Row, Sec, Spark, levelText } from "../ui.jsx";
import { roomDot, roomStatus, roomTone } from "./Home.jsx";
import { sensorLight } from "../live.js";

const LIGHT = { green: "#2F9A6A", blue: "#2369BA", yellow: "#E2A11B", red: "#D24A33", off: "#C9D1DA" };
const LightDot = ({ c }) => <i aria-hidden="true" style={{ display: "inline-block", width: 10, height: 10, borderRadius: 99, background: LIGHT[c] || LIGHT.green, boxShadow: `0 0 0 4px ${LIGHT[c] || LIGHT.green}22`, marginRight: 8 }} />;

export function Rooms({ go }) {
  const { state } = useApp();
  const rooms = state.rooms[state.persona.place] || [];
  return (
    <div>
      <p className="muted">Every room has its own rules. A shower floor is allowed to be wet. A sink cabinet is not.</p>
      <Sec title={`${rooms.length} rooms`}>
        <div className="list">
          {rooms.map(r => <Row key={r.id} dot={roomDot(roomTone(r))} title={r.name} sub={`${r.zone} · ${r.sensors.length} sensor${r.sensors.length > 1 ? "s" : ""}`} end={<>{roomStatus(r)}<Icon name="chev" /></>} onClick={() => go("room", { id: r.id })} />)}
        </div>
      </Sec>
      {state.persona.role !== "guest" && <button className="pill ghost block" style={{ marginTop: 22 }}><Icon name="plus" size={18} /> Add a sensor</button>}
      <p className="tiny muted center" style={{ marginTop: 12 }}>Tap the drop on a sensor three times to pair it.</p>
    </div>
  );
}

const ZONES = ["Shower zone", "Dry zone", "Technical", "Climate"];

export function Room({ id }) {
  const { state, dispatch } = useApp();
  const room = (state.rooms[state.persona.place] || []).find(r => r.id === id);
  const [zone, setZone] = useState(room?.zone);
  const [sens, setSens] = useState("Balanced");
  if (!room) return null;
  const learned = room.zone === "Shower zone"
    ? ["Showers on weekdays 6:45–7:30 and evenings", "The floor dries in about 35 minutes", "Warm water (30–38 °C) means showering"]
    : room.zone === "Climate" ? ["Humidity peaks after 6 pm when cooking", "AC dry mode keeps it at 55 %"]
      : room.zone === "Technical" ? ["The water heater pan is always dry", "The AC drain pan gets condensation in August"]
        : ["Normally always dry", "The dishwasher runs around 9 pm"];
  const mine = state.learned.filter(l => (l.room || "").toLowerCase().includes(room.name.toLowerCase().split(" ")[0].toLowerCase()));
  return (
    <div>
      <p className="muted">{room.zone} · {room.rule}</p>
      {room.sensors.map(s => {
        const tone = s.level >= 3 ? "red" : s.level >= 1 && room.zone !== "Shower zone" ? "amber" : "";
        return (
          <Sec key={s.id} title={s.name}>
            <div className="list">
              {(() => { const l = s.light || sensorLight(s, room.zone, state.away, state.valve === "closed"); return <Row title="Light on the sensor" sub={l.label.split(" · ")[1]} end={<><LightDot c={l.c} />{l.label.split(" · ")[0]}</>} />; })()}
              {s.type !== "Probe" && s.type !== "Room" && <Row dot={tone || (s.level ? "blue" : "")} title="Water" end={<><Levels level={s.level} tone={tone} /><span style={{ minWidth: 54, textAlign: "right" }}>{levelText(s.level)}</span></>} />}
              <Row title={s.type === "Probe" ? (s.limit != null ? "Air in the cabinet" : "Pipe temperature") : s.type === "Room" ? "Room temperature" : "Temperature"} sub={s.limit != null ? `Limit ${s.limit} °C` : s.temp > 29 && s.level ? "Warm water: someone is showering" : s.temp < 4 ? "Close to freezing" : undefined} end={`${s.temp.toFixed(1)} °C`} />
              {s.type === "Combo" && <Row title="Humidity" end={`${s.rh} %`} />}
              {s.paused && <Row dot="blue" title="Paused by a tap" sub="Damp and wet are ignored for 30 minutes. Standing water still closes the water." />}
              <Row title={s.batt == null ? "Power" : "Battery"} end={s.batt == null ? "Wired" : <span style={{ color: s.batt < 15 ? "var(--red-text)" : undefined }}>{s.batt} %</span>} />
            </div>
            {s.type === "Combo" && <><p className="tiny muted" style={{ margin: "12px 0 4px" }}>Humidity, last 24 hours</p>
            <Spark data={[s.rh - 6, s.rh - 4, s.rh - 5, s.rh + 9, s.rh + 3, s.rh - 2, s.rh - 3, s.rh + 6, s.rh + 1, s.rh - 1, s.rh, s.rh]} band={[40, 60]} min={30} max={80} /></>}
          </Sec>
        );
      })}

      <Sec title="Room rules">
        <div className="seg" role="group" aria-label="Room type">{ZONES.map(z => <button key={z} aria-pressed={zone === z} onClick={() => setZone(z)}>{z.replace(" zone", "")}</button>)}</div>
        <p className="tiny muted" style={{ marginTop: 8 }}>{zone === "Shower zone" ? "Allowed to get wet. Vaylo asks only if it stays wet for more than 60 minutes." : zone === "Dry zone" ? "Should always be dry. Vaylo asks at the first damp reading." : zone === "Technical" ? "Water heaters, AC, pumps. Any water closes the valve." : "No water expected. Vaylo watches humidity and mold risk."}</p>
        <div className="seg" role="group" aria-label="Sensitivity" style={{ marginTop: 16 }}>{["Relaxed", "Balanced", "Strict"].map(z => <button key={z} aria-pressed={sens === z} onClick={() => setSens(z)}>{z}</button>)}</div>
      </Sec>

      <Sec title="What Vaylo has learned">
        <div className="list">
          {mine.map((l, i) => <Row key={"u" + i} dot="blue" title={l.reason} sub={`You taught this · ${l.duration}`} />)}
          {learned.map((l, i) => <Row key={i} title={l} sub="From the last 3 weeks" />)}
        </div>
      </Sec>
      <button className="pill ghost block" style={{ marginTop: 22 }} onClick={() => dispatch({ type: "toast", toast: "Test alarm sent to everyone at home." })}>Test this room's alarm</button>
    </div>
  );
}
