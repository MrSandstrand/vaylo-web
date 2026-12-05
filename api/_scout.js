// Vaylo Scout confirmation e-mail, sent to leads from /scout. Same table layout as _welcome.js, B2B tone.
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SITE = "https://getvaylo.io";

function scoutEmail({ name, org, confirmUrl }) {
  const firstRaw = (name || "").trim().split(/\s+/)[0] || "there";
  const first = esc(firstRaw);
  const site = org ? ` at ${esc(org)}` : "";
  const row = (n, title, text) => `
    <tr><td style="padding:0 0 18px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
        <td width="44" valign="top" style="padding-top:1px"><div style="width:30px;height:30px;border-radius:15px;background:#E3ECF8;color:#2A73C9;font:700 13px/30px Arial,Helvetica,sans-serif;text-align:center">${n}</div></td>
        <td valign="top"><p style="margin:0 0 2px;font:700 16px/1.4 Arial,Helvetica,sans-serif;color:#13263A">${title}</p><p style="margin:0;font:400 15px/1.55 Arial,Helvetica,sans-serif;color:#4E6273">${text}</p></td>
      </tr></table>
    </td></tr>`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light">
<title>Thanks for your interest in Vaylo Scout</title>
<style>@media (max-width:620px){.wrap{width:100%!important}.px{padding-left:24px!important;padding-right:24px!important}.h1{font-size:30px!important}}</style>
</head>
<body style="margin:0;padding:0;background:#FAF8F4">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">We got your note. A founder will get back to you personally.&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FAF8F4"><tr><td align="center" style="padding:28px 12px 40px">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#FFFFFF;border-radius:20px;overflow:hidden">

  <tr><td class="px" style="padding:28px 40px 22px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td><a href="${SITE}/scout" style="text-decoration:none"><img src="${SITE}/img/email-logo.png" width="110" height="32" alt="Vaylo" style="display:block;border:0;width:110px;height:auto"></a></td>
      <td align="right"><span style="display:inline-block;padding:6px 12px;border-radius:999px;background:#13263A;font:700 11px/1 Arial,Helvetica,sans-serif;letter-spacing:1.6px;color:#CDB9A6;text-transform:uppercase">Vaylo Scout</span></td>
    </tr></table>
  </td></tr>

  <tr><td style="padding:0 16px"><a href="${SITE}/scout"><img src="${SITE}/img/email-scout-hero.jpg" width="568" alt="A store manager and an employee talking in the morning, with Vaylo Scout on its charger" style="display:block;width:100%;max-width:568px;height:auto;border:0;border-radius:14px"></a></td></tr>

  <tr><td class="px" style="padding:32px 40px 8px">
    <p style="margin:0 0 10px;font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:2px;color:#B08D57;text-transform:uppercase">We got your note</p>
    <h1 class="h1" style="margin:0 0 14px;font:800 34px/1.12 Arial,Helvetica,sans-serif;letter-spacing:-0.5px;color:#13263A">Thanks, ${first}.<br>Let's give your building a night shift.</h1>
    <p style="margin:0 0 8px;font:400 16px/1.6 Arial,Helvetica,sans-serif;color:#4E6273">One of our founders will get back to you personally within a few working days. We'd like to understand your site${site}: the cold rooms, the technical spaces and what keeps you up at night.</p>
    <p style="margin:0 0 8px;font:400 16px/1.6 Arial,Helvetica,sans-serif;color:#4E6273">In a hurry? Just reply to this email with a good time to talk.</p>
  </td></tr>

  <tr><td class="px" style="padding:26px 40px 6px">
    <p style="margin:0 0 6px;font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:2px;color:#B08D57;text-transform:uppercase">What Scout does while you sleep</p>
    <p style="margin:0 0 22px;font:800 24px/1.2 Arial,Helvetica,sans-serif;color:#13263A">Finds it at night. Fixed by morning.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      ${row(1, "Patrols the whole building", "Thermal camera, air sensors and microphones on every round. Warm cable trays, open freezer doors and water on the floor get spotted early.")}
      ${row(2, "Answers your sensors", "When a Vaylo sensor flags a leak or a machine that sounds wrong, Scout goes there, looks and documents it with photos.")}
      ${row(3, "Hands you a morning list", "A short, prioritized work list with photos, ready before the first shift. The right tradesperson can be booked before anyone calls around.")}
    </table>
    <p style="margin:4px 0 0;font:400 14px/1.6 Arial,Helvetica,sans-serif;color:#4E6273"><b style="color:#13263A">People, not surveillance.</b> Scout watches buildings and equipment, not people.</p>
  </td></tr>

  <tr><td style="padding:18px 16px 0"><img src="${SITE}/img/email-scout.jpg" width="568" alt="Vaylo Scout, a white and navy inspection robot with a camera mast" style="display:block;width:100%;max-width:568px;height:auto;border:0;border-radius:14px"></td></tr>

  <tr><td class="px" style="padding:20px 40px 8px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#13263A;border-radius:16px"><tr><td style="padding:26px 26px 28px">
      <p style="margin:0 0 6px;font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:2px;color:#CDB9A6;text-transform:uppercase">Optional</p>
      <p style="margin:0 0 8px;font:700 20px/1.3 Arial,Helvetica,sans-serif;color:#FFFFFF">Want to follow Scout from the inside?</p>
      <p style="margin:0 0 20px;font:400 15px/1.6 Arial,Helvetica,sans-serif;color:#C9D3DE">Pilot news, progress and first access to new sites. A few emails a year. No spam, unsubscribe anytime.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-radius:999px;background:#5FA3F0">
        <a href="${esc(confirmUrl)}" style="display:inline-block;padding:15px 28px;font:700 14px/1 Arial,Helvetica,sans-serif;letter-spacing:1px;color:#0E1A24;text-decoration:none;border-radius:999px">YES, KEEP ME POSTED &rarr;</a>
      </td></tr></table>
      <p style="margin:14px 0 0;font:400 13px/1.5 Arial,Helvetica,sans-serif;color:#93A1B3">Skip it and we'll only reply to your inquiry.</p>
    </td></tr></table>
  </td></tr>

  <tr><td class="px" align="center" style="padding:28px 40px 36px">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-radius:999px;border:1.5px solid #13263A">
      <a href="${SITE}/scout?utm_source=scout-email&amp;utm_medium=email" style="display:inline-block;padding:14px 26px;font:700 14px/1 Arial,Helvetica,sans-serif;letter-spacing:1px;color:#13263A;text-decoration:none;border-radius:999px">SEE VAYLO SCOUT</a>
    </td></tr></table>
    <p style="margin:18px 0 0;font:400 14px/1.6 Arial,Helvetica,sans-serif;color:#4E6273">Questions? Just reply to this email.</p>
  </td></tr>

</table>

<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px"><tr><td class="px" style="padding:24px 40px 0;text-align:center">
  <p style="margin:0 0 6px;font:400 12px/1.6 Arial,Helvetica,sans-serif;color:#8A949B">Vaylo Scout &middot; Building operations, done gently &middot; made by Gorilla Forge</p>
  <p style="margin:0;font:400 12px/1.6 Arial,Helvetica,sans-serif;color:#8A949B">You're getting this because you contacted us about Vaylo Scout at getvaylo.io. Didn't? Ignore this email and you won't hear from us. <a href="${SITE}/privacy" style="color:#8A949B">Privacy</a></p>
</td></tr></table>

</td></tr></table>
</body></html>`;

  const text = `Thanks, ${firstRaw}. Let's give your building a night shift.

We got your note about Vaylo Scout. One of our founders will get back to you personally within a few working days. In a hurry? Just reply with a good time to talk.

What Scout does while you sleep:
1. Patrols the whole building with thermal camera, air sensors and microphones.
2. Answers your sensors: when a Vaylo sensor flags a leak or a machine that sounds wrong, Scout goes there and documents it.
3. Hands you a short, prioritized morning list with photos.
People, not surveillance: Scout watches buildings and equipment, not people.

Optional: want pilot news and progress updates? A few emails a year.
Yes, keep me posted: ${confirmUrl}

See Vaylo Scout: ${SITE}/scout

You're getting this because you contacted us about Vaylo Scout at getvaylo.io. Didn't? Ignore this email.`;

  return { subject: "Thanks, we'll be in touch about Vaylo Scout", html, text };
}

module.exports = { scoutEmail };
