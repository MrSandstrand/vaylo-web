# Vaylo app – prototype

Clickable prototype of the Vaylo app. One codebase:

- **Web / installable app:** https://getvaylo.io/app (open on a phone, Share → Add to Home Screen)
- **iPhone (TestFlight):** the same code wrapped with Capacitor (`ios/` folder)

All data is demo data. Nothing is connected to real hardware yet.

## Demo links (for meetings)

| What | Link |
|---|---|
| Start screen | https://getvaylo.io/app |
| Homeowner | https://getvaylo.io/app/?persona=owner |
| Night-time overflow + auto shutoff | https://getvaylo.io/app/?persona=owner&scenario=overflow |
| Slow drip, "I've got this" | https://getvaylo.io/app/?persona=owner&scenario=drip |
| Water heater sounds wrong | https://getvaylo.io/app/?persona=owner&scenario=appliance |
| Tenant in a condo | https://getvaylo.io/app/?persona=tenant |
| Student, water from above (Home SOS) | https://getvaylo.io/app/?persona=student&scenario=sos |
| Guest pass (no account) | https://getvaylo.io/app/?persona=guest |
| Vaylo Portal (property manager) | https://getvaylo.io/app/?persona=manager |
| Vaylo Scout (store manager, morning report) | https://getvaylo.io/app/?persona=store |
| Vaylo Scout website | https://getvaylo.io/scout |

Inside the app, tap the place label (HOME) at the top right of the home screen to play any scenario or switch person.

## Beta first, then /app

New design work goes to **https://getvaylo.io/beta** first. When a round is approved, it is promoted to /app.

```bash
npm run build:beta   # builds into ../beta  (getvaylo.io/beta)
npm run promote      # builds into ../app   (getvaylo.io/app)
```

On a computer the app is shown inside a phone at real size, scaled to fit the window. Pick the phone model at the top (iPhone Pro, Pro Max, iPhone, SE, Pixel, Galaxy S), or link straight to one with `&device=iphone-se`. On a real phone the app fills the screen.

## Live mode and the hardware emulator

Test the app without real sensors. Open **https://getvaylo.io/emulator-beta** and create a test site:

- **Home**: Control Unit, Combo Sensors, Pulse on the water heater.
- **MDU**: floors × units. Each unit has its own Control Unit and sensors. The technical room has the riser valve, an Extension Box and Pulse on the pumps. Standing water in a unit warns the unit directly below ("water through the ceiling").
- **Store**: Control Unit, leak sensors, fridges and freezers (cold-chain probes), Pulse on compressors and fans, and Scout.

Click any device to set its state. Every change goes to Supabase (project `vaylo-web`, tables `homes`, `devices`, `device_events`) and the app updates within a second. It works both ways: closing the water, away mode, Home SOS and Scout findings marked done in the app reach the emulator.

Sensor lights follow the product light codes: green dry, blue blink drying (shower zone), yellow pulse asking, red alarm (sound only when the sensor's own alarm closed the water), white sweep pairing. Three taps on a Combo (two presses on an Extension Box) after a shutoff open the water again and pause that sensor for 30 minutes; standing water still closes it.

| What | Link |
|---|---|
| Emulator (beta, work in progress) | https://getvaylo.io/emulator-beta |
| Emulator (stable, homes only) | https://getvaylo.io/emulator |
| Homeowner app, live | https://getvaylo.io/beta/?persona=owner&live=HOME-CODE |
| Tenant in one unit, live | https://getvaylo.io/beta/?persona=tenant&live=MDU-CODE-4b |
| Property dashboard (Portal), live | https://getvaylo.io/beta/?persona=manager&live=MDU-CODE |
| Scout portal, live | https://getvaylo.io/beta/?persona=store&live=STORE-CODE |

New emulator features are built in `emulator-beta.html` first and copied to `emulator.html` when approved (change `APP` from `/beta/` to `/app/` when copying). Only rows marked `simulated` can be read and written with the public key.

## Develop

```bash
cd app-src
npm install
npm run dev          # local dev server
npm run build        # builds the web app into ../app (served at getvaylo.io/app)
```

Push to `main` and Vercel deploys getvaylo.io including /app.

## TestFlight (iPhone)

You need: an Apple Developer account ($99/yr) and an app record in App Store Connect with bundle id `io.getvaylo.app`.

### Option A – with a Mac (fastest, ~30 min)

1. Install Xcode from the App Store, and Node 20+.
2. `cd app-src && npm install && npm run ios` (builds, syncs and opens Xcode).
3. In Xcode: select the **App** target → Signing & Capabilities → choose your Team.
4. Product → Archive → Distribute App → App Store Connect → Upload.
5. In App Store Connect → TestFlight: add internal testers (up to 100, no review needed).

### Option B – no Mac (Codemagic cloud build)

1. Sign up at codemagic.io with GitHub and add the `vaylo-web` repository.
2. In Codemagic → Team integrations → App Store Connect: add an API key (App Store Connect → Users and Access → Integrations → Keys). Name the integration **Vaylo ASC key**.
3. Start the workflow **Vaylo iOS TestFlight** (defined in `codemagic.yaml` at the repo root). It builds, signs and uploads to TestFlight.

Note: internal TestFlight testing has no review. External testers and the App Store need Apple review, and a final App Store version needs real device features (push, Bluetooth/Matter setup) beyond a web wrapper.

## Structure

- `src/data.js` – all demo content (homes, rooms, sensors, machines, people, buildings, access levels)
- `src/store.jsx` – app state and the scenario engine
- `src/screens/` – Welcome, Home, Alert, Rooms, Appliances, Household, More (notifications, accessibility), Portal
- `src/styles.css` – design tokens (same palette and fonts as getvaylo.io)
