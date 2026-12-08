import { useEffect, useState } from "react";
import { useApp } from "../store.jsx";
import { CHANNELS, REASONS, DURATIONS, PLACES } from "../data.js";
import { Icon } from "../icons.jsx";
import { Row, Sec, Sheet, StatusRing, Top } from "../ui.jsx";

const DEVICES = { alexa: ["speaker", "Kitchen speaker announced it"], samsung: ["tv", "Living room TV showed it"], firetv: ["tv", "Fire TV showed it"], watch: ["watch", "Apple Watch buzzed"], lights: ["light", "Lights flashed red"], google: ["speaker", "Nest Hub announced it"] };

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
  if (!a) return null;
  const place = state.live && state.liveDerived?.unit ? `Unit ${state.liveDerived.unit}` : PLACES[state.persona.place]?.kind === "house" ? "Home" : PLACES[state.persona.place]?.name;
  const guest = state.persona.role === "guest";

  let body;
  if (a.sos) body = (
    <>
      <button className="sosbtn" onClick={onSOS} aria-label="Send Home SOS">SOS<small>Home SOS</small></button>
      <div className="msg"><h1>{a.title}</h1><p>{a.sub}</p></div>
      <div className="acts"><button className="pill red wide" onClick={onSOS}>Report it</button><button className="pill ghost wide" onClick={() => dispatch({ type: "dismissAlert" })}>Not now</button></div>
    </>
  );
  else if (a.closed) body = (
    <>
      <StatusRing tone="closed" word="Water off" />
      <div className="msg"><h1>We closed the main valve</h1><p>Water in {a.where} with no reply. The valve closed in 6 seconds.</p></div>
      <div className="acts">
        <button className="pill pri wide" onClick={() => dispatch({ type: "valve", to: "open" })}>Turn water back on</button>
        <button className="pill ghost wide" onClick={() => dispatch({ type: "toast", toast: "Calling Naples Plumbing Co. (Vaylo Pro)…" })}>Call a Vaylo Pro plumber</button>
      </div>
      <Sec title="What to do now">
        <div className="list">
          <Row dot="blue" title="Turn off the tap and dry the floor" />
          <Row dot="blue" title="Take a photo for your insurance report" />
          <Row dot="blue" title="Turn the water back on here" />
        </div>
      </Sec>
      <p className="center" style={{ marginTop: 16 }}><button className="linkbtn" onClick={() => dispatch({ type: "dismissAlert" })}>Done</button></p>
    </>
  );
  else {
    const devs = Object.keys(DEVICES).filter(k => state.channels[k]).slice(0, 3);
    body = (
      <>
        <StatusRing tone="alarm" word="Alarm" small={a.auto ? `${left} s` : undefined} pulse />
        <div className="msg"><h1>{a.title}</h1><p>{a.sub}</p></div>
        {a.auto && <p className="note" style={{ color: "var(--red-text)" }} aria-live="assertive">Vaylo closes the water in {left} seconds</p>}
        <div className="acts">
          {guest ? <button className="pill pri" onClick={() => dispatch({ type: "toast", toast: "Calling Anna…" })}>Call Anna</button> : <button className="pill pri" onClick={onGotThis}>I'm on it</button>}
          <button className="pill off" onClick={() => dispatch({ type: "valve", to: "closed" })}>Turn water off</button>
        </div>
        <div className="who" aria-label="Who has been told">
          <div><i className="av">You</i><em>Seeing it</em></div>
          <div><i className="av ok">D</i><em>David · texted</em></div>
          <div><i className="av">E</i><em>Emma · not seen</em></div>
        </div>
        <div style={{ marginTop: 18 }}>
          {devs.map(k => <div key={k} className="dev"><Icon name={DEVICES[k][0]} size={18} /><span>{DEVICES[k][1]}</span><b>✓</b></div>)}
        </div>
      </>
    );
  }
  return (
    <div className="takeover" role="alertdialog" aria-modal="true" aria-label={a.title}>
      <Top place={place} onPlace={() => {}} />
      <main className="scroll">{body}</main>
    </div>
  );
}

