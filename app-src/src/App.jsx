import { useEffect, useState } from "react";
import { AppProvider, useApp, homeStatus } from "./store.jsx";
import { PLACES, SCENARIOS, APPLIANCES } from "./data.js";
import { Icon } from "./icons.jsx";
import { Ring, Row, Sheet, TabBar, TopBar } from "./ui.jsx";
import Welcome from "./screens/Welcome.jsx";
import Home, { ValveCard } from "./screens/Home.jsx";
import { AlertScreen, GotThisSheet, SOSSheet } from "./screens/Alert.jsx";
import { Rooms, Room } from "./screens/Rooms.jsx";
import { Appliances, Appliance } from "./screens/Appliances.jsx";
import { Household } from "./screens/Household.jsx";
import { More, Notifications, Accessibility } from "./screens/More.jsx";
import Portal from "./screens/Portal.jsx";

const TABS_HOME = [
  { id: "home", label: "Home", icon: "home" },
  { id: "rooms", label: "Rooms", icon: "rooms" },
  { id: "appliances", label: "Machines", icon: "pulse" },
  { id: "people", label: "People", icon: "people" },
  { id: "more", label: "More", icon: "more" },
];
const TABS_RESIDENT = TABS_HOME.filter(t => t.id !== "appliances");

function useWide() {
  const q = "(min-width: 900px) and (min-height: 600px)";
  const [w, setW] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const f = () => setW(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return w;
}

function DemoSheet({ onClose }) {
  const { state, dispatch } = useApp();
  const list = SCENARIOS.filter(s => state.persona.place === "home" ? s.id !== "sos" : !["appliance", "humid", "freeze"].includes(s.id));
  return (
    <Sheet title="Show a scenario" onClose={onClose}>
      <p className="muted small" style={{ marginBottom: 14 }}>For demos. Each one plays out a real moment in a home.</p>
      <div className="list">
        {list.map(s => (
          <Row key={s.id} icon={s.icon} tone={s.tone === "ok" ? "ok" : s.tone === "info" ? "info" : s.tone} title={s.title} sub={s.sub}
            end={state.scenario === s.id ? <Icon name="check" /> : <Icon name="play" size={16} />} onClick={() => { dispatch({ type: "scenario", id: s.id }); onClose(); }} />
        ))}
      </div>
    </Sheet>
  );
}

function GuestView({ openDemo }) {
  const { state, dispatch } = useApp();
  const st = homeStatus(state);
  const closed = state.valve === "closed";
  const tone = closed ? "closed" : st.tone;
  return (
    <>
      <TopBar title="Bayview home" sub="Guest pass · until Sun 7 Dec" right={<><button className="demo-btn" onClick={openDemo} aria-label="Show a demo scenario"><Icon name="play" size={14} /> Demo</button><button className="iconbtn" aria-label="Leave" onClick={() => dispatch({ type: "logout" })}><Icon name="logout" /></button></>} />
      <main className="scroll">
        <div className="stack">
          <section className="hero" data-tone={tone} style={{ alignItems: "center", textAlign: "center", minHeight: 0 }} aria-live="polite">
            <Ring tone={tone} size={130} />
            <h1 style={{ marginTop: 16 }}>{closed ? "Water is off" : tone === "ok" ? "Everything is dry" : st.title}</h1>
            <p className="sub">{closed ? "Anna and David have been told." : "Welcome, Sofia. If you ever see water where it shouldn't be, close it here."}</p>
          </section>
          <ValveCard />
          <div className="list">
            <Row icon="call" tone="sand" title="Call Anna" sub="Owner" end={<Icon name="call" />} onClick={() => dispatch({ type: "toast", toast: "Calling Anna…" })} />
            <Row icon="call" tone="sand" title="Call David" sub="Owner" end={<Icon name="call" />} onClick={() => dispatch({ type: "toast", toast: "Calling David…" })} />
          </div>
          <div className="card pad stack">
            <p className="kicker">Good to know</p>
            <p className="small">The shower floor is allowed to get wet. Vaylo only asks if it stays wet for an hour.</p>
            <p className="small">No phone? Hold the big button on the Control Unit in the garage for 3 seconds, or say "Alexa, turn off the water".</p>
          </div>
        </div>
      </main>
    </>
  );
}

function Resident() {
  const { state, dispatch } = useApp();
  const p = state.persona;
  const [tab, setTab] = useState("home");
  const [stack, setStack] = useState([]);
  const [sheet, setSheet] = useState(null); // demo | gotthis | sos
  const go = (screen, params = {}) => {
    if (["rooms", "appliances", "people", "more", "home"].includes(screen) && !params.id) { setTab(screen); setStack([]); return; }
    setStack(s => [...s, { screen, params }]);
  };
  const back = () => setStack(s => s.slice(0, -1));
  useEffect(() => { document.querySelector(".scroll")?.scrollTo(0, 0); }, [tab, stack.length]);
  const top = stack[stack.length - 1];
  const tabs = p.role === "resident" ? TABS_RESIDENT : TABS_HOME;

  let title, body;
  if (top) {
    const rooms = state.rooms[p.place] || [];
    if (top.screen === "room") { title = rooms.find(r => r.id === top.params.id)?.name; body = <Room id={top.params.id} />; }
    if (top.screen === "appliance") { title = APPLIANCES.find(a => a.id === top.params.id)?.name; body = <Appliance id={top.params.id} />; }
    if (top.screen === "notifications") { title = "Where alerts reach you"; body = <Notifications />; }
    if (top.screen === "access") { title = "Made for everyone"; body = <Accessibility />; }
  } else {
    title = { rooms: "Rooms", appliances: "Machines", people: p.role === "resident" ? "Household" : "People", more: "More" }[tab];
    body = {
      home: <Home go={go} openSOS={() => setSheet("sos")} onGotThis={() => setSheet("gotthis")} />,
      rooms: <Rooms go={go} />, appliances: <Appliances go={go} />, people: <Household />, more: <More go={go} />,
    }[tab];
  }
  const place = PLACES[p.place];
  return (
    <>
      {top ? <TopBar title={title} onBack={back} />
        : tab === "home" ? <TopBar title={place.name} sub={place.address} right={<><button className="demo-btn" onClick={() => setSheet("demo")} aria-label="Show a demo scenario"><Icon name="play" size={14} /> Demo</button><button className="iconbtn boxed" aria-label={state.settings.simple ? "Leave simple mode" : "Accessibility"} onClick={() => state.settings.simple ? dispatch({ type: "settings", patch: { simple: false } }) : go("access", { id: 1 })}><Icon name={state.settings.simple ? "x" : "hand"} /></button></>} />
          : <TopBar title={title} />}
      <main className="scroll" id="main">{body}</main>
      <TabBar tabs={tabs} current={top ? null : tab} onChange={t => { setTab(t); setStack([]); }} />
      <AlertScreen onGotThis={() => setSheet("gotthis")} onSOS={() => { dispatch({ type: "dismissAlert" }); setSheet("sos"); }} />
      {sheet === "demo" && <DemoSheet onClose={() => setSheet(null)} />}
      {sheet === "gotthis" && <GotThisSheet onClose={() => setSheet(null)} />}
      {sheet === "sos" && <SOSSheet onClose={() => setSheet(null)} />}
    </>
  );
}

function Shell() {
  const { state } = useApp();
  const wide = useWide();
  const p = state.persona;
  const isPortal = p?.role === "manager";
  return (
    <div className="stage">
      <div className={"device" + (isPortal && wide ? " wide" : "") + (p && p.role !== "manager" && p.role !== "guest" ? " has-tabs" : " no-tabs")}>
        {!p ? <Welcome /> : isPortal ? <Portal /> : p.role === "guest" ? <GuestShell /> : <Resident />}
        {state.toast && <div className="toast" role="status"><Icon name="check" /> {state.toast}</div>}
      </div>
    </div>
  );
}

function GuestShell() {
  const [open, setOpen] = useState(false);
  return <>
    <GuestView openDemo={() => setOpen(true)} />
    <AlertScreen onGotThis={() => {}} onSOS={() => {}} />
    {open && <DemoSheet onClose={() => setOpen(false)} />}
  </>;
}

export default function App() {
  return <AppProvider><Shell /></AppProvider>;
}
