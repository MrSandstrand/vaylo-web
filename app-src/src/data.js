// Demo data for the Vaylo prototype. Everything here is fictional sample data.

export const PERSONAS = [
  { id: "owner", name: "Anna", full: "Anna Morgan", role: "owner", place: "home", title: "Homeowner", blurb: "Owns the house with David. Full control, equal to every other owner." },
  { id: "tenant", name: "Maya", full: "Maya Torres", role: "resident", place: "condo", title: "Tenant · Bayview Condos 4B", blurb: "Rents an apartment. Sees and controls her own unit. The building keeps structural control." },
  { id: "student", name: "Jonas", full: "Jonas Berg", role: "resident", place: "dorm", title: "Student · Campus West 212", blurb: "Lives in student housing. Own room, Home SOS, alerts. Nothing to configure." },
  { id: "guest", name: "Sofia", full: "Sofia (guest)", role: "guest", place: "home", title: "Guest pass · until Sunday", blurb: "Visiting. No account needed: status, close water, call the owners." },
  { id: "manager", name: "Derek", full: "Derek Lewis", role: "manager", place: "portal", title: "Property manager · Vaylo Portal", blurb: "Manages buildings, janitors and access levels across many units." },
  { id: "store", name: "Lena", full: "Lena Ortiz", role: "store", place: "portal", title: "Store manager · Vaylo Scout", blurb: "Runs a grocery store. Scout patrols at night and hands her a calm morning list." },
];

export const PLACES = {
  home: { name: "Bayview home", address: "1824 Bayview Dr, Naples FL", kind: "house" },
  condo: { name: "Apartment 4B", address: "Bayview Condos, Building A", kind: "unit" },
  dorm: { name: "Room 212", address: "Campus West, Block C", kind: "unit" },
};

// Rooms with sensors. level: 0 dry, 1 damp, 2 wet, 3 standing water
export const ROOMS = {
  home: [
    { id: "bath", name: "Upstairs bath", zone: "Shower zone", rule: "Allows 60 min to dry", sensors: [{ id: "s1", name: "Shower floor", type: "Combo", level: 0, temp: 23.4, rh: 58, batt: 96, signal: 4 }, { id: "s2", name: "Behind toilet", type: "Combo", level: 0, temp: 22.9, rh: 55, batt: 92, signal: 4 }] },
    { id: "kitchen", name: "Kitchen", zone: "Dry zone", rule: "Asks at first damp reading", sensors: [{ id: "s3", name: "Under sink", type: "Combo", level: 0, temp: 21.8, rh: 49, batt: 88, signal: 3 }, { id: "s4", name: "Behind fridge", type: "Combo", level: 0, temp: 22.6, rh: 46, batt: 90, signal: 3 }] },
    { id: "laundry", name: "Laundry", zone: "Dry zone", rule: "Asks at first damp reading", sensors: [{ id: "s5", name: "Under washer", type: "Combo", level: 0, temp: 24.1, rh: 52, batt: 81, signal: 3 }] },
    { id: "garage", name: "Garage", zone: "Technical", rule: "Water heater + AC air handler", sensors: [{ id: "s6", name: "Water heater pan", type: "Cable", level: 0, temp: 27.2, rh: 61, batt: null, signal: 4 }, { id: "s7", name: "AC drain pan", type: "Combo", level: 0, temp: 26.4, rh: 63, batt: 74, signal: 2 }] },
    { id: "living", name: "Living room", zone: "Climate", rule: "Keeps humidity under 60 %", sensors: [{ id: "s8", name: "Living room", type: "Combo", level: 0, temp: 24.0, rh: 54, batt: 93, signal: 4 }] },
  ],
  condo: [
    { id: "bath", name: "Bathroom", zone: "Shower zone", rule: "Allows 60 min to dry", sensors: [{ id: "c1", name: "Shower floor", type: "Combo", level: 0, temp: 23.0, rh: 57, batt: 94, signal: 4 }] },
    { id: "kitchen", name: "Kitchen", zone: "Dry zone", rule: "Asks at first damp reading", sensors: [{ id: "c2", name: "Under sink", type: "Combo", level: 0, temp: 22.1, rh: 48, batt: 90, signal: 4 }] },
    { id: "laundry", name: "Laundry closet", zone: "Dry zone", rule: "Asks at first damp reading", sensors: [{ id: "c3", name: "Under washer", type: "Combo", level: 0, temp: 23.6, rh: 51, batt: 86, signal: 3 }] },
  ],
  dorm: [
    { id: "bath", name: "Bathroom", zone: "Shower zone", rule: "Allows 60 min to dry", sensors: [{ id: "d1", name: "Shower floor", type: "Combo", level: 0, temp: 22.4, rh: 59, batt: 97, signal: 4 }] },
    { id: "room", name: "Room", zone: "Climate", rule: "Keeps humidity under 60 %", sensors: [{ id: "d2", name: "By the window", type: "Combo", level: 0, temp: 21.2, rh: 47, batt: 95, signal: 3 }] },
  ],
};

