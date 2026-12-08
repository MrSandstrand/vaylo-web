// Live mode: the app reads a test site from the Vaylo cloud (Supabase) instead of demo data.
// Open with ?live=<code>. The code can be a home, one unit in a building, a whole building (MDU) or a store.
// The hardware emulator at getvaylo.io/emulator-beta writes to the same site.
import { createClient } from "@supabase/supabase-js";

const URL = "https://sikriqmzltsymwbwkccr.supabase.co";
const KEY = "sb_publishable_8nkfaakgLlMD5VjRMLekbg_k09W9e0N";
let db = null;
const client = () => (db ||= createClient(URL, KEY, { auth: { persistSession: false } }));

export function liveCode() {
  try { return new URLSearchParams(location.search).get("live")?.trim().toLowerCase() || null; } catch { return null; }
}

// Loads the site and keeps it in sync. Calls onData({root, parent, homes, devices, events}) and onStatus(text).
export function connect(code, onData, onStatus) {
  const sb = client();
  const data = { root: null, parent: null, homes: [], devices: [], events: [] };
  let chan = null, dead = false;
  const push = () => !dead && data.root && onData({ ...data, homes: [...data.homes], devices: [...data.devices], events: [...data.events] });
  (async () => {
    onStatus("connecting");
    const h = await sb.from("homes").select("*").eq("code", code).maybeSingle();
    if (h.error || !h.data) return onStatus(h.error ? "error" : "missing");
    data.root = h.data;
    if (h.data.parent_id) data.parent = (await sb.from("homes").select("*").eq("id", h.data.parent_id).maybeSingle()).data;
    const kids = h.data.kind === "mdu" ? (await sb.from("homes").select("*").eq("parent_id", h.data.id)).data || [] : [];
    data.homes = [h.data, ...kids];
    const ids = data.homes.map(x => x.id);
    const [d, e] = await Promise.all([
      sb.from("devices").select("*").in("home_id", ids).order("sort").limit(2000),
      sb.from("device_events").select("*").in("home_id", ids).order("created_at", { ascending: false }).limit(60)]);
    data.devices = d.data || []; data.events = e.data || [];
    push();
    const f = `home_id=in.(${ids.join(",")})`;
    chan = sb.channel("app-" + h.data.id)
      .on("postgres_changes", { event: "*", schema: "public", table: "devices", filter: f }, p => {
        if (p.eventType === "DELETE") data.devices = data.devices.filter(x => x.id !== p.old.id);
        else { const i = data.devices.findIndex(x => x.id === p.new.id); if (i >= 0) data.devices[i] = p.new; else data.devices.push(p.new); }
        push();
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "device_events", filter: f }, p => { data.events = [p.new, ...data.events].slice(0, 60); push(); })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "homes", filter: `id=in.(${ids.join(",")})` }, p => {
        data.homes = data.homes.map(x => x.id === p.new.id ? p.new : x); if (p.new.id === data.root.id) data.root = p.new; push();
      })
      .subscribe(s => onStatus(s === "SUBSCRIBED" ? "live" : s === "CHANNEL_ERROR" || s === "TIMED_OUT" ? "error" : "connecting"));
  })();
  const here = () => data.devices.filter(d => d.home_id === data.root?.id);
  return {
    stop() { dead = true; if (chan) sb.removeChannel(chan); },
    // App → cloud: what the person does in the app reaches the Control Unit (here: the emulator).
    async setValve(to, by, homeId) {
      const cus = data.devices.filter(d => d.kind === "control_unit" && d.home_id === (homeId || data.root.id));
      for (const cu of cus) cu.state = { ...cu.state, valves: cu.state.valves.map(v => v.state === "fault" ? v : { ...v, state: to }), siren: to === "open" ? false : cu.state.siren };
      push();
      for (const cu of cus) await sb.from("devices").update({ state: cu.state }).eq("id", cu.id);
      await this.log("valve", to === "closed" ? "closed" : "restored", to === "closed" ? `Water closed from the app by ${by}.` : `Water turned back on from the app by ${by}.`, homeId);
    },
    async setAway(on, by) {
      if (!data.root) return;
      data.root = { ...data.root, away: on }; data.homes = data.homes.map(x => x.id === data.root.id ? data.root : x); push();
      await sb.from("homes").update({ away: on }).eq("id", data.root.id);
      await this.log("away", "info", `Away mode ${on ? "on" : "off"} (from the app, ${by}).`);
    },
    async findingDone(id, done, by) {
      const sc = here().find(d => d.kind === "scout");
      if (!sc) return;
      sc.state = { ...sc.state, findings: (sc.state.findings || []).map(f => f.id === id ? { ...f, done } : f) };
      push();
      await sb.from("devices").update({ state: sc.state }).eq("id", sc.id);
      const f = sc.state.findings.find(x => x.id === id);
      await this.log("finding", done ? "ok" : "ask", `${f?.title || "Finding"}: ${done ? "done" : "reopened"} (${by}).`);
    },
    async sos(by) {
      await this.log("home_sos", "alarm", `Home SOS from ${data.root?.unit ? "unit " + data.root.unit : "the home"}: water coming from above. Sent by ${by}.`);
      if (data.parent) await this.log("home_sos", "alarm", `Home SOS from unit ${data.root.unit}: water coming from above.`, data.parent.id);
    },
    async log(kind, tone, message, homeId) {
      if (!data.root) return;
      await sb.from("device_events").insert({ home_id: homeId || data.root.id, source: "app", kind, tone, message });
    },
  };
}

