import { useState } from "react";
import { useApp } from "../store.jsx";
import { CHANNELS } from "../data.js";
import { Icon } from "../icons.jsx";
import { Row, Sec, Sheet, Switch } from "../ui.jsx";

export function More({ go }) {
  const { state, dispatch } = useApp();
  const p = state.persona;
  const [report, setReport] = useState(false);
  const sensors = (state.rooms[p.place] || []).flatMap(r => r.sensors).length;
  return (
    <div>
      <div className="list">
        <Row lead={<span aria-hidden="true" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", background: "#2A73C9", color: "#fff", font: "700 1rem var(--f-display)" }}>{p.name[0]}</span>} title={p.full} sub={p.title} end={<button className="pill ghost sm" onClick={() => dispatch({ type: "logout" })}>Switch</button>} />
      </div>
      <Sec title="Settings">
        <div className="list">
          <Row title="Where alerts reach you" sub="Phone, watch, TV, Alexa, Google, fridge" onClick={() => go("notifications")} />
          <Row title="Made for everyone" sub="Vision, hearing, mobility, simple mode" onClick={() => go("access")} />
          <Row title="Away mode" end={<Switch on={state.away} onChange={on => dispatch({ type: "away", on })} label="Away mode" />} />
        </div>
      </Sec>
      <Sec title="Your system">
        <div className="list">
          <Row dot={state.online ? "" : "amber"} title="Control Unit" end={state.online ? "Online" : "Local only"} />
          <Row dot={state.power ? "" : "amber"} title="Power" end={state.power ? "Mains" : "Battery · 18 h"} />
          <Row dot="" title="Main valve" sub="Self-test every Sunday" end="6.2 s" />
          <Row dot="" title="Sensors" end={`${sensors} online`} onClick={() => go("rooms")} />
          <Row title="Smart home" sub="Alexa, Google Home, Apple Home, SmartThings" end="Matter" />
        </div>
      </Sec>
      <Sec title="Documents">
        <div className="list">
          <Row title="Insurance report" sub="Proof of protection, events and self-tests" onClick={() => setReport(true)} />
          <Row title="Installed by" sub="Naples Plumbing Co. · Vaylo Pro" end={<Icon name="call" />} />
        </div>
      </Sec>
      <Sec title="Safety you can trust">
        <div className="list">
          <Row title="Manual override always works" sub="Turn the valve by hand, with or without power" />
          <Row title="Nobody can shut your water from the internet" sub="Commands need a key held by your household" />
          <Row title="Works offline" sub="Detection and shutoff run inside the Control Unit" />
        </div>
      </Sec>
      <p className="center" style={{ marginTop: 22 }}><button className="linkbtn" style={{ color: "var(--red-text)" }} onClick={() => dispatch({ type: "logout" })}>Sign out</button></p>
      <p className="tiny muted center">Vaylo prototype 0.2 · made by Gorilla Forge</p>

      {report && (
        <Sheet title="Insurance report" onClose={() => setReport(false)}>
          <p className="label">Vaylo protection certificate</p>
          <h3 style={{ marginTop: 10 }}>1824 Bayview Dr, Naples FL</h3>
          <div className="list" style={{ marginTop: 12 }}>
            <Row title="Protected since" end="14 Oct 2026" />
            <Row title="Installed by a licensed plumber" end="Yes" />
            <Row title="Leaks stopped" end="2" />
            <Row title="Weekly valve tests passed" end="7 of 7" />
          </div>
          <button className="pill pri block" style={{ marginTop: 20 }} onClick={() => { setReport(false); dispatch({ type: "toast", toast: "PDF sent to your email." }); }}>Download PDF</button>
          <p className="tiny muted center" style={{ marginTop: 10 }}>Many insurers give a discount for automatic water shutoff.</p>
        </Sheet>
      )}
    </div>
  );
}

export function Notifications() {
  const { state, dispatch } = useApp();
  const [tv, setTv] = useState(false);
  const groups = [...new Set(CHANNELS.map(c => c.group))];
  return (
    <div>
      <p className="muted">An alarm should find you wherever you are. Pick every screen and speaker that should speak up.</p>
      {groups.map(g => (
        <Sec key={g} title={g}>
          <div className="list">
            {CHANNELS.filter(c => c.group === g).map(c => <Row key={c.id} title={c.name} sub={c.sub} end={<Switch on={state.channels[c.id]} onChange={on => dispatch({ type: "channel", id: c.id, on })} label={c.name} />} />)}
          </div>
        </Sec>
      ))}
      <button className="pill pri block" style={{ marginTop: 24 }} onClick={() => setTv(true)}>Send a test alert</button>
      <Sec title="If nobody replies">
        <div className="list">
          <Row dot="blue" title="Everyone at home" end="Now" />
          <Row dot="amber" title="Owners get a phone call" end="2 min" />
          <Row dot="red" title="Vaylo closes the water" end="Rising water" />
          <Row dot="grey" title="Trusted neighbor or plumber" end="Optional" />
        </div>
      </Sec>
      {tv && (
        <Sheet title="Test alert" onClose={() => setTv(false)}>
          <p className="muted small">How the alarm shows up on a TV while you watch.</p>
          <div className="tvframe" style={{ marginTop: 12 }}><div className="tvscreen">
            <div className="ban" role="img" aria-label="TV banner: Vaylo test, water on the bathroom floor">
              <svg width="22" height="22" viewBox="0 0 512 512" aria-hidden="true" style={{ flex: "none" }}><rect width="512" height="512" rx="112" fill="#13263A" /><path fill="#fff" d="M70 150 L148 150 Q166 150 174 166 L250 326 C268 276 296 214 326 176 Q346 152 380 150 L392 150 L392 250 L298 382 Q282 410 248 410 L216 410 Q186 410 174 384 Z" /><path d="M404 114 C415 142 442 170 442 205 A39 39 0 0 1 364 205 C364 170 393 142 404 114 Z" fill="#5FA3F0" /></svg>
              <span><b>Vaylo · test</b><br />Water on the bathroom floor. Press OK to turn the water off.</span>
            </div>
          </div></div>
          <div className="list" style={{ marginTop: 14 }}>{CHANNELS.filter(c => state.channels[c.id]).map(c => <Row key={c.id} dot="" title={c.name} end="Sent" />)}</div>
          <p className="tiny muted" style={{ marginTop: 10 }}>Brand logos appear once each integration is certified.</p>
        </Sheet>
      )}
    </div>
  );
}

export function Accessibility() {
  const { state, dispatch } = useApp();
  const s = state.settings;
  const set = patch => dispatch({ type: "settings", patch });
  const presets = [
    { t: "I'm blind or have low vision", d: "Spoken alerts, larger text, screen reader, voice control", patch: { textScale: 1.3, spoken: true, contrast: true } },
    { t: "I'm deaf or hard of hearing", d: "Flashing lights, strong vibration, TV banners, text messages", patch: { flash: true, haptics: true } },
    { t: "I use a wheelchair or have limited mobility", d: "Voice, big button within reach, never crawl under a sink", patch: { simple: true } },
    { t: "Keep it simple", d: "One screen: is everything OK, and one big button", patch: { simple: true, textScale: 1.15 } },
  ];
  return (
    <div>
      <h2>Everyone at home can stay in control.</h2>
      <p className="muted" style={{ marginTop: 8 }}>Close the water with a word, a big button, a tap or the TV remote.</p>
      <Sec title="Quick setups">
        <div className="list">{presets.map(p => <Row key={p.t} title={p.t} sub={p.d} onClick={() => { set(p.patch); dispatch({ type: "toast", toast: "Applied" }); }} />)}</div>
      </Sec>
      <Sec title="Text size">
        <div className="seg" role="group" aria-label="Text size">{[[1, "Standard"], [1.15, "Large"], [1.3, "Larger"], [1.5, "Largest"]].map(([v, l]) => <button key={v} aria-pressed={s.textScale === v} onClick={() => set({ textScale: v })}>{l}</button>)}</div>
      </Sec>
      <Sec title="Seeing, hearing, feeling">
        <div className="list">
          <Row title="Simple mode" sub="One screen, two big buttons" end={<Switch on={s.simple} onChange={v => set({ simple: v })} label="Simple mode" />} />
          <Row title="High contrast" end={<Switch on={s.contrast} onChange={v => set({ contrast: v })} label="High contrast" />} />
          <Row title="Reduce motion" end={<Switch on={s.reduceMotion} onChange={v => set({ reduceMotion: v })} label="Reduce motion" />} />
          <Row title="Spoken alerts" end={<Switch on={s.spoken} onChange={v => set({ spoken: v })} label="Spoken alerts" />} />
          <Row title="Flash the lights" end={<Switch on={s.flash} onChange={v => set({ flash: v })} label="Flash the lights" />} />
          <Row title="Strong vibration" end={<Switch on={s.haptics} onChange={v => set({ haptics: v })} label="Strong vibration" />} />
        </div>
      </Sec>
      <Sec title="Control without the app">
        <div className="list">
          <Row title="Voice" sub={`"Alexa, turn off the water." "Hey Siri, is the house dry?"`} />
          <Row title="Big button on the Control Unit" sub="Mount at 90 cm (36 in), reachable from a wheelchair" />
          <Row title="Tap a sensor" sub="One tap on the drop pauses an alarm on the spot" />
          <Row title="TV remote" sub="Press OK on the TV banner to close the water" />
        </div>
      </Sec>
    </div>
  );
}
