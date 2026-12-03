// Demo data for Vaylo Scout (night patrol robot for commercial buildings). Fictional sample data.

export const STORE = { name: "Gulf Fresh Market", city: "Naples, FL", opens: "7:00", manager: "Lena Ortiz" };

// Priority order is the product: life first, then food, then the building, then tidiness.
export const CLASSES = [
  { id: "life", label: "People first", sub: "Before doors open" },
  { id: "food", label: "Food", sub: "Cold chain and quality" },
  { id: "building", label: "Building", sub: "Fire, water, power" },
  { id: "tidy", label: "Store floor", sub: "Before the first customer" },
];

export const FINDINGS = [
  {
    id: "f1", cls: "life", tone: "alarm", pin: 1, img: "exit.jpg", time: "02:14",
    title: "Emergency exit B is blocked", where: "Back corridor, by receiving",
    seen: "Two pallets of boxes stacked in front of the exit door. Scout saw them on all three rounds.",
    why: "If there is a fire during opening hours, this is the closest exit for staff in the back.",
    todo: "Move the pallets before 7:00", owner: "Jake (first in, 6:30)",
  },
  {
    id: "f2", cls: "building", tone: "ask", pin: 2, img: "thermal.jpg", time: "02:31",
    title: "Cable tray running warm", where: "Ceiling above storage room",
    seen: "One junction is 58 °C. The rest of the tray is 27 °C. It has risen a little every night this week.",
    why: "Not dangerous today. Left alone, loose connections like this are a common cause of electrical fires.",
    todo: "Electrician booked for 8:00", owner: "Coastal Electric · confirmed",
  },
  {
    id: "f3", cls: "food", tone: "ask", pin: 3, img: "freezer.jpg", time: "01:12",
    title: "Freezer 14 door was left open", where: "Aisle 9, frozen vegetables",
    seen: "Door ajar for 43 minutes. Scout called the on-call phone. Tom closed it at 01:55.",
    why: "The air reached −9 °C. Scout estimates the food itself stayed colder than −15 °C, so it is most likely safe.",
    todo: "Check the 6 products Scout marked", owner: "Dairy & frozen team",
  },
  {
    id: "f4", cls: "building", tone: "ask", pin: 4, img: "puddle.jpg", time: "04:48",
    title: "Small leak under the prep sink", where: "Back room, deli prep",
    seen: "A slow drip from the drain trap. The puddle grew about 0.4 litres an hour.",
    why: "Wet floor in a work area is a slip risk, and water under cabinets turns into mold and rot.",
    todo: "Plumber request ready to send", owner: "Waiting for you",
  },
  {
    id: "f5", cls: "tidy", tone: "info", pin: 5, img: "boxes.jpg", time: "05:02",
    title: "Boxes left in aisle 7", where: "Aisle 7, baking",
    seen: "Three boxes on the floor and a shelf with tipped-over items.",
    why: "Easy to trip on for early customers, and the shelf looks half empty.",
    todo: "Clear and refill before opening", owner: "Jake (first in, 6:30)",
  },
];

export const ALL_GOOD = [
  "All outside doors locked at 23:40",
  "47 of 48 fridges and freezers in range all night",
  "No smoke, gas or water anywhere else",
  "Pharmacy cage closed and untouched",
];

export const ROUNDS = [
  { t: "23:00", dur: "38 min", photos: 141, note: "Closing check" },
  { t: "02:00", dur: "36 min", photos: 137, note: "2 new findings" },
  { t: "05:00", dur: "38 min", photos: 134, note: "Pre-opening check" },
];

export const COLD = [
  { id: "c1", name: "Freezer 14", where: "Aisle 9", now: -19.4, limit: -18, data: [-19, -19, -18.8, -12, -9.2, -14, -17.5, -19, -19.4], tone: "ask", note: "Door open 01:12–01:55" },
  { id: "c2", name: "Dairy wall", where: "Aisle 2", now: 3.1, limit: 5, data: [3, 3.2, 3.1, 3, 3.3, 3.1, 3.2, 3, 3.1], tone: "ok" },
  { id: "c3", name: "Meat counter", where: "Service deli", now: 2.4, limit: 4, data: [2.2, 2.3, 2.5, 2.4, 2.2, 2.6, 2.4, 2.3, 2.4], tone: "ok" },
  { id: "c4", name: "Walk-in freezer", where: "Back room", now: -21.0, limit: -18, data: [-21, -21.2, -20.8, -21, -21.1, -20.9, -21, -21.2, -21], tone: "ok", note: "Compressor sound normal" },
  { id: "c5", name: "Ice cream island", where: "Aisle 9", now: -23.6, limit: -20, data: [-23, -23.4, -23.8, -23.5, -23.7, -23.6, -23.4, -23.6, -23.6], tone: "ok" },
  { id: "c6", name: "Produce cooler", where: "Back room", now: 4.6, limit: 6, data: [4, 4.1, 4.3, 4.4, 4.5, 4.5, 4.6, 4.6, 4.6], tone: "ok", note: "Creeping up slowly · watching" },
];

export const TRADES = [
  { id: "t1", trade: "Electrician", who: "Coastal Electric", what: "Warm junction in ceiling cable tray", when: "Today 8:00", state: "Confirmed", tone: "ok", sent: "Thermal images from 5 nights" },
  { id: "t2", trade: "Plumber", who: "Naples Plumbing Co.", what: "Drip from prep sink drain trap", when: "Ready to send", state: "Needs your OK", tone: "ask", sent: "Photos and leak rate" },
  { id: "t3", trade: "Refrigeration", who: "Arctic Service FL", what: "Freezer 14 compressor sounds harder than last month", when: "Thu 10:00", state: "Booked", tone: "ok", sent: "30 days of sound data" },
  { id: "t4", trade: "Ventilation", who: "Breeze HVAC", what: "Roof fan 2 bearing noise rising", when: "Next week", state: "Suggested", tone: "info", sent: "Sound trend" },
];