const RULE = { "Shower zone": "Allows 60 min to dry", "Dry zone": "Asks at first damp reading", "Technical": "Any water closes the valve", "Climate": "Keeps humidity under 60 %", "Cold chain": "Keeps food under its limit", "Machines": "Listens for changes", "Common area": "Shared space" };
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "room";
const hhmm = s => new Date(s).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const LV = ["dry", "damp", "wet", "standing water"];
const paused = d => (d.state?.pausedUntil || 0) > Date.now();

// The light a sensor shows, with the same codes as the hardware: green ok, blue blink drying,
// yellow pulse asking, red alarm (with sound only when its own alarm closed the water).
export function sensorLight(s, zone, away, closed) {
  if (s.offline) return { c: "off", label: "Off · not checking in" };
  if (s.type === "Probe" || s.type === "Room") {
    if (s.limit != null) return s.temp > s.limit ? { c: "yellow", label: "Yellow pulse · above limit" } : { c: "green", label: "Green · in range" };
    return s.temp <= 4 ? { c: "yellow", label: "Yellow pulse · close to freezing" } : { c: "green", label: "Green · normal" };
  }
  if (s.level >= 3 || (!s.paused && s.level >= 1 && (zone === "Technical" || away || s.type === "Cable")) || s.temp <= 2) return { c: "red", label: closed ? "Red + sound · closed the water" : "Red · alarm" };
  if (s.level >= 1 && zone === "Shower zone") return { c: "blue", label: "Blue blink · drying, time counting" };
  if (s.level >= 1 || s.temp <= 4 || (s.rh >= 65 && zone !== "Shower zone") || (s.batt != null && s.batt < 15)) return { c: "yellow", label: "Yellow pulse · asking" };
  return { c: "green", label: "Green · dry" };
}

const machineOf = d => {
  const s = d.state, h = s.health ?? 90;
  const trend = Array.from({ length: 12 }, (_, i) => Math.round(Math.min(99, h + (11 - i) * (s.pattern === "normal" ? 0.1 : s.pattern === "changed" ? 0.9 : 2.6) + Math.sin(i) * 1.2)));
  return {
    id: d.id, live: true, name: s.machine || d.name, where: d.room, icon: s.icon || "pulse", health: h, pattern: s.pattern,
    state: !d.online ? "Pulse not checking in" : s.pattern === "fault" ? "Strong vibration, likely failing" : s.pattern === "changed" ? "Sounds different from normal" : s.running ? "Running normally" : "Idle",
    trend, note: s.pattern === "fault" ? `Vibration ${s.vib} mm/s and ${s.db} dB. Far outside its normal fingerprint.` : s.pattern === "changed" ? `Sound ${s.db} dB, vibration ${s.vib} mm/s. A new pattern this week.` : "Sound and vibration match the normal fingerprint.",
    advice: s.pattern === "fault" ? "Book service now. Turn it off if it gets louder." : s.pattern === "changed" ? "Book a check within a few weeks. Fixing it now is cheaper." : undefined,
    service: "—", runtime: { eco: "Listens every 5 min", standard: "Listens every 60 s", dense: "Listens every 10 s" }[s.profile] || "", lastService: "—",
    rule: s.rule,
  };
};

