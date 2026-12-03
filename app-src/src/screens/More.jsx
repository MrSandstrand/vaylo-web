import { useState } from "react";
import { useApp } from "../store.jsx";
import { CHANNELS } from "../data.js";
import { Icon } from "../icons.jsx";
import { Row, SectionH, Sheet, Switch } from "../ui.jsx";

export function More({ go }) {
  const { state, dispatch } = useApp();
  const p = state.persona;
  const [report, setReport] = useState(false);
  const owner = p.role === "owner";
  return (
    <div className="stack">
      <div className="card row" style={{ minHeight: 80 }}>
        <span className="av" style={{ background: "#2A73C9", width: 50, height: 50 }}>{p.name[0]}</span>
        <span className="grow"><span className="t">{p.full}</span><span className="s">{p.title}</span></span>
        <button className="btn sm ghost" onClick={() => dispatch({ type: "logout" })}><Icon name="switch" size={16} /> Switch</button>
      </div>

      <div className="list">
        <Row icon="bell" title="Where alerts reach you" sub="Phone, watch, TV, Alexa, Google, fridge…" onClick={() => go("notifications")} />
        <Row icon="hand" tone="sand" title="Made for everyone" sub="Vision, hearing, mobility, simple mode" onClick={() => go("access")} />
        <Row icon="plane" title="Away mode" sub="Stricter rules while the house is empty" end={<Switch on={state.away} onChange={on => dispatch({ type: "away", on })} label="Away mode" />} />
      </div>

      <SectionH title="Your system" />
      <div className="list">
        <Row icon="shield" tone="ok" title="Control Unit" sub={`${state.online ? "Online" : "Offline, protecting locally"} · ${state.power ? "Mains power" : "Battery backup, 18 h left"} · Local AI on`} />
        <Row icon="valve" title="Main valve" sub="Self-test every Sunday · closed in 6.2 s last time" />
        <Row icon="drop" title={`${(state.rooms[p.place] || []).flatMap(r => r.sensors).length} sensors`} sub="All reporting · lowest battery 74 %" onClick={() => go("rooms")} />
        {owner && <Row icon="speaker" title="Smart home" sub="Matter: Alexa, Google Home, Apple Home, SmartThings" end="4 linked" />}
      </div>

      <SectionH title="Documents" />
      <div className="list">
        <Row icon="doc" tone="sand" title="Insurance report" sub="Proof of protection, events and self-tests" onClick={() => setReport(true)} />
        <Row icon="wrench" title="Installed by" sub="Naples Plumbing Co. · Vaylo Pro" end={<Icon name="call" />} />
      </div>

      <SectionH title="Safety you can trust" />
      <div className="card pad stack">
        <p className="small"><Icon name="hand" size={16} style={{ verticalAlign: "-3px", marginRight: 6 }} /><b>Manual override always works.</b> Turn the valve by hand, with or without power.</p>
        <p className="small"><Icon name="lock" size={16} style={{ verticalAlign: "-3px", marginRight: 6 }} /><b>Nobody can shut your water from the internet.</b> Commands need a key held by your household, not by Vaylo.</p>
        <p className="small"><Icon name="wifiOff" size={16} style={{ verticalAlign: "-3px", marginRight: 6 }} /><b>Works offline.</b> Detection and shutoff run inside the Control Unit.</p>
      </div>
      <button className="btn ghost block" onClick={() => dispatch({ type: "logout" })}><Icon name="logout" /> Sign out</button>
      <p className="tiny muted" style={{ textAlign: "center" }}>Vaylo prototype 0.1 · made by Gorilla Forge</p>

      {report && (
        <Sheet title="Insurance report" onClose={() => setReport(false)}>
          <div className="stack">
            <div className="card pad stack">
              <p className="kicker">Vaylo protection certificate</p>
              <h3>1824 Bayview Dr, Naples FL</h3>
              <p className="small muted">Protected since 14 Oct 2026 · Main valve ¾" · 8 sensors · installed by a licensed plumber</p>
              <p className="small">Leaks stopped: <b>2</b> · Weekly valve tests passed: <b>7/7</b> · Freeze warnings: <b>0</b></p>
            </div>
            <button className="btn primary block" onClick={() => { setReport(false); dispatch({ type: "toast", toast: "PDF ready. Sent to your email." }); }}><Icon name="doc" /> Download PDF</button>
            <p className="tiny muted">Many insurers give a discount for automatic water shutoff. Send this to yours.</p>
          </div>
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
    <div className="stack">
      <p className="muted">An alarm should find you, wherever you are and whatever you're doing. Pick every screen and speaker that should speak up.</p>
      {groups.map(g => (
        <div key={g}>
          <SectionH title={g} />
          <div className="list">
            {CHANNELS.filter(c => c.group === g).map(c => (
              <Row key={c.id} icon={c.icon} title={c.name} sub={c.sub} end={<Switch on={state.channels[c.id]} onChange={on => dispatch({ type: "channel", id: c.id, on })} label={c.name} />} />
            ))}
          </div>
        </div>
      ))}
      <button className="btn primary block" onClick={() => setTv(true)}><Icon name="play" size={18} /> Send a test alert</button>

      <SectionH title="If nobody reacts" />
      <div className="list">
        <Row icon="people" title="1. Everyone at home" sub="Immediately, on every screen above" />
        <Row icon="call" title="2. Owners get a phone call" sub="After 2 minutes" />
        <Row icon="valve" tone="alarm" title="3. Vaylo closes the water" sub="Standing water or rising fast" />
        <Row icon="wrench" tone="sand" title="4. Trusted neighbor or plumber" sub="Optional, if you're away" />
      </div>

      {tv && (
        <Sheet title="Test alert" onClose={() => setTv(false)}>
          <div className="stack">
            <p className="muted small">This is how the alarm appears on a TV while you watch.</p>
            <div className="tvframe"><div className="tvscreen">
              <div className="ban" role="img" aria-label="TV banner: Vaylo test alert, water on the bathroom floor">
                <svg width="22" height="22" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#13263A" /><path fill="#fff" d="M70 150 L148 150 Q166 150 174 166 L250 326 C268 276 296 214 326 176 Q346 152 380 150 L392 150 L392 250 L298 382 Q282 410 248 410 L216 410 Q186 410 174 384 Z" /><path d="M404 114 C415 142 442 170 442 205 A39 39 0 0 1 364 205 C364 170 393 142 404 114 Z" fill="#5FA3F0" /></svg>
                <span><b>Vaylo · TEST</b><br />Water on the bathroom floor. Say "Alexa, turn off the water" or open the app.</span>
              </div>
            </div></div>
            <div className="chips">{CHANNELS.filter(c => state.channels[c.id]).map(c => <span key={c.id} className="chip ok"><Icon name="check" size={14} /> {c.name.split(" ")[0] === "Amazon" ? c.name : c.name.split(" & ")[0]}</span>)}</div>
            <p className="tiny muted">Brand logos appear in the final app once each integration is certified.</p>
          </div>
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
    { id: "vision", icon: "eye", t: "I'm blind or have low vision", d: "Spoken alerts, larger text, full screen reader support, voice control", patch: { textScale: 1.3, spoken: true, contrast: true } },
    { id: "hearing", icon: "ear", t: "I'm deaf or hard of hearing", d: "Flashing lights, strong vibration, TV banners and text messages", patch: { flash: true, haptics: true } },
    { id: "mobility", icon: "hand", t: "I use a wheelchair or have limited mobility", d: "Voice control, big button within reach, never crawl under a sink", patch: { simple: true } },
    { id: "simple", icon: "home", t: "Keep it simple", d: "One screen: is everything OK, and one big button", patch: { simple: true, textScale: 1.15 } },
  ];
  return (
    <div className="stack">
      <div className="card pad" style={{ background: "var(--ink)", color: "#fff" }}>
        <p className="kicker" style={{ color: "#CDB9A6" }}>Universal design</p>
        <h2 style={{ color: "#fff", marginTop: 8 }}>Everyone at home can stay in control.</h2>
        <p style={{ color: "#C9D3DE", marginTop: 8, fontSize: ".92rem" }}>Close the water with a word, a big button, a tap or a TV remote. No ladders, no crawling under sinks.</p>
      </div>
      <SectionH title="Quick setups" />
      <div className="opts">
        {presets.map(p => (
          <button key={p.id} className="opt" style={{ alignItems: "flex-start" }} onClick={() => { set(p.patch); dispatch({ type: "toast", toast: "Applied: " + p.t }); }}>
            <span className="badge-ic sand"><Icon name={p.icon} /></span>
            <span><span style={{ display: "block" }}>{p.t}</span><span className="small muted" style={{ fontWeight: 400 }}>{p.d}</span></span>
          </button>
        ))}
      </div>
      <SectionH title="Text size" />
      <div className="seg" role="group" aria-label="Text size">
        {[[1, "Standard"], [1.15, "Large"], [1.3, "Larger"], [1.5, "Largest"]].map(([v, l]) => <button key={v} aria-pressed={s.textScale === v} onClick={() => set({ textScale: v })}>{l}</button>)}
      </div>
      <SectionH title="Seeing, hearing, feeling" />
      <div className="list">
        <Row icon="home" title="Simple mode" sub="One screen, two big buttons" end={<Switch on={s.simple} onChange={v => set({ simple: v })} label="Simple mode" />} />
        <Row icon="contrast" title="High contrast" sub="Stronger colors and borders" end={<Switch on={s.contrast} onChange={v => set({ contrast: v })} label="High contrast" />} />
        <Row icon="motion" title="Reduce motion" sub="No pulsing or sliding" end={<Switch on={s.reduceMotion} onChange={v => set({ reduceMotion: v })} label="Reduce motion" />} />
        <Row icon="speaker" title="Spoken alerts" sub="Speakers and the phone read alerts aloud" end={<Switch on={s.spoken} onChange={v => set({ spoken: v })} label="Spoken alerts" />} />
        <Row icon="light" title="Flash the lights" sub="Smart lights flash red on alarm" end={<Switch on={s.flash} onChange={v => set({ flash: v })} label="Flash the lights" />} />
        <Row icon="phone" title="Strong vibration" sub="Distinct pattern for alarms" end={<Switch on={s.haptics} onChange={v => set({ haptics: v })} label="Strong vibration" />} />
      </div>
      <SectionH title="Control without the app" />
      <div className="list">
        <Row icon="mic" title="Voice" sub={`"Alexa, turn off the water." "Hey Siri, is the house dry?"`} />
        <Row icon="valve" title="Big button on the Control Unit" sub="Mount it at 90 cm (36 in), within reach from a wheelchair" />
        <Row icon="drop" title="Tap a sensor" sub="One tap on the drop pauses an alarm on the spot" />
        <Row icon="tv" title="TV remote" sub="Answer the TV banner with OK to close the water" />
      </div>
    </div>
  );
}
