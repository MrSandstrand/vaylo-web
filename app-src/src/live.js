// Live mode: the app reads a home from the Vaylo cloud (Supabase) instead of demo data.
// Open with ?live=<home code>. The hardware emulator at getvaylo.io/emulator writes to the same home.
import { createClient } from "@supabase/supabase-js";

const URL = "https://sikriqmzltsymwbwkccr.supabase.co";
const KEY = "sb_publishable_8nkfaakgLlMD5VjRMLekbg_k09W9e0N";
let db = null;
const client = () => (db ||= createClient(URL, KEY, { auth: { persistSession: false } }));

export function liveCode() {
  try { return new URLSearchParams(location.search).get("live")?.trim().toLowerCase() || null; } catch { return null; }
}

// Loads the home and keeps it in sync. Calls onData({home, devices, events}) and onStatus(text).
export function connect(code, onData, onStatus) {
  const sb = client();
  const data = { home: null, devices: [], events: [] };
  let chan = null, dead = false;
  const push = () => !dead && onData({ home: data.home, devices: [...data.devices], events: [...data.events] });
  (async () => {
    onStatus("connecting");
    const h = await sb.from("homes").select("*").eq("code", code).maybeSingle();
    if (h.error || !h.data) return onStatus(h.error ? "error" : "missing");
    data.home = h.data;
    const [d, e] = await Promise.all([
      sb.from("devices").select("*").eq("home_id", h.data.id).order("sort"),
      sb.from("device_events").select("*").eq("home_id", h.data.id).order("created_at", { ascending: false }).limit(30)]);
    data.devices = d.data || []; data.events = e.data || [];
    push();
    const f = `home_id=eq.${h.data.id}`;
    chan = sb.channel("app-" + h.data.id)
      .on("postgres_changes", { event: "*", schema: "public", table: "devices", filter: f }, p => {
        if (p.eventType === "DELETE") data.devices = data.devices.filter(x => x.id !== p.old.id);
        else { const i = data.devices.findIndex(x => x.id === p.new.id); if (i >= 0) data.devices[i] = p.new; else data.devices.push(p.new); }
        push();
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "device_events", filter: f }, p => { data.events = [p.new, ...data.events].slice(0, 30); push(); })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "homes", filter: `id=eq.${h.data.id}` }, p => { data.home = p.new; push(); })
      .subscribe(s => onStatus(s === "SUBSCRIBED" ? "live" : s === "CHANNEL_ERROR" || s === "TIMED_OUT" ? "error" : "connecting"));
  })();
  return {
    stop() { dead = true; if (chan) sb.removeChannel(chan); },
    // App → cloud: what the person does in the app reaches the Control Unit (here: the emulator).
    async setValve(to, by) {
      const cus = data.devices.filter(d => d.kind === "control_unit");
      for (const cu of cus) cu.state = { ...cu.state, valves: cu.state.valves.map(v => v.state === "fault" ? v : { ...v, state: to }), siren: to === "open" ? false : cu.state.siren };
      push();
      for (const cu of cus) await sb.from("devices").update({ state: cu.state }).eq("id", cu.id);
      await this.log("valve", to === "closed" ? "closed" : "restored", to === "closed" ? `Water closed from the app by ${by}.` : `Water turned back on from the app by ${by}.`);
    },
    async setAway(on, by) {
      if (!data.home) return;
      data.home = { ...data.home, away: on }; push();
      await sb.from("homes").update({ away: on }).eq("id", data.home.id);
      await this.log("away", "info", `Away mode ${on ? "on" : "off"} (from the app, ${by}).`);
    },
    async log(kind, tone, message) {
      if (!data.home) return;
      await sb.from("device_events").insert({ home_id: data.home.id, source: "app", kind, tone, message });
    },
  };
}

const RULE = { "Shower zone": "Allows 60 min to dry", "Dry zone": "Asks at first damp reading", "Technical": "Any water closes the valve", "Climate": "Keeps humidity under 60 %" };
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "room";
const hhmm = s => new Date(s).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const LV = ["dry", "damp", "wet", "standing water"];