// One home (a house, one apartment or a store): rooms, valve, alerts, machines.
function deriveHome(home, devices, events) {
  const mine = devices.filter(d => d.home_id === home.id);
  const sensors = mine.filter(d => ["combo", "extension", "temp_probe"].includes(d.kind));
  const cus = mine.filter(d => d.kind === "control_unit");
  const cu = cus[0];
  const valves = cus.flatMap(c => c.state.valves || []);
  const valve = valves.some(v => v.state === "closed") ? "closed" : "open";
  const away = !!home.away;

  const rooms = [];
  const room = (name, zone) => { let r = rooms.find(x => x.name === name); if (!r) rooms.push(r = { id: slug(name), name, zone, rule: RULE[zone] || "", sensors: [] }); return r; };
  for (const d of sensors) {
    const base = { batt: d.battery, signal: d.online ? d.signal : 0, offline: !d.online, paused: paused(d) };
    if (d.kind === "combo") room(d.room, d.zone).sensors.push({ ...base, id: d.id, name: d.name, type: "Combo", level: d.online ? d.state.water || 0 : 0, temp: +d.state.temp || 0, rh: d.state.rh ?? 50 });
    else if (d.kind === "temp_probe") room(d.room, d.zone).sensors.push({ ...base, id: d.id, name: d.name, type: "Probe", level: 0, temp: +d.state.temp, rh: 50, limit: d.state.limit });
    else (d.state.ports || []).forEach((p, i) => {
      if (p.type === "empty") return;
      room(d.room, d.zone).sensors.push({ ...base, id: `${d.id}:${i}`, name: p.label || `${d.name} port ${i + 1}`, type: p.type === "cable" ? "Cable" : p.type === "air" ? "Room" : "Probe",
        level: d.online && p.type === "cable" ? p.water || 0 : 0, temp: p.type === "cable" ? 20 : +p.temp, rh: 50 });
    });
  }
  for (const r of rooms) for (const s of r.sensors) s.light = sensorLight(s, r.zone, away, valve === "closed");

  const conds = [];
  for (const d of sensors) {
    if (!d.online) { conds.push({ key: `off:${d.id}`, tone: "info", kind: "offline-sensor", title: `${d.name} isn't checking in`, sub: "Check that it's in place and the battery is fresh. Everything else is protected.", where: d.room }); continue; }
    const p = paused(d);
    if (d.kind === "combo") {
      const s = d.state, w = s.water || 0;
      if (w >= 3 || (!p && w >= 1 && (d.zone === "Technical" || away)))
        conds.push({ key: `w:${d.id}:${w}`, tone: "alarm", where: `${d.room} · ${d.name}`, title: w >= 3 ? `Water on the floor in ${d.room}` : `Water at the ${d.name.toLowerCase()}`, sub: w >= 3 ? "Standing water, still rising. Nobody has reacted yet." : away ? "Any water closes the valve while you're away." : "Water where there should never be any." });
      else if (!p && w >= 1 && d.zone === "Dry zone") conds.push({ key: `w:${d.id}:${w}`, tone: "ask", action: "check", where: `${d.room} · ${d.name}`, title: `Can you check ${d.name.toLowerCase()}?`, sub: `It's ${LV[w]} there. Nothing urgent yet, water is still on.` });
      else if (w >= 2 && d.zone === "Shower zone") conds.push({ key: `sh:${d.id}`, tone: "ok", title: "Shower time. All normal.", sub: `${d.room} is wet and warm. Vaylo gives it 60 minutes to dry.`, timer: p ? "Paused by a tap on the sensor" : "Drying · watching" });
      else if (!p && w >= 1) conds.push({ key: `w:${d.id}:${w}`, tone: "ask", action: "check", where: `${d.room} · ${d.name}`, title: `${d.room} is ${LV[w]}`, sub: "Vaylo is watching. Tell it if this is expected." });
      if (s.temp <= 4) conds.push({ key: `fr:${d.id}`, tone: "ask", action: "freeze", where: `${d.room} · ${d.name}`, title: "Pipes are close to freezing", sub: `${(+s.temp).toFixed(1)} °C at ${d.name.toLowerCase()} and dropping. Vaylo closes the water at 2 °C.` });
      if (s.rh >= 65 && d.zone !== "Shower zone") conds.push({ key: `rh:${d.id}`, tone: "ask", action: "humid", where: d.room, title: `Humidity ${s.rh} % in ${d.room}`, sub: "Mold risk if it stays this high. Air it out or run the AC in dry mode." });
      if (d.battery != null && d.battery < 15) conds.push({ key: `bt:${d.id}`, tone: "info", kind: "battery", action: "battery", where: `${d.room} · ${d.name}`, title: "Replace a battery within 3 weeks", sub: `${d.name} at ${d.battery} %. Twist the lid, swap two CR123A, done.` });
    } else if (d.kind === "temp_probe") {
      const s = d.state;
      if (s.defrost) continue;
      if (s.temp > s.limit + (s.type === "freezer" ? 6 : 3)) conds.push({ key: `ct:${d.id}`, tone: "alarm", noAuto: true, where: `${d.room} · ${d.name}`, title: `${d.name} is too warm`, sub: `${(+s.temp).toFixed(1)} °C, limit ${s.limit} °C. Food may be at risk.` });
      else if (s.door) conds.push({ key: `dr:${d.id}`, tone: "ask", where: `${d.room} · ${d.name}`, title: `${d.name}: door is open`, sub: `Air at ${(+s.temp).toFixed(1)} °C and rising.` });
      else if (s.temp > s.limit) conds.push({ key: `ct:${d.id}`, tone: "ask", where: `${d.room} · ${d.name}`, title: `${d.name} is above its limit`, sub: `${(+s.temp).toFixed(1)} °C, limit ${s.limit} °C.` });
    } else (d.state.ports || []).forEach((pt, i) => {
      if (pt.type === "cable" && (pt.water || 0) >= 1 && !p) conds.push({ key: `xc:${d.id}:${i}`, tone: "alarm", where: `${d.room} · ${pt.label || "water cable"}`, title: `Water at the ${(pt.label || "water cable").toLowerCase()}`, sub: "The water cable is wet. That should never happen here." });
      if ((pt.type === "probe" || pt.type === "air") && pt.temp <= 4) conds.push({ key: `xp:${d.id}:${i}`, tone: "ask", action: "freeze", where: `${d.room} · ${pt.label || "pipe"}`, title: pt.type === "air" ? `It's ${(+pt.temp).toFixed(1)} °C in the ${(pt.label || "room").toLowerCase()}` : "Pipes are close to freezing", sub: `${(+pt.temp).toFixed(1)} °C on the ${(pt.label || "pipe").toLowerCase()}. Vaylo closes the water at 2 °C.` });
    });
  }
  for (const m of mine.filter(d => d.kind === "pulse" && d.online)) {
    if (m.state.pattern === "fault") conds.push({ key: `pf:${m.id}`, tone: "ask", action: "appliance", machine: m.id, where: m.room, title: `${m.state.machine} is likely failing`, sub: "Strong vibration, far from its normal sound. Book service now." });
    else if (m.state.pattern === "changed") conds.push({ key: `pc:${m.id}`, tone: "ask", action: "appliance", machine: m.id, where: m.room, title: `Your ${m.state.machine.toLowerCase()} sounds different`, sub: "A new pattern in its sound this week. Usually cheap to fix now." });
  }
  for (const c of cus) {
    if (c.state.valves?.some(v => v.state === "fault")) conds.push({ key: `vf:${c.id}`, tone: "ask", where: c.room, title: "A valve didn't move as it should", sub: "Turn it by hand if you need to. A Vaylo Pro can check it." });
    if (!c.online || !c.state.wifi) conds.push({ key: `net:${c.id}`, tone: "info", kind: "offline", title: "Internet is down. You're still protected.", sub: "Sensors and the valve run locally in the Control Unit. Alerts reach you by text until Wi-Fi is back." });
    if (c.state.power !== "mains") conds.push({ key: `pw:${c.id}`, tone: "info", kind: "power", title: "Power outage. Running on battery.", sub: `The Control Unit can still close the valve. Backup at ${c.state.backup ?? 100} %.` });
  }
  // Water from the unit above (the building warns the unit below)
  const hour = Date.now() - 60 * 60 * 1000;
  for (const e of events.filter(e => e.home_id === home.id && e.kind === "neighbor_leak" && new Date(e.created_at) > hour).slice(0, 1))
    conds.push({ key: `nb:${e.id}`, tone: "alarm", sos: true, noAuto: true, where: `Ceiling · from ${e.payload?.from || "above"}`, title: "Water may come through your ceiling", sub: `${e.message} The building has been told. Report what you see with Home SOS.` });
  if (away) conds.push({ key: "away", tone: "info", kind: "away", title: "Away mode is on", sub: "Any water closes the valve at once. Humidity kept under 60 %." });

  const auto = cus.some(c => c.state.auto) && valve === "open";
  const online = cu ? cu.online && cu.state.wifi : true;
  const power = cu ? cu.state.power === "mains" : true;
  const feed = events.filter(e => e.home_id === home.id).slice(0, 12).map(e => ({ t: hhmm(e.created_at), text: e.message, tone: ["alarm", "closed"].includes(e.tone) ? "alarm" : e.tone === "ask" ? "ask" : "ok" }));
  const machines = mine.filter(d => d.kind === "pulse").map(machineOf);
  return { rooms, valve, auto, online, power, away, conds, feed, machines, sensors: rooms.flatMap(r => r.sensors).length };
}

