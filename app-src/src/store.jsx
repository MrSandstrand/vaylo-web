import { createContext, useContext, useEffect, useReducer } from "react";
import { ROOMS, CHANNELS, MEMBERS, PERSONAS } from "./data.js";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const clone = o => JSON.parse(JSON.stringify(o));
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const DEFAULT_SETTINGS = { textScale: 1, contrast: false, reduceMotion: false, simple: false, spoken: true, flash: true, haptics: true };

function init() {
  return {
    persona: null,
    scenario: "ok",
    valve: "open",
    rooms: clone(ROOMS),
    alert: null,           // full-screen alert object
    banner: null,          // inline status override
    feed: [
      { t: "08:12", text: "Dishwasher finished. Kitchen dry.", tone: "ok" },
      { t: "07:31", text: "Shower in Upstairs bath. Dry again after 34 min.", tone: "ok" },
      { t: "Yesterday", text: "Weekly valve self-test passed (6.2 s to close).", tone: "ok" },
    ],
    settings: load("vaylo.settings", DEFAULT_SETTINGS),
    channels: load("vaylo.channels", Object.fromEntries(CHANNELS.map(c => [c.id, !["call", "lg"].includes(c.id)]))),
    members: clone(MEMBERS),
    away: false,
    online: true,
    power: true,
    toast: null,
    tvPreview: null,
    learned: [],
  };
}

function setSensor(rooms, place, sensorId, patch) {
  for (const r of rooms[place] || []) for (const s of r.sensors) if (s.id === sensorId) Object.assign(s, patch);
}

// Builds the state for a demo scenario. Each scenario is a believable moment in a home.
function applyScenario(st, id) {
  const place = st.persona?.place === "portal" ? "home" : (st.persona?.place || "home");
  const s = { ...st, scenario: id, rooms: clone(ROOMS), alert: null, banner: null, valve: "open", online: true, power: true, away: false };
  const sid = { home: { bath: "s1", sink: "s3", attic: "s6", living: "s8", batt: "s7" }, condo: { bath: "c1", sink: "c2", attic: "c3", living: "c3", batt: "c3" }, dorm: { bath: "d1", sink: "d1", attic: "d2", living: "d2", batt: "d2" } }[place];
  const room = (key) => ({ home: { bath: "Upstairs bath", sink: "Kitchen · under sink" }, condo: { bath: "Bathroom", sink: "Kitchen · under sink" }, dorm: { bath: "Bathroom", sink: "Bathroom" } }[place][key]);
  switch (id) {
    case "shower":
      setSensor(s.rooms, place, sid.bath, { level: 2, temp: 31.5 });
      s.banner = { tone: "ok", title: "Shower time. All normal.", sub: `${room("bath")} is wet and warm. Vaylo gives it 60 minutes to dry.`, timer: "Drying · 12 of 60 min" };
      break;
    case "drip":
      setSensor(s.rooms, place, sid.sink, { level: 1, temp: 19.8 });
      s.banner = { tone: "ask", title: "Can you check under the kitchen sink?", sub: "A small amount of cold water. Nothing urgent yet, water is still on.", where: room("sink"), action: "check" };
      break;
    case "overflow":
      setSensor(s.rooms, place, sid.bath, { level: 3, temp: 36.2 });
      s.alert = { tone: "alarm", title: "Water on the bathroom floor", sub: "Standing water, still rising. It's 1:30 AM and nobody has reacted.", where: room("bath"), countdown: 45, auto: true };
      break;
    case "freeze":
      setSensor(s.rooms, place, sid.attic, { temp: 3.1 });
      s.banner = { tone: "ask", title: "Pipes are close to freezing", sub: "3.1 °C at the water heater pan and dropping. Vaylo will close the water at 2 °C to protect the pipes.", where: "Garage · water heater", action: "freeze" };
      break;
    case "humid":
      setSensor(s.rooms, place, sid.living, { rh: 68 });
      s.away = true;
      s.banner = { tone: "ask", title: "Humidity 68 %. AC switched on.", sub: "Mold risk while you're away. Vaylo started the AC in dry mode and will stop it under 60 %.", where: "Living room", action: "humid" };
      break;
    case "sos":
      s.alert = { tone: "alarm", title: "Water coming from above?", sub: "Report it with Home SOS. Vaylo checks the units around you and alerts the building, even if your neighbor is away.", where: "Ceiling · Bathroom", sos: true };
      break;
    case "appliance":
      s.banner = { tone: "ask", title: "Your water heater sounds different", sub: "Popping during heating has doubled in 3 weeks. Usually sediment. Flushing now avoids a failed tank.", where: "Garage · water heater", action: "appliance" };
      break;
    case "offline":
      s.online = false;
      s.banner = { tone: "info", title: "Internet is down. You're still protected.", sub: "Sensors, AI and the valve run locally in the Control Unit. Alerts reach you by text message until Wi-Fi is back." };
      break;
    case "power":
      s.power = false;
      s.banner = { tone: "info", title: "Power outage. Running on battery.", sub: "The Control Unit can still close the valve. About 18 hours of backup left." };
      break;
    case "battery":
      setSensor(s.rooms, place, sid.batt, { batt: 9 });
      s.banner = { tone: "info", title: "Replace a battery within 3 weeks", sub: "AC drain pan sensor at 9 %. Twist the lid, swap two CR123A, done. We'll remind you again.", where: "Garage · AC drain pan", action: "battery" };
      break;
    case "away":
      s.away = true;
      s.banner = { tone: "info", title: "Away mode is on", sub: "Any water closes the valve at once. Humidity kept under 60 %. Back Sunday." };
      break;
    default:
      s.scenario = "ok";
  }
  return s;
}