// Turns devices into what the app screens already understand: rooms, valve, alerts and banners.
export function derive({ home, devices, events }) {
  const sensors = devices.filter(d => d.kind !== "control_unit");
  const cus = devices.filter(d => d.kind === "control_unit");
  const cu = cus[0];

  const rooms = [];
  const room = (name, zone) => { let r = rooms.find(x => x.name === name); if (!r) rooms.push(r = { id: slug(name), name, zone, rule: RULE[zone] || "", sensors: [] }); return r; };
  for (const d of sensors) {
    if (d.kind === "combo") {
      room(d.room, d.zone).sensors.push({ id: d.id, name: d.name, type: "Combo", level: d.online ? d.state.water || 0 : 0, temp: +d.state.temp || 0, rh: d.state.rh ?? 50, batt: d.battery, signal: d.online ? d.signal : 0, offline: !d.online });
    } else (d.state.ports || []).forEach((p, i) => {
      if (p.type === "empty") return;
      room(d.room, d.zone).sensors.push({ id: `${d.id}:${i}`, name: p.label || `${d.name} port ${i + 1}`, type: p.type === "cable" ? "Cable" : "Probe",
        level: d.online && p.type === "cable" ? p.water || 0 : 0, temp: p.type === "probe" ? +p.temp : 20, rh: 50, batt: d.battery, signal: d.online ? d.signal : 0, offline: !d.online });
    });
  }

  const valves = cus.flatMap(c => c.state.valves || []);
  const valve = valves.some(v => v.state === "closed") ? "closed" : "open";
  const auto = cus.some(c => c.state.auto) && valve === "open";
  const online = cu ? cu.online && cu.state.wifi : true;
  const power = cu ? cu.state.power === "mains" : true;
  const away = !!home?.away;

  // Conditions, most serious first. Each has a stable key so "I've got this" can quiet it until it changes.
  const conds = [];
  for (const d of sensors) {
    if (!d.online) { conds.push({ key: `off:${d.id}`, tone: "info", kind: "offline-sensor", title: `${d.name} isn't checking in`, sub: "Check that it's in place and the battery is fresh. Everything else is protected.", where: d.room }); continue; }
    if (d.kind === "combo") {
      const s = d.state, w = s.water || 0;
      if (w >= 3 || (w >= 1 && (d.zone === "Technical" || away)))
        conds.push({ key: `w:${d.id}:${w}`, tone: "alarm", where: `${d.room} · ${d.name}`, title: w >= 3 ? `Water on the floor in ${d.room}` : `Water at the ${d.name.toLowerCase()}`, sub: w >= 3 ? "Standing water, still rising. Nobody has reacted yet." : away ? "Any water closes the valve while you're away." : "Water where there should never be any." });
      else if (w >= 1 && d.zone === "Dry zone") conds.push({ key: `w:${d.id}:${w}`, tone: "ask", action: "check", where: `${d.room} · ${d.name}`, title: `Can you check ${d.name.toLowerCase()}?`, sub: `It's ${LV[w]} there. Nothing urgent yet, water is still on.` });
      else if (w >= 2 && d.zone === "Shower zone") conds.push({ key: `sh:${d.id}`, tone: "ok", title: "Shower time. All normal.", sub: `${d.room} is wet and warm. Vaylo gives it 60 minutes to dry.`, timer: "Drying · watching" });
      else if (w >= 1) conds.push({ key: `w:${d.id}:${w}`, tone: "ask", action: "check", where: `${d.room} · ${d.name}`, title: `${d.room} is ${LV[w]}`, sub: "Vaylo is watching. Tell it if this is expected." });
      if (s.temp <= 4) conds.push({ key: `fr:${d.id}`, tone: "ask", action: "freeze", where: `${d.room} · ${d.name}`, title: "Pipes are close to freezing", sub: `${(+s.temp).toFixed(1)} °C at ${d.name.toLowerCase()} and dropping. Vaylo closes the water at 2 °C.` });
      if (s.rh >= 65) conds.push({ key: `rh:${d.id}`, tone: "ask", action: "humid", where: d.room, title: `Humidity ${s.rh} % in ${d.room}`, sub: "Mold risk if it stays this high. Air it out or run the AC in dry mode." });
      if (d.battery != null && d.battery < 15) conds.push({ key: `bt:${d.id}`, tone: "info", kind: "battery", action: "battery", where: `${d.room} · ${d.name}`, title: "Replace a battery within 3 weeks", sub: `${d.name} at ${d.battery} %. Twist the lid, swap two CR123A, done.` });
    } else (d.state.ports || []).forEach((p, i) => {
      if (p.type === "cable" && (p.water || 0) >= 1) conds.push({ key: `xc:${d.id}:${i}`, tone: "alarm", where: `${d.room} · ${p.label || "water cable"}`, title: `Water at the ${(p.label || "water cable").toLowerCase()}`, sub: "The water cable is wet. That should never happen here." });
      if (p.type === "probe" && p.temp <= 4) conds.push({ key: `xp:${d.id}:${i}`, tone: "ask", action: "freeze", where: `${d.room} · ${p.label || "pipe"}`, title: "Pipes are close to freezing", sub: `${(+p.temp).toFixed(1)} °C on the ${(p.label || "pipe").toLowerCase()}. Vaylo closes the water at 2 °C.` });
    });
  }
  for (const c of cus) {
    if (c.state.valves?.some(v => v.state === "fault")) conds.push({ key: `vf:${c.id}`, tone: "ask", where: c.room, title: "A valve didn't move as it should", sub: "Turn it by hand if you need to. A Vaylo Pro can check it." });
    if (!c.online || !c.state.wifi) conds.push({ key: `net:${c.id}`, tone: "info", kind: "offline", title: "Internet is down. You're still protected.", sub: "Sensors and the valve run locally in the Control Unit. Alerts reach you by text until Wi-Fi is back." });
    if (c.state.power !== "mains") conds.push({ key: `pw:${c.id}`, tone: "info", kind: "power", title: "Power outage. Running on battery.", sub: `The Control Unit can still close the valve. Backup at ${c.state.backup ?? 100} %.` });
  }
  if (away) conds.push({ key: "away", tone: "info", kind: "away", title: "Away mode is on", sub: "Any water closes the valve at once. Humidity kept under 60 %." });

  const feed = events.slice(0, 12).map(e => ({ t: hhmm(e.created_at), text: e.message, tone: ["alarm", "closed"].includes(e.tone) ? "alarm" : e.tone === "ask" ? "ask" : "ok" }));
  return { rooms, valve, auto, online, power, away, conds, feed, sensors: rooms.flatMap(r => r.sensors).length };
}
