// Simple 24px stroke icons (own drawings, Lucide-style geometry). Decorative by default.
const P = {
  home: "M3 10.5 12 3l9 7.5M5 9.5V21h5v-6h4v6h5V9.5",
  rooms: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  pulse: "M3 12h4l2-6 4 12 2-6h6",
  people: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a6 6 0 0 1 4 7",
  more: "M4 7h16M4 12h16M4 17h16",
  drop: "M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z",
  valve: "M3 12h5M16 12h5M8 8h8v8H8zM12 8V4M9 4h6",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  check: "M5 12.5l4.5 4.5L19 7",
  x: "M6 6l12 12M18 6 6 18",
  chev: "M9 6l6 6-6 6",
  back: "M15 6l-6 6 6 6",
  plus: "M12 5v14M5 12h14",
  thermo: "M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z",
  humid: "M8 4c2 3 4 5 4 7a4 4 0 0 1-8 0c0-2 2-4 4-7zM17 9c1.5 2 3 3.6 3 5a3 3 0 0 1-6 0c0-1.4 1.5-3 3-5z",
  wifi: "M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01",
  wifiOff: "M2 9a15 15 0 0 1 6-3.4M22 9a15 15 0 0 0-8.5-4M9 16a5 5 0 0 1 6 0M12 19.5h.01M3 3l18 18",
  battery: "M3 8h15v8H3zM21 11v2",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  snow: "M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 4.5l3 2 3-2M9 19.5l3-2 3 2",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5",
  tv: "M3 6h18v11H3zM8 21h8M12 17v4",
  speaker: "M7 3h10v18H7zM12 15a2.5 2.5 0 1 0 0-.01M12 7h.01",
  fridge: "M6 3h12v18H6zM6 10h12M9 6v2M9 13v3",
  phone: "M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 19h2",
  watch: "M8 7h8v10H8zM9 7l1-4h4l1 4M9 17l1 4h4l1-4",
  msg: "M4 5h16v11H9l-5 4z",
  call: "M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z",
  light: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  ear: "M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0M10 9a2 2 0 0 1 4 0",
  hand: "M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v7M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.5-4.5a1.5 1.5 0 0 1 2.6-1.5L8 15",
  mic: "M9 4a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3",
  text: "M4 7V5h16v2M12 5v14M9 19h6",
  contrast: "M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18",
  motion: "M4 12h4M10 12h10M4 6h10M16 6h4M4 18h12M18 18h2",
  key: "M15 7a4 4 0 1 1-3.9 4.9L4 19v2h3v-2h2v-2h2l1.1-1.1A4 4 0 0 1 15 7zM16 9h.01",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2zM6.5 6.5h1v1h-1zM16.5 6.5h1v1h-1zM6.5 16.5h1v1h-1z",
  building: "M4 21V5l8-3v19M12 8h8v13M4 21h16M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2",
  wrench: "M14.5 6.5a4 4 0 0 0 5 5L12 19a2 2 0 0 1-3-3l7.5-7.5a4 4 0 0 0-2-2zM14.5 6.5 17 4",
  fan: "M12 12m-1.5 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M12 10.5C12 6 14 3 17 4s1 5-5 6.5M13.5 12c4.5 0 7.5 2 6.5 5s-5 1-6.5-5M10.5 12C6 12 3 10 4 7s5-1 6.5 5M12 13.5c0 4.5-2 7.5-5 6.5s-1-5 5-6.5",
  flame: "M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1.5 1 2.5 2.5 3 4 .5-2 0-4.5 0-7z",
  wave: "M2 12c2.5-5 4.5-5 7 0s4.5 5 7 0 4.5-5 6 0",
  sos: "M12 3 2 20h20zM12 10v4M12 17h.01",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  plane: "M3 13l7-2 4-8 2 1-2 8 6 2v2l-7-1-3 5H8l1-5-6-1z",
  doc: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  sparkle: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",
  camera: "M4 7h3l2-2h6l2 2h3v12H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
  share: "M12 3v12M8 7l4-4 4 4M5 12v8h14v-8",
  logout: "M10 4H5v16h5M15 8l4 4-4 4M19 12H9",
  play: "M8 5v14l11-7z",
  switch: "M4 8h13l-3-3M20 16H7l3 3",
  grid: "M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z",
};

export function Icon({ name, size = 22, stroke = 1.8, className = "", label, style }) {
  const d = P[name] || P.drop;
  return (
    <svg className={"ic " + className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style}
      aria-hidden={label ? undefined : true} role={label ? "img" : undefined} aria-label={label}>
      <path d={d} />
    </svg>
  );
}

export function Vaylo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <rect width="512" height="512" rx="112" fill="#13263A" />
      <g transform="translate(-6 -4)">
        <path fill="#fff" d="M70 150 L148 150 Q166 150 174 166 L250 326 C268 276 296 214 326 176 Q346 152 380 150 L392 150 L392 250 L298 382 Q282 410 248 410 L216 410 Q186 410 174 384 Z" />
        <path d="M404 114 C415 142 442 170 442 205 A39 39 0 0 1 364 205 C364 170 393 142 404 114 Z" fill="#5FA3F0" stroke="#13263A" strokeWidth="26" strokeLinejoin="round" paintOrder="stroke" />
      </g>
    </svg>
  );
}
