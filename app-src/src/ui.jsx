import { useEffect, useRef } from "react";
import { Icon, Wordmark } from "./icons.jsx";

export const RC = { ok: "#2A73C9", ask: "#E2A11B", alarm: "#D24A33", closed: "#D24A33", restored: "#2F9A6A", info: "#2A73C9" };

// Header from the sketch: wordmark left, place label right. The label opens the demo menu.
export function Top({ place, onPlace }) {
  return (
    <header className="top">
      <span className="wm"><Wordmark height={22} /></span>
      <button className="place" onClick={onPlace} aria-label={`${place}. Open menu`}>{place}<Icon name="chev" style={{ transform: "rotate(90deg)" }} /></button>
    </header>
  );
}

export function SubTop({ title, onBack, right }) {
  return (
    <header className="top-sub">
      {onBack && <button className="back" onClick={onBack} aria-label="Back"><Icon name="back" /></button>}
      <h1 style={{ flex: 1, marginLeft: onBack ? 0 : 10 }}>{title}</h1>
      {right}
    </header>
  );
}

export function TabBar({ tabs, current, onChange }) {
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map(t => (
        <button key={t.id} className="tab" aria-current={current === t.id ? "page" : undefined} onClick={() => onChange(t.id)}>
          <Icon name={t.icon} size={23} stroke={1.7} />{t.label}
        </button>
      ))}
    </nav>
  );
}

export function Switch({ on, onChange, label }) {
  return <button className="switch" role="switch" aria-checked={!!on} aria-label={label} onClick={() => onChange(!on)} />;
}

// A clean hairline row: optional coloured dot, text, value on the right.
export function Row({ dot, title, sub, end, onClick, lead }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag className="row" onClick={onClick}>
      {dot && <i className={"dot " + dot} aria-hidden="true" />}
      {lead}
      <span className="grow"><span className="t">{title}</span>{sub && <span className="s">{sub}</span>}</span>
      {end !== undefined ? <span className="end">{end}</span> : onClick ? <span className="end"><Icon name="chev" /></span> : null}
    </Tag>
  );
}

export function Sec({ title, action, children }) {
  return <section className="sec"><div className="sec-h"><span className="label">{title}</span>{action}</div>{children}</section>;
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
        <div className="sheet-h"><h2>{title}</h2><button className="xbtn" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button></div>
        {children}
      </section>
    </div>
  );
}

// The big status ring from the sketch. Word inside, color = state.
export function StatusRing({ tone = "ok", word, small, size = 184, pulse }) {
  return (
    <div className={"ring" + (pulse ? " pulse" : "")} style={{ "--rc": RC[tone] || RC.ok, width: size, height: size }} role="img" aria-label={`Status: ${word}${small ? ", " + small : ""}`}>
      <span>{word}{small && <small>{small}</small>}</span>
    </div>
  );
}

export function Spark({ data, color = "#2A73C9", min, max, band }) {
  const lo = min ?? Math.min(...data) - 2, hi = max ?? Math.max(...data) + 2, W = 300, H = 56;
  const x = i => (i / (data.length - 1)) * W, y = v => H - ((v - lo) / (hi - lo)) * (H - 8) - 4;
  const d = data.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`Trend from ${data[0]} to ${data[data.length - 1]}`}>
      {band && <rect x="0" y={y(band[1])} width={W} height={Math.max(0, y(band[0]) - y(band[1]))} fill="rgba(47,154,106,.08)" />}
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(data.length - 1)} cy={y(data[data.length - 1])} r="3.5" fill={color} />
    </svg>
  );
}

export function Levels({ level, tone }) {
  return <span className={"levels " + (tone || "")} role="img" aria-label={levelText(level)}>{[0, 1, 2, 3].map(i => <i key={i} className={i <= level ? "on" : ""} />)}</span>;
}

export const levelText = l => ["Dry", "Damp", "Wet", "Standing water"][l] || "Dry";
