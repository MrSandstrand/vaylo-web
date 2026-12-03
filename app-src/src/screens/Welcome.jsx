import { useState } from "react";
import { useApp } from "../store.jsx";
import { PERSONAS } from "../data.js";
import { Icon, Vaylo } from "../icons.jsx";
import { Sheet } from "../ui.jsx";

const PIC = { owner: "home", tenant: "building", student: "building", guest: "key", manager: "grid" };

export default function Welcome() {
  const { dispatch } = useApp();
  const [step, setStep] = useState("start"); // start | email | code | who
  const [email, setEmail] = useState("");

  const choose = p => dispatch({ type: "login", persona: p });

  return (
    <div className="welcome">
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
        <Vaylo size={34} /><b style={{ font: "800 1.3rem/1 var(--f-display)" }}>Vaylo</b>
      </div>
      <div className="art">
        <img src={import.meta.env.BASE_URL + "welcome.jpg"} alt="A mother laughing with her toddler at bath time" />
        <div className="shade" />
        <p className="cap">Splashing is allowed.<br />Floods are not.</p>
      </div>
      <div style={{ marginTop: 22 }} className="stack">
        <h1>Water peace of mind, for everyone at home.</h1>
        <p className="muted">Physical AI that learns your home, asks before it acts and closes the water when it matters.</p>
      </div>
      <div style={{ flex: 1, minHeight: 20 }} />
      <div className="stack" style={{ marginTop: 18 }}>
        <button className="btn primary block" onClick={() => setStep("who")}><Icon name="lock" size={20} /> Continue with Apple</button>
        <button className="btn ghost block" onClick={() => setStep("who")}>Continue with Google</button>
        <button className="btn ghost block" onClick={() => setStep("email")}>Continue with email</button>
        <p className="tiny muted" style={{ textAlign: "center" }}>Got a guest card or an invite? Just scan the QR code. No account needed.</p>
      </div>

      {step === "email" && (
        <Sheet title="Sign in with email" onClose={() => setStep("start")}>
          <div className="stack">
            <label className="field"><span>Email</span><input type="email" inputMode="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
            <button className="btn primary block" onClick={() => setStep("code")}>Send me a code</button>
            <p className="tiny muted">No passwords. We email you a 6-digit code.</p>
          </div>
        </Sheet>
      )}
      {step === "code" && (
        <Sheet title="Enter your code" onClose={() => setStep("start")}>
          <div className="stack">
            <p className="muted small">Sent to {email || "your email"}. For this prototype, any code works.</p>
            <label className="field"><span>6-digit code</span><input inputMode="numeric" autoComplete="one-time-code" defaultValue="482 913" /></label>
            <button className="btn primary block" onClick={() => setStep("who")}>Sign in</button>
          </div>
        </Sheet>
      )}
      {step === "who" && (
        <Sheet title="Who are you today?" onClose={() => setStep("start")} label="Choose a demo profile">
          <p className="muted small" style={{ marginBottom: 14 }}>Prototype: pick a person to see Vaylo through their eyes.</p>
          <div className="list">
            {PERSONAS.map(p => (
              <button key={p.id} className="row" onClick={() => choose(p)}>
                <span className={"badge-ic " + (p.id === "manager" ? "sand" : "")}><Icon name={PIC[p.id]} /></span>
                <span className="grow"><span className="t">{p.full}</span><span className="s">{p.title}</span><span className="s" style={{ marginTop: 4 }}>{p.blurb}</span></span>
                <span className="end"><Icon name="chev" size={18} /></span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}