// Sound & vibration monitored appliances (Vibration & Sound Sensor / Combo with mic+accelerometer)
export const APPLIANCES = [
  { id: "ac", name: "AC air handler", where: "Garage", icon: "fan", health: 92, state: "Running normally", trend: [88, 90, 91, 90, 92, 93, 92, 91, 92, 93, 92, 92], note: "Fan and compressor sound match their normal fingerprint.", service: "Coastal Air Services", runtime: "9.4 h/day", lastService: "Apr 2026" },
  { id: "heater", name: "Water heater", where: "Garage", icon: "flame", health: 84, state: "Sediment building up", trend: [95, 94, 93, 93, 92, 90, 90, 88, 87, 86, 85, 84], note: "Popping sounds during heating are getting more frequent. Typical of sediment at the bottom of the tank.", advice: "Flush the tank within 2 months. Extends tank life and saves energy.", service: "Naples Plumbing Co.", runtime: "3.1 h/day", lastService: "Mar 2025" },
  { id: "pool", name: "Pool pump", where: "Backyard", icon: "wave", health: 96, state: "Running normally", trend: [96, 96, 97, 95, 96, 96, 97, 96, 96, 95, 96, 96], note: "Steady hum, no cavitation detected.", service: "Sunshine Pools", runtime: "6.0 h/day", lastService: "Aug 2026" },
  { id: "washer", name: "Washing machine", where: "Laundry", icon: "pulse", health: 97, state: "Idle", trend: [97, 97, 96, 97, 98, 97, 97, 96, 97, 97, 97, 97], note: "Spin cycles are balanced. Inlet hose dry.", service: "—", runtime: "0.8 h/day", lastService: "—" },
  { id: "fridge", name: "Fridge ice maker", where: "Kitchen", icon: "fridge", health: 95, state: "Running normally", trend: [94, 95, 95, 96, 95, 95, 94, 95, 96, 95, 95, 95], note: "Water line valve clicks normally. No drip under the fridge.", service: "—", runtime: "24/7", lastService: "—" },
];

// Where alerts can reach people. Generic names; official logos come with each certification.
export const CHANNELS = [
  { id: "push", name: "iPhone & Android", sub: "Critical alerts break through silent mode", icon: "phone", group: "Phones" },
  { id: "watch", name: "Apple Watch & Wear OS", sub: "Strong haptic pattern", icon: "watch", group: "Phones" },
  { id: "sms", name: "Text message", sub: "Works without the app", icon: "msg", group: "Phones" },
  { id: "call", name: "Automated phone call", sub: "If nobody reacts in 2 minutes", icon: "call", group: "Phones" },
  { id: "alexa", name: "Amazon Alexa", sub: "Spoken alert on Echo, banner on Echo Show", icon: "speaker", group: "Voice & displays" },
  { id: "google", name: "Google Home", sub: "Announcement on Nest speakers and Hub", icon: "speaker", group: "Voice & displays" },
  { id: "apple", name: "Apple Home", sub: "HomePod announcement and Apple TV banner", icon: "speaker", group: "Voice & displays" },
  { id: "samsung", name: "Samsung SmartThings", sub: "Samsung TV banner, Family Hub fridge screen", icon: "tv", group: "TVs & appliances" },
  { id: "lg", name: "LG ThinQ", sub: "LG TV and LG appliance screens", icon: "tv", group: "TVs & appliances" },
  { id: "firetv", name: "Amazon Fire TV", sub: "Picture-in-picture alert while you watch", icon: "tv", group: "TVs & appliances" },
  { id: "lights", name: "Smart lights", sub: "Lights flash blue or red (Matter)", icon: "light", group: "TVs & appliances" },
];

// Household members (owner view)
export const MEMBERS = [
  { id: "m1", name: "Anna Morgan", role: "owner", you: true, alerts: "All alerts", initials: "AM", color: "#2A73C9" },
  { id: "m2", name: "David Morgan", role: "owner", alerts: "All alerts", initials: "DM", color: "#B08D57" },
  { id: "m3", name: "Emma", role: "member", alerts: "All alerts", initials: "E", color: "#5E9C76" },
  { id: "m4", name: "Ruth (grandma)", role: "caregiver", alerts: "Alarms only · large text · phone call", initials: "R", color: "#8A6FB0" },
  { id: "m5", name: "Sofia", role: "guest", alerts: "Alarms while staying", initials: "S", color: "#C2703D", until: "Sun 7 Dec" },
];

export const ROLE_INFO = {
  owner: { label: "Owner", desc: "Everything. Every owner has the same rights. No single admin." },
  member: { label: "Member", desc: "Lives here. Sees everything, gets alerts, opens and closes water." },
  caregiver: { label: "Trusted helper", desc: "Gets alerts and can close water. Can't change settings." },
  guest: { label: "Guest", desc: "Time-limited. Status, close water, call owners. No account needed." },
  resident: { label: "Resident", desc: "Own unit only. The building keeps structural control." },
};