const FIND_IMG = { exit: "exit.jpg", cable: "thermal.jpg", boxes: "boxes.jpg", puddle: "puddle.jpg", door: "freezer.jpg", warm: "freezer.jpg", machine: "techroom.jpg" };

// Store: Scout findings, cold chain and leaks for the Scout portal's morning list.
function deriveStore(root, devices, base) {
  const mine = devices.filter(d => d.home_id === root.id);
  const sc = mine.find(d => d.kind === "scout");
  const findings = (sc?.state.findings || []).map((f, i) => ({ ...f, img: f.img || FIND_IMG[f.key] || "aisle.jpg", pin: i + 1, why: f.why || "", seen: f.seen || "", todo: f.todo || "Check it", owner: f.owner || "Waiting for you", live: true }));
  // Sensor conditions Scout has not reported yet become items too, so nothing is missed.
  const open = findings.filter(f => !f.done).map(f => (f.where || "").split(",").pop().trim()).filter(Boolean);
  for (const c of base.conds.filter(c => c.tone === "alarm" || c.tone === "ask")) {
    if (open.some(w => c.where && c.where.includes(w))) continue;
    const food = c.key.startsWith("ct:") || c.key.startsWith("dr:"), mach = c.key.startsWith("pc:") || c.key.startsWith("pf:");
    findings.push({ id: "c-" + c.key, cls: food ? "food" : "building", tone: c.tone, img: food ? "freezer.jpg" : mach ? "techroom.jpg" : "puddle.jpg", time: "now", title: c.title, where: c.where || "", seen: c.sub, why: food ? "Food above its limit for long must be checked or thrown out." : "Caught by a Vaylo sensor between Scout's rounds.", todo: food ? "Check the products" : mach ? "Book service" : "Have a look", owner: "Waiting for you", sensor: true, pin: findings.length + 1 });
  }
  const probes = mine.filter(d => d.kind === "temp_probe");
  const cold = probes.map(d => { const s = d.state, t = +s.temp, warm = t > s.limit;
    return { id: d.id, name: d.name, where: d.room, now: t, limit: s.limit, tone: warm || s.door ? "ask" : "ok", note: s.door ? "Door open now" : s.defrost ? "Defrost cycle" : warm ? "Above limit" : undefined,
      data: Array.from({ length: 9 }, (_, i) => i < 7 ? +(s.limit - (s.type === "freezer" ? 1.4 : 1.6) + Math.sin(i) * .3).toFixed(1) : t) }; });
  const inRange = cold.filter(c => c.tone === "ok").length;
  const leaks = base.conds.filter(c => c.key.startsWith("w:") || c.key.startsWith("xc:"));
  const quiet = mine.filter(d => d.kind === "pulse" && d.state.pattern === "normal").length;
  const allGood = [
    cold.length ? `${inRange} of ${cold.length} fridges and freezers in range` : null,
    leaks.length ? null : "No water anywhere in the store",
    base.valve === "open" ? "Water on, Control Unit online" : null,
    quiet ? `${quiet} machine${quiet > 1 ? "s" : ""} sound normal` : null,
  ].filter(Boolean);
  return { findings, cold, allGood, scout: sc ? { status: sc.state.status, battery: sc.battery, round: sc.state.round || 0 } : null, name: root.name, code: root.code };
}

