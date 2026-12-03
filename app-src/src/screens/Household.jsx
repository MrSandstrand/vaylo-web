import { useState } from "react";
import { useApp } from "../store.jsx";
import { ROLE_INFO } from "../data.js";
import { Icon } from "../icons.jsx";
import { Row, Sec, Sheet, Switch } from "../ui.jsx";

const Av = ({ m, size = 40 }) => <span aria-hidden="true" style={{ width: size, height: size, borderRadius: "50%", flex: "none", display: "grid", placeItems: "center", background: m.color, color: "#fff", font: "700 .8rem var(--f-display)" }}>{m.initials}</span>;

function QR({ size = 170 }) {
  const n = 21, cells = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const fx = x % 14, fy = y % 14, finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
    const on = finder ? (fx === 0 || fy === 0 || fx === 6 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5)) : ((x * 7 + y * 13 + x * y) % 5 < 2);
    if (on) cells.push(<rect key={x + "-" + y} x={x} y={y} width="1" height="1" />);
  }
  return <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} width={size} height={size} role="img" aria-label="QR code" style={{ background: "#fff", borderRadius: 12, display: "block", margin: "0 auto" }}><g fill="#11202B">{cells}</g></svg>;
}

export function Household() {
  const { state, dispatch } = useApp();
  const [invite, setInvite] = useState(false);
  const [card, setCard] = useState(false);
  const [member, setMember] = useState(null);
  if (state.persona.role === "resident") return <ResidentHousehold />;
  return (
    <div>
      <h2>Everyone who lives here is in control.</h2>
      <p className="muted" style={{ marginTop: 8 }}>Every owner has the same rights. Nobody can lock anyone else out, and every change shows up for everyone.</p>

      <Sec title="People" action={<button className="linkbtn" onClick={() => setInvite(true)}>Invite</button>}>
        <div className="list">
          {state.members.map(m => <Row key={m.id} lead={<Av m={m} />} title={m.name + (m.you ? " (you)" : "")} sub={`${ROLE_INFO[m.role].label}${m.until ? ` · until ${m.until}` : ""} · ${m.alerts}`} onClick={() => setMember(m)} />)}
        </div>
      </Sec>

      <Sec title="Guests and visitors">
        <div className="list">
          <Row title="Guest card for the fridge" sub="Scan to see status and close the water. No app, no account." onClick={() => setCard(true)} />
          <Row title="Big button on the Control Unit" sub="Hold 3 seconds to close the water" />
          <Row title="Voice, for anyone at home" sub={`"Alexa, turn off the water."`} />
        </div>
      </Sec>

      <Sec title="Who did what">
        <div className="list">
          <Row title="David turned the water back on" sub="Yesterday 18:04 · after the kitchen check" />
          <Row title="Anna invited Sofia as a guest" sub="Mon 1 Dec · until Sun 7 Dec" />
          <Row title="Emma taught Vaylo: mopping the floor" sub="Sat 29 Nov · kitchen, just now" />
        </div>
      </Sec>

      {invite && <InviteSheet onClose={() => setInvite(false)} />}
      {card && (
        <Sheet title="Guest card" onClose={() => setCard(false)}>
          <div className="center">
            <p className="label" style={{ marginBottom: 14 }}>Bayview home</p>
            <QR />
            <h3 style={{ marginTop: 14 }}>Water problem? Scan me.</h3>
            <p className="small muted" style={{ marginTop: 4 }}>Or hold the big button on the Control Unit for 3 seconds.</p>
          </div>
          <div className="acts"><button className="pill ghost" onClick={() => dispatch({ type: "toast", toast: "Sent to the printer." })}>Print</button><button className="pill pri" onClick={() => dispatch({ type: "toast", toast: "Guest link copied." })}>Share link</button></div>
          <p className="tiny muted center" style={{ marginTop: 12 }}>The card stops working when the stay ends.</p>
        </Sheet>
      )}
      {member && <MemberSheet m={member} onClose={() => setMember(null)} />}
    </div>
  );
}