// Demo scenarios
export const SCENARIOS = [
  { id: "ok", title: "All good", sub: "Normal day, everything dry", tone: "ok", icon: "check" },
  { id: "shower", title: "Long shower", sub: "Shower zone wet, Vaylo stays quiet", tone: "ok", icon: "drop" },
  { id: "drip", title: "Slow drip under the sink", sub: "Vaylo asks you to check first", tone: "ask", icon: "drop" },
  { id: "overflow", title: "Bathtub overflowing at 1:30 AM", sub: "Alarm, then automatic shutoff", tone: "alarm", icon: "sos" },
  { id: "freeze", title: "Freeze risk in the attic", sub: "Pipe at 3 °C, water closed in time", tone: "ask", icon: "snow" },
  { id: "humid", title: "High humidity while away", sub: "Mold risk, AC switched on", tone: "ask", icon: "humid" },
  { id: "sos", title: "Water through the ceiling", sub: "Home SOS from an apartment", tone: "alarm", icon: "sos" },
  { id: "appliance", title: "Water heater sounds wrong", sub: "Sound pattern changed, service suggested", tone: "ask", icon: "flame" },
  { id: "offline", title: "Internet is down", sub: "Protection keeps working locally", tone: "info", icon: "wifiOff" },
  { id: "power", title: "Power outage", sub: "Battery backup can still close the valve", tone: "info", icon: "bolt" },
  { id: "battery", title: "Sensor battery low", sub: "Weeks of warning, never a surprise", tone: "info", icon: "battery" },
  { id: "away", title: "Away mode", sub: "Stricter rules while the house is empty", tone: "info", icon: "plane" },
];

export const REASONS = [
  "Filling a big tub or bucket", "Mopping the floor", "Cleaning under the sink", "This room floods every spring", "Guests are staying", "Something else",
];
export const DURATIONS = ["This time only", "Today", "Every spring", "Always"];

// Portal data
export const BUILDINGS = [
  { id: "b1", name: "Bayview Condos · Building A", city: "Naples, FL", units: 48, floors: 6, alerts: 1, offline: 0, valvesClosed: 1, type: "Condo / HOA" },
  { id: "b2", name: "Bayview Condos · Building B", city: "Naples, FL", units: 48, floors: 6, alerts: 0, offline: 1, valvesClosed: 0, type: "Condo / HOA" },
  { id: "b3", name: "Campus West · Block C", city: "Fort Myers, FL", units: 120, floors: 4, alerts: 1, offline: 2, valvesClosed: 0, type: "Student housing" },
];

export const INCIDENTS = [
  { id: "i1", unit: "4B", building: "Bayview A", what: "Water through ceiling (Home SOS)", sev: "alarm", age: 6, status: "Checking 5B above", who: "Unassigned" },
  { id: "i2", unit: "5B", building: "Bayview A", what: "Kitchen sink cabinet wet · valve closed", sev: "alarm", age: 4, status: "Valve closed automatically", who: "Unassigned" },
  { id: "i3", unit: "212", building: "Campus West C", what: "Humidity 71 % for 3 days", sev: "ask", age: 4320, status: "Resident notified", who: "Tom (janitor)" },
  { id: "i4", unit: "Pump room", building: "Campus West C", what: "Circulation pump bearing noise", sev: "ask", age: 2880, status: "Service request sent", who: "Grundfos service" },
];

export const TECH = [
  { id: "t1", name: "Booster pump", where: "Bayview A · basement", health: 94, icon: "wave" },
  { id: "t2", name: "Circulation pump", where: "Campus West C · pump room", health: 61, icon: "wave", flag: "Bearing noise rising" },
  { id: "t3", name: "Boiler 1", where: "Campus West C · boiler room", health: 88, icon: "flame" },
  { id: "t4", name: "Roof AC unit 3", where: "Bayview B · roof", health: 79, icon: "fan", flag: "Belt squeal at start-up" },
];

export const ACCESS_LEVELS = [
  { id: "dev", name: "Building owner / developer", who: "Owns the structure", can: { all: true, risers: true, units: true, personal: false, settings: true, people: true } },
  { id: "pm", name: "Property manager", who: "Runs the buildings day to day", can: { all: true, risers: true, units: true, personal: false, settings: true, people: true } },
  { id: "jan", name: "Janitor / technician", who: "Responds on site", can: { all: true, risers: true, units: true, personal: false, settings: false, people: false } },
  { id: "con", name: "Contractor (time-limited)", who: "e.g. plumber, 4 hours", can: { all: false, risers: true, units: false, personal: false, settings: false, people: false } },
  { id: "res", name: "Resident", who: "Tenant, owner-occupant or student", can: { all: false, risers: false, units: true, personal: true, settings: false, people: false } },
];
export const ACCESS_COLS = [
  ["all", "All units in building"], ["risers", "Main valves & risers"], ["units", "Close a unit valve"], ["personal", "Resident's own data"], ["settings", "Rules & thresholds"], ["people", "Give access"],
];