// "I've got this": tell Vaylo why and for how long. It learns the pattern for that room.
export function GotThisSheet({ onClose }) {
  const { state, dispatch } = useApp();
  const [reason, setReason] = useState(REASONS[0]);
  const [dur, setDur] = useState(DURATIONS[1]);
  const room = state.alert?.where || state.banner?.where || "this room";
  return (
    <Sheet title="Got it. What's going on?" onClose={onClose} label="I've got this">
      <div className="chips" role="group" aria-label="Reason">
        {REASONS.map(r => <button key={r} className="chip" aria-pressed={reason === r} onClick={() => setReason(r)}>{r}</button>)}
      </div>
      <p style={{ font: "700 1.02rem var(--f-display)", margin: "22px 0 10px" }}>For how long?</p>
      <div className="chips scope" role="group" aria-label="Duration">
        {DURATIONS.map(d => <button key={d} className="chip" aria-pressed={dur === d} onClick={() => setDur(d)}>{d.replace("This time only", "Just now")}</button>)}
      </div>
      <button className="pill pri block" style={{ marginTop: 24 }} onClick={() => { dispatch({ type: "gotThis", reason, duration: dur, room }); onClose(); }}>Save</button>
      <p className="tiny muted center" style={{ marginTop: 12 }}>Vaylo learns this for {room}. Standing water still closes the valve.</p>
    </Sheet>
  );
}

export function SOSSheet({ onClose }) {
  const { state, dispatch } = useApp();
  const nb = state.live && state.liveDerived?.conds.find(c => c.sos);
  const from = nb?.where?.replace("Ceiling · from ", "");
  const [where, setWhere] = useState("Water from the ceiling");
  const [sent, setSent] = useState(false);
  return (
    <Sheet title={sent ? (state.live ? (nb ? `Found it: unit ${from} above` : "Sent to the building") : "Found it: unit 5B above") : "What's happening?"} onClose={onClose} label="Home SOS">
      {sent && state.live ? (
        <>
          <p className="muted">{nb ? `Vaylo already saw standing water in ${from}. Its Control Unit closes the water there.` : "Vaylo checks the units around you. The building manager has your report."}</p>
          <button className="pill pri block" style={{ marginTop: 20 }} onClick={() => { dispatch({ type: "resolve", title: "Help is on the way", sub: "The building has your report.", log: "Home SOS sent." }); onClose(); }}>Done</button>
        </>
      ) : sent ? (
        <>
          <p className="muted">Kitchen sink sensor wet in 5B. Nobody home.</p>
          <div className="list" style={{ marginTop: 14 }}>
            <Row dot="" title="Valve in 5B closed" sub="Building manager and 5B owner notified. Your report and photo are attached." />
          </div>
          <button className="pill pri block" style={{ marginTop: 20 }} onClick={() => { dispatch({ type: "resolve", title: "Leak above you stopped", sub: "Unit 5B's valve is closed. Tom (janitor) is on his way.", log: "Home SOS sent. Leak found in 5B." }); onClose(); }}>Done</button>
        </>
      ) : (
        <>
          <div className="chips" role="group" aria-label="Where">
            {["Water from the ceiling", "Through the wall", "Under my floor", "In the hallway"].map(w => <button key={w} className="chip" aria-pressed={where === w} onClick={() => setWhere(w)}>{w}</button>)}
          </div>
          <button className="pill ghost block" style={{ marginTop: 20 }}><Icon name="camera" size={18} /> Add a photo or video (optional)</button>
          <button className="pill red block" style={{ marginTop: 10 }} onClick={() => { setSent(true); if (state.live) dispatch({ type: "sos", where }); }}>Send SOS</button>
          <p className="tiny muted center" style={{ marginTop: 12 }}>Vaylo checks the units around you, even if your neighbor isn't home.</p>
        </>
      )}
    </Sheet>
  );
}
