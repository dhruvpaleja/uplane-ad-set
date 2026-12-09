// An ad set for Uplane, written only from what uplane.com says about itself (read 10 Dec 2026).
// Every number in an ad must trace back to CLAIMS; check() enforces it.

export const READ_ON = "10 Dec 2026";
export const SOURCE = "https://uplane.com/";

export const CLAIMS = [
  { id: "roas", value: "31%", text: "Average ROAS increase, eight weeks after go-live" },
  { id: "cvr", value: "+78%", text: "Conversion rates, on average after using Uplane for 3 months" },
  { id: "spend", value: "-73%", text: "Production spend for performance marketing assets" },
  { id: "arya", value: "58%", text: "Arya: ROAS improved by 58%" },
];

export const HOOKS = [
  {
    id: "pair",
    angle: "Message match",
    kicker: "Ads + landing pages",
    headline: "Your ad and your landing page, made as a pair.",
    sub: "Ads and matching landing pages, produced daily from live performance data.",
    cta: "See what we'd make for you",
    primary: "Mismatched landing pages waste ad spend. Uplane makes the ad and the page together, on brand, daily.",
    adHeadline: "Ads and pages, made as a pair",
    page: { h1: "The landing page your ad promised.", sub: "Every Uplane ad ships with a page built for that exact message." },
  },
  {
    id: "variants",
    angle: "Volume",
    kicker: "One campaign",
    headline: "One campaign. Hundreds of variants.",
    sub: "Every audience gets its own creative, targeted with your first-party data.",
    cta: "Book a demo",
    primary: "One brief in, hundreds of on-brand ads out, each one for a different audience.",
    adHeadline: "Hundreds of on-brand variants",
    page: { h1: "A different ad for every audience you have.", sub: "One campaign becomes hundreds of variants, each targeted with your first-party data." },
  },
  {
    id: "spend",
    angle: "Proof",
    kicker: "Performance assets",
    headline: "-73% production spend.",
    sub: "For performance marketing assets, with 31% average ROAS lift eight weeks after go-live.",
    cta: "Book a demo",
    primary: "The output of a full team, on day one. 31% average ROAS lift eight weeks after go-live.",
    adHeadline: "The output of a full team",
    page: { h1: "The output of a full team, on day one.", sub: "31% average ROAS lift eight weeks after go-live, and 73% less spent producing assets." },
  },
];

export const FORMATS = {
  square: { w: 1080, h: 1080, label: "1:1 feed" },
  portrait: { w: 1080, h: 1350, label: "4:5 feed" },
  story: { w: 1080, h: 1920, label: "9:16 story / reel" },
};

// Meta shows about 125 characters of primary text and 40 of the headline before truncating.
export const LIMITS = { primary: 125, adHeadline: 40, headline: 52 };

export function numbersIn(s) {
  return s.match(/[-+]?\d[\d,.]*%?/g) || [];
}

const allowed = new Set(CLAIMS.flatMap((c) => [c.value, c.value.replace(/^[-+]/, ""), c.value.replace("-", "")]));

export function check(hook) {
  const out = [];
  for (const k of ["primary", "adHeadline", "headline"]) if (hook[k].length > LIMITS[k]) out.push(`${k} is ${hook[k].length} chars, limit ${LIMITS[k]}`);
  for (const k of ["headline", "sub", "primary", "adHeadline", "kicker"]) {
    for (const n of numbersIn(hook[k])) if (n.endsWith("%") && !allowed.has(n)) out.push(`"${n}" in ${k} is not a number uplane.com publishes`);
  }
  return out;
}

// The 15-second video ad, beat by beat.
export const BEATS = [
  { id: "hook", dur: 3.8, lines: ["Your ad says one thing.", "Your page says another."] },
  { id: "pair", dur: 2.8, lines: ["Uplane makes them", "as a pair."] },
  { id: "variants", dur: 3.0, lines: ["One campaign.", "Hundreds of variants."] },
  { id: "proof", dur: 3.6, lines: ["-73% production spend", "31% average ROAS lift"] },
  { id: "end", dur: 2.2, lines: ["Uplane runs your marketing."] },
];

export const duration = () => BEATS.reduce((s, b) => s + b.dur, 0);

export function at(t) {
  let s = 0;
  for (const b of BEATS) {
    if (t < s + b.dur) return { beat: b, local: t - s, p: (t - s) / b.dur, start: s };
    s += b.dur;
  }
  const last = BEATS[BEATS.length - 1];
  return { beat: last, local: last.dur, p: 1, start: s - last.dur };
}

const READ_CPS = 15;
export function checkVideo() {
  const out = [];
  for (const b of BEATS) {
    const chars = b.lines.join(" ").length;
    if (chars / READ_CPS > b.dur * 0.85) out.push(`${b.id}: ${chars} chars need ${(chars / READ_CPS).toFixed(1)}s to read, beat is ${b.dur}s`);
    for (const l of b.lines) for (const n of numbersIn(l)) if (n.endsWith("%") && !allowed.has(n)) out.push(`${b.id}: "${n}" not published`);
  }
  if (duration() > 15.5) out.push(`runs ${duration().toFixed(1)}s, aim for 15s or less`);
  return out;
}

const ts = (x) => { const ms = Math.round(x * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
export function captions() {
  let s = 0;
  return BEATS.map((b, i) => { const a = s; s += b.dur; return `${i + 1}\n${ts(a)} --> ${ts(s)}\n${b.lines.join(" ")}\n`; }).join("\n");
}