function reducer(st, a) {
  switch (a.type) {
    case "login": return applyScenario({ ...st, persona: a.persona }, "ok");
    case "logout": return { ...init(), settings: st.settings, channels: st.channels };
    case "scenario": return applyScenario(st, a.id);
    case "valve": {
      const closing = a.to === "closed";
      const feed = [{ t: "Now", text: closing ? `Water closed by ${a.by || "you"}.` : `Water turned back on by ${a.by || "you"}.`, tone: closing ? "alarm" : "ok" }, ...st.feed];
      return { ...st, valve: a.to, alert: closing ? (st.alert ? { ...st.alert, closed: true } : null) : null, banner: closing ? st.banner : (st.scenario !== "ok" ? { tone: "restored", title: "Water is back on", sub: "Everything is dry. Vaylo is watching as usual." } : null), feed };
    }
    case "autoClose": return { ...st, valve: "closed", alert: st.alert ? { ...st.alert, closed: true, auto: false } : null, feed: [{ t: "Now", text: "Valve closed automatically. Nobody responded in time.", tone: "alarm" }, ...st.feed] };
    case "dismissAlert": return { ...st, alert: null, banner: st.valve === "closed" ? { tone: "closed", title: "Water is off", sub: "The main valve is closed. Dry the area, then turn the water back on." } : st.banner };
    case "gotThis": {
      const learned = [{ reason: a.reason, duration: a.duration, room: a.room }, ...st.learned];
      return { ...st, alert: null, banner: { tone: "ok", title: "Got it. Thanks for telling Vaylo.", sub: `"${a.reason}" · ${a.duration.toLowerCase()}. Vaylo will remember this for ${a.room || "this room"}.` }, learned, feed: [{ t: "Now", text: `You paused the alert: ${a.reason}.`, tone: "ok" }, ...st.feed] };
    }
    case "resolve": return { ...applyScenario(st, "ok"), persona: st.persona, banner: { tone: "restored", title: a.title || "All clear", sub: a.sub || "Thanks. Everything is back to normal." }, feed: [{ t: "Now", text: a.log || "Marked as handled.", tone: "ok" }, ...st.feed] };
    case "settings": { const settings = { ...st.settings, ...a.patch }; save("vaylo.settings", settings); return { ...st, settings }; }
    case "channel": { const channels = { ...st.channels, [a.id]: a.on }; save("vaylo.channels", channels); return { ...st, channels }; }
    case "away": return { ...st, away: a.on, banner: a.on ? { tone: "info", title: "Away mode is on", sub: "Any water closes the valve at once. Humidity kept under 60 %." } : null };
    case "member": return { ...st, members: a.members };
    case "toast": return { ...st, toast: a.toast };
    case "tv": return { ...st, tvPreview: a.preview };
    default: return st;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);
  // Deep link: ?persona=owner&scenario=overflow (handy for investor demos)
  useEffect(() => {
    try {
      const q = new URLSearchParams(location.search);
      const p = PERSONAS.find(x => x.id === q.get("persona"));
      if (p) { dispatch({ type: "login", persona: p }); if (q.get("scenario")) dispatch({ type: "scenario", id: q.get("scenario") }); }
    } catch {}
  }, []);
  // Apply accessibility settings to the whole document
  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty("--scale", state.settings.textScale);
    r.dataset.contrast = state.settings.contrast ? "high" : "";
    r.dataset.motion = state.settings.reduceMotion ? "reduce" : "";
  }, [state.settings]);
  useEffect(() => { if (!state.toast) return; const t = setTimeout(() => dispatch({ type: "toast", toast: null }), 2600); return () => clearTimeout(t); }, [state.toast]);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

// Derived overall status for the home screen ring
export function homeStatus(st) {
  if (st.alert && !st.alert.closed) return { tone: "alarm", label: "Alarm", title: st.alert.title };
  if (st.valve === "closed") return { tone: "closed", label: "Water off", title: "Main valve closed" };
  if (st.banner) return { tone: st.banner.tone, label: { ok: "All good", ask: "Asking", info: "Heads up", restored: "All clear", closed: "Water off" }[st.banner.tone] || "All good", title: st.banner.title };
  return { tone: "ok", label: "All good", title: "Everything is dry" };
}
