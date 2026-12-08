import { useEffect, useRef, useState } from "react";
import { AppProvider, useApp, homeStatus } from "./store.jsx";
import { PLACES, SCENARIOS, APPLIANCES } from "./data.js";
import { Icon } from "./icons.jsx";
import { Row, Sec, Sheet, StatusRing, SubTop, Switch, TabBar, Top } from "./ui.jsx";
import Welcome from "./screens/Welcome.jsx";
import Home, { ValveRow } from "./screens/Home.jsx";
import { AlertScreen, GotThisSheet, SOSSheet } from "./screens/Alert.jsx";
import { Rooms, Room } from "./screens/Rooms.jsx";
import { Appliances, Appliance, machinesOf } from "./screens/Appliances.jsx";
import { Household } from "./screens/Household.jsx";
import { More, Notifications, Accessibility } from "./screens/More.jsx";
import Portal from "./screens/Portal.jsx";
import ScoutPortal from "./screens/ScoutPortal.jsx";
import { PhoneStage } from "./Frame.jsx";

const TABS = [
  { id: "home", label: "Home", icon: "home" },
  { id: "rooms", label: "Rooms", icon: "rooms" },
  { id: "appliances", label: "Machines", icon: "pulse" },
  { id: "people", label: "People", icon: "people" },
  { id: "more", label: "More", icon: "more" },
];

