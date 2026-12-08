import { useEffect, useState } from "react";

// Phone models for the desktop demo stage. Sizes are CSS points (what the browser sees on the phone).
// safeT/safeB = status bar and home indicator areas; cut = dynamic island, punch-hole or none.
export const DEVICES = [
  { id: "iphone-pro", label: "iPhone Pro", sub: "6.3″ · 402 × 874", w: 402, h: 874, r: 55, safeT: 62, safeB: 34, cut: "island", os: "ios" },
  { id: "iphone-pro-max", label: "iPhone Pro Max", sub: "6.9″ · 440 × 956", w: 440, h: 956, r: 60, safeT: 62, safeB: 34, cut: "island", os: "ios" },
  { id: "iphone", label: "iPhone", sub: "6.1″ · 393 × 852", w: 393, h: 852, r: 53, safeT: 59, safeB: 34, cut: "island", os: "ios" },
  { id: "iphone-se", label: "iPhone SE", sub: "4.7″ · 375 × 667", w: 375, h: 667, r: 0, safeT: 20, safeB: 0, cut: "none", os: "ios" },
  { id: "pixel", label: "Google Pixel", sub: "6.3″ · 412 × 915", w: 412, h: 915, r: 44, safeT: 42, safeB: 24, cut: "hole", os: "android" },
  { id: "galaxy", label: "Samsung Galaxy S", sub: "6.2″ · 360 × 780", w: 360, h: 780, r: 40, safeT: 36, safeB: 24, cut: "hole", os: "android" },
];

const KEY = "vaylo-device";
function initialDevice() {
  const q = new URLSearchParams(location.search).get("device");
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
  return DEVICES.find(d => d.id === q) || DEVICES.find(d => d.id === saved) || DEVICES[0];
}

// Stage mode: on a computer or tablet the app is shown inside a phone. On a real phone it fills the screen.
const STAGE_Q = "(min-width: 640px) and (min-height: 560px)";
export function useStage() {
  const [on, setOn] = useState(() => window.matchMedia(STAGE_Q).matches);
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const m = window.matchMedia(STAGE_Q);
    const f = () => { setOn(m.matches); setVp({ w: window.innerWidth, h: window.innerHeight }); };
    m.addEventListener("change", f); window.addEventListener("resize", f);
    return () => { m.removeEventListener("change", f); window.removeEventListener("resize", f); };
  }, []);
  return { on, vp };
}

function StatusBar({ d }) {
  if (d.cut === "none") return (
    <div className="sbar se" aria-hidden="true"><span>9:41</span><span className="sb-r"><Bars /><Batt /></span></div>
  );
  return (
    <div className={"sbar " + d.os} style={{ height: d.safeT }} aria-hidden="true">
      <span className="sb-time">9:41</span>
      {d.cut === "island" ? <span className="island" /> : <span className="hole" />}
      <span className="sb-r"><Bars /><Wifi /><Batt /></span>
    </div>
  );
}
const Bars = () => <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx=".8" /><rect x="4.5" y="5" width="3" height="6" rx=".8" /><rect x="9" y="2.5" width="3" height="8.5" rx=".8" /><rect x="13.5" y="0" width="3" height="11" rx=".8" /></svg>;
const Wifi = () => <svg width="15" height="11" viewBox="0 0 15 11"><path d="M7.5 2.2c2.2 0 4.2.8 5.7 2.2l1.1-1.2A9.8 9.8 0 0 0 7.5.5 9.8 9.8 0 0 0 .7 3.2l1.1 1.2a8.2 8.2 0 0 1 5.7-2.2Zm0 3.3c1.3 0 2.5.5 3.4 1.3l1.1-1.2a6.6 6.6 0 0 0-9 0L4.1 6.8c.9-.8 2.1-1.3 3.4-1.3Zm0 3.2c-.5 0-.9.2-1.2.5L7.5 10.5l1.2-1.3c-.3-.3-.7-.5-1.2-.5Z" /></svg>;
const Batt = () => <svg width="27" height="12" viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="20" height="8" rx="2" /><rect x="24.6" y="4" width="1.6" height="4" rx=".8" opacity=".45" /></svg>;

// The frame: real phone size, scaled down to fit the window, with a model picker above it.
export function PhoneStage({ children, wide, className, showPicker = true }) {
  const { on, vp } = useStage();
  const [d, setD] = useState(initialDevice);
  const pick = id => {
    const n = DEVICES.find(x => x.id === id); setD(n);
    try { localStorage.setItem(KEY, id); } catch (e) { /* storage blocked */ }
    const u = new URL(location.href); u.searchParams.set("device", id); history.replaceState(null, "", u);
  };

  if (!on) return <div className="stage"><div className={"device " + className}>{children}</div></div>;
  if (wide) return <div className="stage on"><div className={"device wide " + className}>{children}</div></div>;

  const bezel = d.cut === "none" ? 14 : 12;
  const top = showPicker ? 64 : 24;
  const s = Math.min(1, (vp.h - top - 28) / (d.h + bezel * 2), (vp.w - 48) / (d.w + bezel * 2));
  const W = d.w + bezel * 2, H = d.h + bezel * 2;
  return (
    <div className="stage on">
      {showPicker && (
        <div className="picker">
          <span className="picker-tag">Beta</span>
          <label className="picker-sel">
            <span className="sr">Phone model</span>
            <select value={d.id} onChange={e => pick(e.target.value)}>
              <optgroup label="iPhone">{DEVICES.filter(x => x.os === "ios").map(x => <option key={x.id} value={x.id}>{x.label} · {x.sub}</option>)}</optgroup>
              <optgroup label="Android">{DEVICES.filter(x => x.os === "android").map(x => <option key={x.id} value={x.id}>{x.label} · {x.sub}</option>)}</optgroup>
            </select>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </label>
          <span className="picker-scale">{Math.round(s * 100)} %</span>
        </div>
      )}
      <div className="phone-slot" style={{ width: W * s, height: H * s }}>
        <div className={"phone " + d.os + (d.cut === "none" ? " se" : "")} style={{ width: W, height: H, padding: bezel, borderRadius: d.r ? d.r + bezel : 46, transform: `scale(${s})` }}>
          <div className={"device " + className} style={{ width: d.w, height: d.h, borderRadius: d.r, "--safe-t": d.safeT + "px", "--safe-b": d.safeB + "px" }}>
            <StatusBar d={d} />
            {children}
            {d.safeB > 0 && <span className="homebar" aria-hidden="true" />}
          </div>
        </div>
      </div>
    </div>
  );
}