function InviteSheet({ onClose }) {
  const { dispatch } = useApp();
  const [role, setRole] = useState("owner");
  const [until, setUntil] = useState("Sun 7 Dec");
  return (
    <Sheet title="Invite someone" onClose={onClose}>
      <div className="list" role="radiogroup" aria-label="Access level">
        {["owner", "member", "caregiver", "guest"].map(r => (
          <button key={r} className="row" role="radio" aria-checked={role === r} onClick={() => setRole(r)}>
            <span className="grow"><span className="t" style={{ fontWeight: 600 }}>{ROLE_INFO[r].label}</span><span className="s">{ROLE_INFO[r].desc}</span></span>
            <span className="end" style={{ color: "var(--blue)" }}>{role === r ? <Icon name="check" size={20} /> : null}</span>
          </button>
        ))}
      </div>
      {role === "guest" && <><p className="label" style={{ margin: "18px 0 10px" }}>Access ends</p><div className="chips scope">{["Tonight", "Sun 7 Dec", "In 2 weeks"].map(u => <button key={u} className="chip" aria-pressed={until === u} onClick={() => setUntil(u)}>{u}</button>)}</div></>}
      <div className="acts">
        <button className="pill ghost" onClick={() => { onClose(); dispatch({ type: "toast", toast: "Invite sent by text message." }); }}>Text</button>
        <button className="pill pri" onClick={() => { onClose(); dispatch({ type: "toast", toast: "Invite link copied." }); }}>Share link</button>
      </div>
    </Sheet>
  );
}

function MemberSheet({ m, onClose }) {
  const [night, setNight] = useState(true);
  const [call, setCall] = useState(m.role === "caregiver");
  const [simple, setSimple] = useState(m.role === "caregiver");
  return (
    <Sheet title={m.name} onClose={onClose}>
      <p className="muted">{ROLE_INFO[m.role].label}. {ROLE_INFO[m.role].desc}</p>
      <Sec title={`How ${m.name.split(" ")[0]} gets alerts`}>
        <div className="list">
          <Row title="Alarms at night" sub="Break through silent mode" end={<Switch on={night} onChange={setNight} label="Alarms at night" />} />
          <Row title="Phone call if no reply" sub="After 2 minutes" end={<Switch on={call} onChange={setCall} label="Phone call if no reply" />} />
          <Row title="Simple mode and large text" sub="One screen, two big buttons" end={<Switch on={simple} onChange={setSimple} label="Simple mode and large text" />} />
        </div>
      </Sec>
      {m.role === "guest" && <button className="pill off block" style={{ marginTop: 20 }} onClick={onClose}>End guest access now</button>}
    </Sheet>
  );
}

function ResidentHousehold() {
  const { state } = useApp();
  const dorm = state.persona.place === "dorm";
  return (
    <div>
      <h2>You see your {dorm ? "room" : "home"}. The building sees what keeps it safe.</h2>
      <Sec title="Who lives here">
        <div className="list">
          <Row lead={<Av m={{ color: "#2A73C9", initials: state.persona.name[0] }} />} title={state.persona.full + " (you)"} sub="Resident · all alerts" />
          {!dorm && <Row lead={<Av m={{ color: "#5E9C76", initials: "L" }} />} title="Leo Torres" sub="Resident · all alerts" />}
        </div>
        <button className="linkbtn" style={{ marginTop: 6 }}>Add a {dorm ? "roommate" : "household member"}</button>
      </Sec>
      <Sec title="What the building can see">
        <div className="list">
          <Row dot="" title="Leaks and valve status" sub="So water never reaches your neighbors" end="Yes" />
          <Row dot="" title="Sensor health" sub="Batteries and offline sensors" end="Yes" />
          <Row dot="grey" title="Your daily patterns" sub="When you shower or cook stays private" end="No" />
          <Row dot="grey" title="Humidity in your rooms" sub="Only a mold-risk flag if it lasts for days" end="No" />
        </div>
      </Sec>
      <Sec title="Your building">
        <div className="list">
          <Row title={dorm ? "Campus West housing office" : "Bayview Condos management"} sub="Mon–Fri 8–17 · emergency 24/7" end={<Icon name="call" />} />
          <Row title="Your access" end={dorm ? "Until 31 May 2027" : "Lease to 30 Jun 2027"} />
        </div>
      </Sec>
    </div>
  );
}
