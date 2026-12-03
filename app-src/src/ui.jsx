import { useEffect, useRef } from "react";
import { Icon } from "./icons.jsx";

export function TopBar({ title, sub, onBack, right }) {
  return (
    <header className="topbar">
      {onBack && <button className="iconbtn" onClick={onBack} aria-label="Back"><Icon name="back" /></button>}
      {sub ? <div className="place"><b>{title}</b><span>{sub}</span></div> : <div className="title">{title}</div>}
      {right}
    </header>
  );
}

export function TabBar({ tabs, current, onChange }) {
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map(t => (
        <button key={t.id} className="tab" aria-current={current === t.id ? "page" : undefined} onClick={() => onChange(t.id)}>
          <Icon name={t.icon} size={24} />{t.label}
        </button>
      ))}
    </nav>
  );
}

export function Switch({ on, onChange, label }) {
  return <button className="switch" role="switch" aria-checked={!!on} aria-label={label} onClick={() => onChange(!on)} />;
}

export function Row({ icon, tone, title, sub, end, onClick, children, as }) {
  const Tag = as || (onClick ? "button" : "div");
  return (
    <Tag className="row" onClick={onClick}>
      {icon && <span className={"badge-ic " + (tone || "")}><Icon name={icon} /></span>}
      {children}
      <span className="grow"><span className="t">{title}</span>{sub && <span className="s">{sub}</span>}</span>
      {end !== undefined ? <span className="end">{end}</span> : onClick ? <span className="end"><Icon name="chev" size={18} /></span> : null}
    </Tag>
  );
}

export function Sheet({ title, onClose, children, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.focus();
    const k = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); prev?.focus?.(); };
  }, [onClose]);
  return (
    <div className="scrim" onClick={e => e.target === e.currentTarget && onClose()}>
      <section className="sheet" role="dialog" aria-modal="true" aria-label={label || title} tabIndex={-1} ref={ref}>
        <div className="grab" />
        <div className="sheet-h"><h2>{title}</h2><button className="iconbtn" onClick={onClose} aria-label="Close"><Icon name="x" /></button></div>
        {children}
      </section>
    </div>
  );
}

// The Control Unit light ring, in the app.
export function Ring({ tone = "ok", size = 120, icon }) {
  const col = { ok: "#5FA3F0", ask: "#F2B84B", alarm: "#FF6B5E", closed: "#FF6B5E", restored: "#5BD08E", info: "#9FB2C5" }[tone] || "#5FA3F0";
  return (
    <div className="ring" data-tone={tone} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <circle className="r-glow" cx="60" cy="60" r="50" fill="none" stroke={col} strokeWidth="12" opacity=".5" style={{ filter: "blur(6px)" }} />
        <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="8" />
        <circle cx="60" cy="60" r="50" fill="none" stroke={col} strokeWidth="5" strokeLinecap="round" strokeDasharray={tone === "ask" ? "60 18" : "0"} />
        <circle cx="60" cy="60" r="36" fill="rgba(255,255,255,.06)" />
      </svg>
      <div className="r-center" style={{ color: col }}><Icon name={icon || { ok: "check", ask: "drop", alarm: "drop", closed: "valve", restored: "check", info: "shield" }[tone] || "check"} size={size * .3} stroke={2.2} /></div>
    </div>
  );
}

export function Spark({ data, color = "#2A73C9", min, max, height = 64, band }) {
  const lo = min ?? Math.min(...data) - 2, hi = max ?? Math.max(...data) + 2;
  const W = 300, H = height;
  const x = i => (i / (data.length - 1)) * W, y = v => H - ((v - lo) / (hi - lo)) * (H - 8) - 4;
  const d = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`Trend from ${data[0]} to ${data[data.length - 1]}`} style={{ height }}>
      {band && <rect x="0" y={y(band[1])} width={W} height={Math.max(0, y(band[0]) - y(band[1]))} fill="#E6F4EC" />}
      <path d={d + ` L${W} ${H} L0 ${H} Z`} fill={color} opacity=".08" />
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(data.length - 1)} cy={y(data[data.length - 1])} r="4" fill={color} />
    </svg>
  );
}

export function Levels({ level, tone }) {
  return (
    <div className={"levels " + (tone || "")} role="img" aria-label={["Dry", "Damp", "Wet", "Standing water"][level]}>
      {[0, 1, 2, 3].map(i => <div key={i} className={i <= level ? "on" : ""} />)}
    </div>
  );
}

export function SectionH({ title, action }) {
  return <div className="section-h"><h3>{title}</h3>{action}</div>;
}

export const levelText = l => ["Dry", "Damp", "Wet", "Standing water"][l] || "Dry";
