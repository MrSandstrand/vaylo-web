import { useState } from "react";
import { useApp } from "../store.jsx";
import { ROLE_INFO } from "../data.js";
import { Icon } from "../icons.jsx";
import { Row, SectionH, Sheet, Switch } from "../ui.jsx";

function QR({ size = 150 }) {
  // Decorative QR-like pattern (prototype)
  const n = 21, cells = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
    const on = finder ? ((x % 6 === 0 || y % 6 === 0 || (x % 14) % 6 === 0 || (y % 14) % 6 === 0) || ((x % 14) > 1 && (x % 14) < 5 && (y % 14) > 1 && (y % 14) < 5)) : ((x * 7 + y * 13 + x * y) % 5 < 2);
    if (on) cells.push(<rect key={x + "-" + y} x={x} y={y} width="1" height="1" />);
  }
  return <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} width={size} height={size} role="img" aria-label="QR code" style={{ background: "#fff", borderRadius: 8 }}><g fill="#13263A">{cells}</g></svg>;
}

export function Household() {
  const { state, dispatch } = useApp();
  const p = state.persona;
  const [invite, setInvite] = useState(false);
  const [guestCard, setGuestCard] = useState(false);
  const [member, setMember] = useState(null);

  if (p.role === "resident") return <ResidentHousehold />;

  return (
    <div className="stack">
      <div className="card pad" style={{ background: "var(--sand-soft)", boxShadow: "none" }}>
        <p className="kicker">Equal by design</p>
        <h2 style={{ marginTop: 8 }}>Everyone who lives here is in control.</h2>
        <p className="muted small" style={{ marginTop: 8 }}>Every owner has the same rights. Nobody can lock anyone else out, and every change shows up for everyone.</p>
      </div>

      <SectionH title="People" action={<button className="btn sm primary" onClick={() => setInvite(true)}><Icon name="plus" size={18} /> Invite</button>} />
      <div className="list">
        {state.members.map(m => (
          <button key={m.id} className="row" onClick={() => setMember(m)}>
            <span className="av" style={{ background: m.color }} aria-hidden="true">{m.initials}</span>
            <span className="grow"><span className="t">{m.name}{m.you ? " (you)" : ""}</span><span className="s">{ROLE_INFO[m.role].label}{m.until ? ` · until ${m.until}` : ""} · {m.alerts}</span></span>
            <span className="end"><Icon name="chev" size={18} /></span>
          </button>
        ))}
      </div>

      <SectionH title="Guests and visitors" />
      <div className="list">
        <Row icon="qr" tone="sand" title="Guest card for the fridge" sub="Guests scan it to see status and close the water. No app, no account." onClick={() => setGuestCard(true)} />
        <Row icon="valve" title="Big button on the Control Unit" sub="Press and hold 3 seconds to close the water" />
        <Row icon="mic" title="Voice, for anyone at home" sub={`"Alexa, turn off the water." "Hey Google, is the house dry?"`} />
      </div>

      <SectionH title="Who did what" />
      <div className="list">
        <Row icon="valve" title="David turned the water back on" sub="Yesterday 18:04 · after kitchen check" />
        <Row icon="people" title="Anna invited Sofia as guest" sub="Mon 1 Dec · until Sun 7 Dec" />
        <Row icon="sparkle" title="Emma taught Vaylo: mopping the floor" sub="Sat 29 Nov · Kitchen, this time only" />
      </div>

      {invite && <InviteSheet onClose={() => setInvite(false)} />}
      {guestCard && (
        <Sheet title="Guest card" onClose={() => setGuestCard(false)}>
          <div className="stack" style={{ textAlign: "center" }}>
            <div className="card pad" style={{ display: "grid", placeItems: "center", gap: 12 }}>
              <p className="kicker">Bayview home</p>
              <QR size={170} />
              <h3>Water problem? Scan me.</h3>
              <p className="small muted">Or press the big button on the Control Unit in the garage for 3 seconds.</p>
            </div>
            <div className="btn-row"><button className="btn ghost" onClick={() => dispatch({ type: "toast", toast: "Guest card sent to the printer." })}>Print</button><button className="btn primary" onClick={() => dispatch({ type: "toast", toast: "Guest link copied." })}>Share link</button></div>
            <p className="tiny muted">Card stops working when the guest's stay ends. You can revoke it anytime.</p>
          </div>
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
      <div className="stack">
        <div className="opts" role="radiogroup" aria-label="Access level">
          {["owner", "member", "caregiver", "guest"].map(r => (
            <button key={r} className="opt" role="radio" aria-checked={role === r} aria-pressed={role === r} onClick={() => setRole(r)} style={{ alignItems: "flex-start" }}>
              <Icon name={role === r ? "check" : "people"} style={{ marginTop: 2, opacity: role === r ? 1 : .35 }} />
              <span><span style={{ display: "block" }}>{ROLE_INFO[r].label}</span><span className="small muted" style={{ fontWeight: 400 }}>{ROLE_INFO[r].desc}</span></span>
            </button>
          ))}
        </div>
        {role === "guest" && (
          <div><p className="small" style={{ fontWeight: 600, margin: "6px 0 8px" }}>Access ends</p>
            <div className="seg">{["Tonight", "Sun 7 Dec", "In 2 weeks"].map(u => <button key={u} aria-pressed={until === u} onClick={() => setUntil(u)}>{u}</button>)}</div></div>
        )}
        <div className="btn-row">
          <button className="btn ghost" onClick={() => { onClose(); dispatch({ type: "toast", toast: "Invite sent by text message." }); }}><Icon name="msg" size={18} /> Text</button>
          <button className="btn primary" onClick={() => { onClose(); dispatch({ type: "toast", toast: "Invite link copied." }); }}><Icon name="share" size={18} /> Share link</button>
        </div>
      </div>
    </Sheet>
  );
}

function MemberSheet({ m, onClose }) {
  const [big, setBig] = useState(m.role === "caregiver");
  const [call, setCall] = useState(m.role === "caregiver");
  const [night, setNight] = useState(true);
  return (
    <Sheet title={m.name} onClose={onClose}>
      <div className="stack">
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}><span className="av" style={{ background: m.color, width: 54, height: 54 }}>{m.initials}</span><div><b>{ROLE_INFO[m.role].label}</b><p className="small muted">{ROLE_INFO[m.role].desc}</p></div></div>
        <p className="kicker" style={{ marginTop: 10 }}>How {m.name.split(" ")[0]} gets alerts</p>
        <div className="list">
          <Row icon="bell" title="Alarms at night" sub="Critical alerts break through silent mode" end={<Switch on={night} onChange={setNight} label="Alarms at night" />} />
          <Row icon="call" title="Phone call if no reaction" sub="After 2 minutes" end={<Switch on={call} onChange={setCall} label="Phone call if no reaction" />} />
          <Row icon="text" title="Large text and simple mode" sub="One screen, two big buttons" end={<Switch on={big} onChange={setBig} label="Large text and simple mode" />} />
        </div>
        {m.role === "guest" && <button className="btn danger block" onClick={onClose}>End guest access now</button>}
      </div>
    </Sheet>
  );
}

function ResidentHousehold() {
  const { state } = useApp();
  const dorm = state.persona.place === "dorm";
  return (
    <div className="stack">
      <div className="card pad" style={{ background: "var(--sand-soft)", boxShadow: "none" }}>
        <p className="kicker">Your space, your data</p>
        <h2 style={{ marginTop: 8 }}>You see your {dorm ? "room" : "home"}. The building sees what keeps it safe.</h2>
      </div>
      <SectionH title="Who lives here" />
      <div className="list">
        <Row title={state.persona.full + " (you)"} sub="Resident · all alerts">{<span className="av" style={{ background: "#2A73C9" }}>{state.persona.name[0]}</span>}</Row>
        {!dorm && <Row title="Leo Torres" sub="Resident · all alerts">{<span className="av" style={{ background: "#5E9C76" }}>L</span>}</Row>}
      </div>
      <button className="btn ghost block"><Icon name="plus" /> Add a {dorm ? "roommate" : "household member"}</button>

      <SectionH title="What the building can see" />
      <div className="list">
        <Row icon="check" tone="ok" title="Leaks and valve status" sub="So they can stop water reaching your neighbors" />
        <Row icon="check" tone="ok" title="Sensor health" sub="Batteries and offline sensors" />
        <Row icon="x" tone="alarm" title="Your daily patterns" sub="When you shower or cook stays private" />
        <Row icon="x" tone="alarm" title="Your room's humidity details" sub="Only a mold-risk flag if it lasts for days" />
      </div>
      <SectionH title="Your building" />
      <div className="list">
        <Row icon="building" tone="sand" title={dorm ? "Campus West housing office" : "Bayview Condos management"} sub="Mon–Fri 8–17 · Emergency 24/7" end={<Icon name="call" />} />
        <Row icon="key" title="Your access" sub={dorm ? "Until 31 May 2027 (end of lease)" : "Lease until 30 Jun 2027"} />
      </div>
    </div>
  );
}