// Building: every unit's status for the Portal, plus the technical room.
function deriveBuilding(root, homes, devices, events) {
  const units = homes.filter(h => h.kind === "unit").map(h => {
    const d = deriveHome(h, devices, events);
    const cu = devices.find(x => x.home_id === h.id && x.kind === "control_unit");
    const s = d.valve === "closed" || d.conds.some(c => c.tone === "alarm" && !c.sos) ? "alarm" : d.conds.some(c => c.sos) ? "ask" : cu && !cu.online ? "off" : d.conds.some(c => c.tone === "ask") ? "ask" : "";
    return { id: h.id, code: h.code, unit: h.unit, floor: h.floor, s, valve: d.valve, conds: d.conds, rooms: d.rooms.map(r => r.name) };
  });
  const tech = deriveHome(root, devices, events);
  const sos = events.filter(e => e.home_id === root.id && e.kind === "home_sos").slice(0, 5);
  return { units, tech, sos, name: root.name, code: root.code };
}

export function derive({ root, parent, homes, devices, events }) {
  const base = deriveHome(root, devices, events);
  const out = { ...base, kind: root.kind, code: root.code, name: root.name, unit: root.unit, parentName: parent?.name };
  if (root.kind === "store") out.store = deriveStore(root, devices, base);
  if (root.kind === "mdu") out.building = deriveBuilding(root, homes, devices, events);
  return out;
}