function useWide() {
  const q = "(min-width: 900px) and (min-height: 600px)";
  const [w, setW] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const f = () => setW(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return w;
}

const placeLabel = (p, st) => st?.live && st.liveDerived?.unit ? `Unit ${st.liveDerived.unit}` : st?.live && st.liveDerived?.kind === "home" && p.role !== "guest" ? "Home" : p.role === "guest" ? "Guest" : PLACES[p.place].kind === "house" ? "Home" : PLACES[p.place].name;

// Menu behind the place label: demo scenarios, simple mode, switch person.
function MenuSheet({ onClose }) {
  const { state, dispatch } = useApp();
  const list = SCENARIOS.filter(s => state.persona.place === "home" ? s.id !== "sos" : !["appliance", "humid", "freeze"].includes(s.id));
  const dot = t => ({ ok: "", ask: "amber", alarm: "red", info: "blue" }[t]);
  return (
    <Sheet title="Show a moment" onClose={onClose} label="Demo menu">
      <p className="muted small">Each one plays out a real moment in a home.</p>
      <div className="list" style={{ marginTop: 10 }}>
        {list.map(s => <Row key={s.id} dot={dot(s.tone)} title={s.title} sub={s.sub} end={state.scenario === s.id ? <Icon name="check" size={18} /> : ""} onClick={() => { dispatch({ type: "scenario", id: s.id }); onClose(); }} />)}
      </div>
      <Sec title="This prototype">
        <div className="list">
          {state.persona.role !== "guest" && <Row title="Simple mode" end={<Switch on={state.settings.simple} onChange={v => { dispatch({ type: "settings", patch: { simple: v } }); onClose(); }} label="Simple mode" />} />}
          <Row title="Switch person" sub={`Now: ${state.persona.full}`} onClick={() => dispatch({ type: "logout" })} />
          {state.live && <Row dot={state.live.status === "live" ? "blue" : "amber"} title={`Live test home: ${state.live.code}`} sub={{ live: "Connected. Change sensors in the emulator.", connecting: "Connecting…", missing: "Not found. Create it in the emulator.", error: "Can't reach the cloud right now." }[state.live.status]} onClick={() => window.open(`/emulator?home=${encodeURIComponent(state.live.code)}`, "_blank")} />}
        </div>
      </Sec>
    </Sheet>
  );
}

function Guest({ openMenu }) {
  const { state, dispatch } = useApp();
  const st = homeStatus(state);
  const closed = state.valve === "closed";
  const tone = closed ? "closed" : st.tone;
  return (
    <>
      <Top place="Guest" onPlace={openMenu} />
      <main className="scroll" aria-live="polite">
        <StatusRing tone={tone} word={closed ? "Water off" : tone === "ok" ? "All good" : tone === "ask" ? "Check?" : "Alarm"} />
        <div className="msg"><h1>{closed ? "Water is off" : tone === "ok" ? "Everything is dry" : st.title}</h1><p>{closed ? "Anna and David have been told." : "Welcome, Sofia. See water where it shouldn't be? Turn it off here."}</p></div>
        <Sec title="Water"><div className="list"><ValveRow /></div></Sec>
        <Sec title="Owners">
          <div className="list">
            <Row title="Anna" end={<Icon name="call" size={18} />} onClick={() => dispatch({ type: "toast", toast: "Calling Anna…" })} />
            <Row title="David" end={<Icon name="call" size={18} />} onClick={() => dispatch({ type: "toast", toast: "Calling David…" })} />
          </div>
        </Sec>
        <Sec title="Good to know">
          <div className="list">
            <Row title="The shower floor may get wet" sub="Vaylo only asks if it stays wet for an hour" />
            <Row title="No phone?" sub={`Hold the big button on the Control Unit for 3 seconds, or say "Alexa, turn off the water"`} />
          </div>
        </Sec>
        <p className="tiny muted center" style={{ marginTop: 16 }}>Guest pass until Sun 7 Dec</p>
      </main>
    </>
  );
}

function Resident() {
  const { state, dispatch } = useApp();
  const p = state.persona;
  const [tab, setTab] = useState("home");
  const [stack, setStack] = useState([]);
  const [sheet, setSheet] = useState(null);
  const scrollRef = useRef(null);
  const go = (screen, params = {}) => {
    if (TABS.some(t => t.id === screen) && !params.id) { setTab(screen); setStack([]); return; }
    setStack(s => [...s, { screen, params }]);
  };
  const back = () => setStack(s => s.slice(0, -1));
  useEffect(() => { scrollRef.current?.scrollTo(0, 0); }, [tab, stack.length]);
  const top = stack[stack.length - 1];
  const tabs = p.role === "resident" ? TABS.filter(t => t.id !== "appliances") : TABS;

  let title, body;
  if (top) {
    const rooms = state.rooms[p.place] || [];
    if (top.screen === "room") { title = rooms.find(r => r.id === top.params.id)?.name; body = <Room id={top.params.id} />; }
    if (top.screen === "appliance") { title = machinesOf(state).find(a => a.id === top.params.id)?.name; body = <Appliance id={top.params.id} />; }
    if (top.screen === "notifications") { title = "Alerts"; body = <Notifications />; }
    if (top.screen === "access") { title = "Made for everyone"; body = <Accessibility />; }
  } else {
    title = { rooms: "Rooms", appliances: "Machines", people: p.role === "resident" ? "Household" : "People", more: "More" }[tab];
    body = { home: <Home go={go} openSOS={() => setSheet("sos")} onGotThis={() => setSheet("gotthis")} />, rooms: <Rooms go={go} />, appliances: <Appliances go={go} />, people: <Household />, more: <More go={go} /> }[tab];
  }
  return (
    <>
      {!top && tab === "home" ? <Top place={placeLabel(p, state)} onPlace={() => setSheet("menu")} /> : <SubTop title={title} onBack={top ? back : undefined} />}
      <main className="scroll" ref={scrollRef}>{body}</main>
      <TabBar tabs={tabs} current={top ? null : tab} onChange={t => { setTab(t); setStack([]); }} />
      <AlertScreen onGotThis={() => setSheet("gotthis")} onSOS={() => { dispatch({ type: "dismissAlert" }); setSheet("sos"); }} />
      {sheet === "menu" && <MenuSheet onClose={() => setSheet(null)} />}
      {sheet === "gotthis" && <GotThisSheet onClose={() => setSheet(null)} />}
      {sheet === "sos" && <SOSSheet onClose={() => setSheet(null)} />}
    </>
  );
}

function GuestShell() {
  const [menu, setMenu] = useState(false);
  return <>
    <Guest openMenu={() => setMenu(true)} />
    <AlertScreen onGotThis={() => {}} onSOS={() => {}} />
    {menu && <MenuSheet onClose={() => setMenu(false)} />}
  </>;
}

function Shell() {
  const { state } = useApp();
  const wide = useWide();
  const p = state.persona;
  const portal = p?.role === "manager" || p?.role === "store";
  return (
    <PhoneStage wide={portal && wide} className={p && p.role !== "guest" ? "has-tabs" : ""}>
      {!p ? <Welcome /> : p.role === "store" ? <ScoutPortal /> : portal ? <Portal /> : p.role === "guest" ? <GuestShell /> : <Resident />}
      {state.toast && <div className="toast" role="status"><Icon name="check" size={18} /> {state.toast}</div>}
    </PhoneStage>
  );
}

export default function App() {
  return <AppProvider><Shell /></AppProvider>;
}
