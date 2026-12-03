import { useState } from "react";
import { useApp } from "../store.jsx";
import { PERSONAS } from "../data.js";
import { Wordmark } from "../icons.jsx";
import { Row, Sheet } from "../ui.jsx";

export default function Welcome() {
  const { dispatch } = useApp();
  const [step, setStep] = useState("start");
  const [email, setEmail] = useState("");
  return (
    <div className="welcome">
      <Wordmark height={26} />
      <div className="art">
        <img src={import.meta.env.BASE_URL + "welcome.jpg"} alt="A mother laughing with her toddler at bath time" />
        <p>Splashing is allowed.<br />Floods are not.</p>
      </div>
      <h1 style={{ marginTop: 24 }}>Water peace of mind, for everyone at home.</h1>
      <p className="muted" style={{ marginTop: 8 }}>Vaylo learns your home, asks before it acts, and closes the water when it matters.</p>
      <div style={{ flex: 1, minHeight: 20 }} />
      <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
        <button className="pill pri block" onClick={() => setStep("who")}>Continue with Apple</button>
        <button className="pill ghost block" onClick={() => setStep("who")}>Continue with Google</button>
        <button className="pill ghost block" onClick={() => setStep("email")}>Continue with email</button>
        <p className="tiny muted center">Got a guest card or an invite? Just scan the QR code.</p>
      </div>
      {step === "email" && (
        <Sheet title="Sign in with email" onClose={() => setStep("start")}>
          <label className="field"><span>Email</span><input type="email" inputMode="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <button className="pill pri block" style={{ marginTop: 16 }} onClick={() => setStep("code")}>Send me a code</button>
          <p className="tiny muted center" style={{ marginTop: 10 }}>No passwords. We email you a 6-digit code.</p>
        </Sheet>
      )}
      {step === "code" && (
        <Sheet title="Enter your code" onClose={() => setStep("start")}>
          <p className="muted small">Sent to {email || "your email"}. Any code works in this prototype.</p>
          <label className="field" style={{ marginTop: 14 }}><span>6-digit code</span><input inputMode="numeric" autoComplete="one-time-code" defaultValue="482 913" /></label>
          <button className="pill pri block" style={{ marginTop: 16 }} onClick={() => setStep("who")}>Sign in</button>
        </Sheet>
      )}
      {step === "who" && (
        <Sheet title="Who are you today?" onClose={() => setStep("start")} label="Choose a demo profile">
          <p className="muted small">Prototype: see Vaylo through each person's eyes.</p>
          <div className="list" style={{ marginTop: 12 }}>
            {PERSONAS.map(p => <Row key={p.id} title={p.full} sub={`${p.title}. ${p.blurb}`} onClick={() => dispatch({ type: "login", persona: p })} />)}
          </div>
        </Sheet>
      )}
    </div>
  );
}
