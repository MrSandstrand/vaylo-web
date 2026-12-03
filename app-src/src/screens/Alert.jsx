import { useEffect, useState } from "react";
import { useApp } from "../store.jsx";
import { CHANNELS, REASONS, DURATIONS } from "../data.js";
import { Icon } from "../icons.jsx";
import { Ring, Sheet } from "../ui.jsx";

export function AlertScreen({ onGotThis, onSOS }) {
  const { state, dispatch } = useApp();
  const a = state.alert;
  const [left, setLeft] = useState(a?.countdown || 0);
  useEffect(() => { setLeft(a?.countdown || 0); }, [a?.title]);
  useEffect(() => {
    if (!a || a.closed || !a.auto) return;
    if (left <= 0) { dispatch({ type: "autoClose" }); return; }
    const t = setTimeout(() => setLeft(l => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, a]);
  useEffect(() => { if (a && !a.closed && state.settings.haptics) try { navigator.vibrate?.([400, 200, 400]); } catch {} }, [a?.title]);
  if (!a) return null;

  const on = CHANNELS.filter(c => state.channels[c.id]).slice(0, 7);
  const guest = state.persona.role === "guest";

  if (a.sos) return (
    <div className="alert" role="alertdialog" aria-modal="true" aria-labelledby="al-t" style={{ background: "radial-gradient(120% 70% at 50% 0%, #6B2A12, #13263A 70%)" }}>
      <div className="center">
        <Ring tone="alarm" icon="sos" size={130} />
        <h1 id="al-t" style={{ marginTop: 22 }}>{a.title}</h1>
        <p className="sub">{a.sub}</p>
      </div>
      <div className="acts">
        <button className="btn white block" onClick={onSOS}><Icon name="sos" /> Send Home SOS</button>
        <button className="btn light block" onClick={() => dispatch({ type: "dismissAlert" })}>Not now</button>
      </div>
    </div>
  );

  if (a.closed) return (
    <div className="alert closed" role="alertdialog" aria-modal="true" aria-labelledby="al-t">
      <div className="center">
        <Ring tone="closed" size={130} />
        <h1 id="al-t" style={{ marginTop: 22 }}>Water is off</h1>
        <p className="sub">The main valve closed in 6 seconds. The leak in {a.where} has stopped growing.</p>
        <div className="card pad" style={{ marginTop: 22, background: "rgba(255,255,255,.08)", color: "#fff", boxShadow: "none", textAlign: "left", width: "100%" }}>
          <p className="kicker" style={{ color: "#CDB9A6" }}>What to do now</p>
          <ol style={{ margin: "10px 0 0", paddingLeft: 20, lineHeight: 1.7, color: "#E7ECF1" }}>
            <li>Turn off the tap and dry the floor.</li>
            <li>Take a photo for your insurance report.</li>
            <li>Turn the water back on in the app.</li>
          </ol>
        </div>
      </div>
      <div className="acts">
        <button className="btn white block" onClick={() => dispatch({ type: "toast", toast: "Calling Naples Plumbing Co. (Vaylo Pro)…" })}><Icon name="wrench" /> Call a Vaylo Pro plumber</button>
        <button className="btn light block" onClick={() => dispatch({ type: "dismissAlert" })}>OK</button>
      </div>
    </div>
  );

  return (
    <div className="alert" role="alertdialog" aria-modal="true" aria-labelledby="al-t" aria-describedby="al-s">
      <div className="center">
        <Ring tone="alarm" size={130} />
        <h1 id="al-t" style={{ marginTop: 22 }}>{a.title}</h1>
        <p className="sub" id="al-s">{a.sub}</p>
        <p className="where"><span className="chip" style={{ background: "rgba(255,255,255,.14)", color: "#fff" }}><Icon name="drop" size={16} /> {a.where}</span></p>
        {a.auto && <><div className="count" aria-live="assertive">{left}s</div><p className="tiny" style={{ color: "#F3D9D5" }}>until Vaylo closes the water automatically</p></>}
      </div>
      <div className="notified" aria-label="Alert sent to">
        {on.map(c => <span key={c.id}><Icon name={c.icon} size={13} /> {c.name.replace(" & Android", "").replace(" & Wear OS", "")}</span>)}
      </div>
      <div className="acts">
        <button className="btn white block" style={{ color: "var(--alarm)" }} onClick={() => dispatch({ type: "valve", to: "closed" })}><Icon name="valve" /> Close water now</button>
        <div className="btn-row">
          {!guest && <button className="btn light" onClick={onGotThis}>I've got this</button>}
          <button className="btn light" onClick={() => dispatch({ type: "toast", toast: "Calling David…" })}><Icon name="call" size={18} /> Call David</button>
        </div>
      </div>
    </div>
  );
}

// "I've got this": the user tells Vaylo why, and for how long. Vaylo learns.
export function GotThisSheet({ onClose }) {
  const { state, dispatch } = useApp();
  const [reason, setReason] = useState(REASONS[0]);
  const [dur, setDur] = useState(DURATIONS[0]);
  const room = state.alert?.where || state.banner?.where || "this room";
  return (
    <Sheet title="I've got this" onClose={onClose}>
      <div className="stack">
        <p className="muted">Tell Vaylo why. It learns the pattern for <b>{room}</b>, and when it happens.</p>
        <div className="opts" role="group" aria-label="Reason">
          {REASONS.map(r => <button key={r} className="opt" aria-pressed={reason === r} onClick={() => setReason(r)}>{reason === r ? <Icon name="check" /> : <Icon name="drop" style={{ opacity: .35 }} />}{r}</button>)}
        </div>
        <p className="kicker" style={{ marginTop: 18 }}>For how long</p>
        <div className="seg" role="group" aria-label="Duration">
          {DURATIONS.map(d => <button key={d} aria-pressed={dur === d} onClick={() => setDur(d)}>{d.replace("This time only", "Once")}</button>)}
        </div>
        <button className="btn primary block" onClick={() => { dispatch({ type: "gotThis", reason, duration: dur, room }); onClose(); }}>Pause the alert</button>
        <p className="tiny muted" style={{ textAlign: "center" }}>Standing water still closes the valve. Safety rules can't be switched off.</p>
      </div>
    </Sheet>
  );
}

export function SOSSheet({ onClose }) {
  const { dispatch } = useApp();
  const [where, setWhere] = useState("From the ceiling");
  const [sent, setSent] = useState(false);
  return (
    <Sheet title="Home SOS" onClose={onClose}>
      {sent ? (
        <div className="stack" style={{ textAlign: "center" }}>
          <div style={{ display: "grid", placeItems: "center", marginTop: 6 }}><span className="badge-ic ok" style={{ width: 64, height: 64 }}><Icon name="check" size={32} /></span></div>
          <h2>Help is on the way</h2>
          <p className="muted">The building team got your report with photo. Vaylo is checking apartments 5B and 5C above you. Unit 5B's valve closed automatically.</p>
          <button className="btn primary block" onClick={() => { dispatch({ type: "resolve", title: "Leak above you stopped", sub: "Unit 5B's valve is closed. Tom (janitor) is on his way.", log: "Home SOS sent. Leak found in 5B." }); onClose(); }}>Done</button>
        </div>
      ) : (
        <div className="stack">
          <p className="muted">Where is the water coming from?</p>
          <div className="opts">
            {["From the ceiling", "From the wall", "Under the floor", "In the hallway"].map(w => <button key={w} className="opt" aria-pressed={where === w} onClick={() => setWhere(w)}>{where === w ? <Icon name="check" /> : <Icon name="drop" style={{ opacity: .35 }} />}{w}</button>)}
          </div>
          <button className="btn ghost block"><Icon name="camera" /> Add a photo (optional)</button>
          <button className="btn danger block" onClick={() => setSent(true)}><Icon name="sos" /> Send to the building</button>
          <p className="tiny muted" style={{ textAlign: "center" }}>Works even if your neighbor isn't home.</p>
        </div>
      )}
    </Sheet>
  );
}
