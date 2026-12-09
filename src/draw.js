import { at, duration } from "../kit/ads.js";

const F = `"Inter Display", "Segoe UI", sans-serif`;
const M = `"JBMono", ui-monospace, monospace`;
const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const clamp = (x) => Math.min(1, Math.max(0, x));

export async function fontsReady() {
  if (!document.fonts) return;
  await Promise.all([document.fonts.load(`700 40px "Inter Display"`), document.fonts.load(`500 40px "Inter Display"`), document.fonts.load(`400 40px "JBMono"`)]).catch(() => {});
}

// Uplane's look: deep cobalt sky, a hot red horizon streak, pale blue below.
function sky(ctx, W, H, drift = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#000490"); g.addColorStop(0.42, "#0025cd"); g.addColorStop(0.6, "#2350ff"); g.addColorStop(0.74, "#7fa2ff"); g.addColorStop(1, "#dfe8ff");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const y = H * (0.7 + 0.02 * Math.sin(drift));
  ctx.save();
  ctx.filter = `blur(${Math.round(W * 0.035)}px)`;
  ctx.fillStyle = "rgba(255,42,77,.85)"; ctx.fillRect(-W * 0.1, y - H * 0.018, W * 1.2, H * 0.036);
  ctx.fillStyle = "rgba(255,140,160,.55)"; ctx.fillRect(-W * 0.1, y + H * 0.02, W * 1.2, H * 0.03);
  ctx.fillStyle = "rgba(10,20,120,.55)"; ctx.fillRect(-W * 0.1, y - H * 0.07, W * 1.2, H * 0.04);
  ctx.restore();
}

function logo(ctx, x, y, s, color = "#fff") {
  ctx.fillStyle = color; ctx.fillRect(x, y, s, s);
  ctx.fillStyle = "#0025cd";
  ctx.beginPath(); ctx.moveTo(x + s * 0.18, y + s); ctx.lineTo(x + s, y + s * 0.18); ctx.lineTo(x + s, y + s * 0.42); ctx.lineTo(x + s * 0.42, y + s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = color; ctx.font = `600 ${s * 0.95}px ${F}`; ctx.textBaseline = "middle"; ctx.letterSpacing = `${-s * 0.02}px`;
  ctx.fillText("uplane", x + s * 1.3, y + s * 0.52);
  ctx.letterSpacing = "0px";
}

export function wrap(ctx, text, maxW) {
  const words = text.split(" "), lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function button(ctx, x, y, label, u, dark = false) {
  ctx.font = `600 ${30 * u}px ${F}`;
  const w = ctx.measureText(label).width + 64 * u, h = 76 * u;
  rr(ctx, x, y, w, h, 14 * u); ctx.fillStyle = dark ? "#0a0a0a" : "#fff"; ctx.fill();
  ctx.fillStyle = dark ? "#fff" : "#0a0a0a"; ctx.textBaseline = "middle"; ctx.fillText(label, x + 32 * u, y + h / 2 + 1);
  return w;
}

// A tiny ad or landing-page card, used in the illustrations and the video.
function card(ctx, x, y, w, h, kind, accent, u, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.shadowColor = "rgba(0,4,80,.35)"; ctx.shadowBlur = 30 * u; ctx.shadowOffsetY = 10 * u;
  rr(ctx, x, y, w, h, 16 * u); ctx.fillStyle = "#fff"; ctx.fill();
  ctx.shadowColor = "transparent";
  const p = w * 0.09;
  ctx.fillStyle = accent; rr(ctx, x + p, y + p, w - 2 * p, kind === "ad" ? h * 0.48 : h * 0.3, 10 * u); ctx.fill();
  ctx.fillStyle = "#0a0a0a";
  const ty = y + p + (kind === "ad" ? h * 0.48 : h * 0.3) + p * 0.9;
  rr(ctx, x + p, ty, (w - 2 * p) * 0.85, h * 0.06, 4 * u); ctx.fill();
  ctx.fillStyle = "#c9cfdc";
  for (let i = 0; i < (kind === "ad" ? 2 : 4); i++) { rr(ctx, x + p, ty + h * (0.1 + i * 0.08), (w - 2 * p) * (0.95 - i * 0.12), h * 0.035, 3 * u); ctx.fill(); }
  ctx.fillStyle = accent; rr(ctx, x + p, y + h - p - h * 0.09, (w - 2 * p) * 0.45, h * 0.09, 8 * u); ctx.fill();
  ctx.font = `500 ${Math.max(10, 18 * u)}px ${M}`; ctx.fillStyle = "#6b7280"; ctx.textBaseline = "alphabetic";
  ctx.fillText(kind === "ad" ? "AD" : "PAGE", x + w - p - ctx.measureText(kind === "ad" ? "AD" : "PAGE").width, y + h - p * 0.6);
  ctx.restore();
}

const PALETTE = ["#0025cd", "#ff2a4d", "#111827", "#2350ff", "#f59e0b", "#10b981", "#7c3aed", "#0ea5e9"];

function illustration(ctx, hook, x, y, w, h, u) {
  if (h < 180 * u) return;
  if (hook.id === "pair") {
    const cw = Math.min(w * 0.36, h * 0.75), ch = cw * 1.05;
    const cy = y + (h - ch) / 2;
    card(ctx, x, cy + ch * 0.12, cw, ch * 0.8, "ad", "#0025cd", u);
    card(ctx, x + w - cw, cy - ch * 0.05, cw, ch * 1.1, "page", "#0025cd", u);
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 4 * u; ctx.setLineDash([12 * u, 10 * u]);
    ctx.beginPath(); ctx.moveTo(x + cw + 16 * u, cy + ch * 0.5); ctx.lineTo(x + w - cw - 16 * u, cy + ch * 0.5); ctx.stroke(); ctx.setLineDash([]);
  } else if (hook.id === "variants") {
    const cols = 8, gap = 10 * u, cw = (w - gap * (cols - 1)) / cols, ch = cw * 1.25, rows = Math.max(1, Math.floor((h + gap) / (ch + gap)));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) card(ctx, x + c * (cw + gap), y + r * (ch + gap), cw, ch, "ad", PALETTE[(r * 3 + c * 5) % PALETTE.length], u * 0.45);
  } else {
    const bars = [["Production spend", 1, 0.27], ["", 0, 0]];
    const bw = w, bh = 46 * u;
    ctx.font = `500 ${24 * u}px ${M}`; ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.textBaseline = "alphabetic";
    const by = y + h / 2 - bh;
    ctx.fillText("BEFORE", x, by - 12 * u);
    rr(ctx, x, by, bw, bh, 10 * u); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillText("WITH UPLANE", x, by + bh + 50 * u);
    rr(ctx, x, by + bh + 62 * u, bw * bars[0][2], bh, 10 * u); ctx.fillStyle = "#fff"; ctx.fill();
  }
}

export function drawStatic(ctx, W, H, hook) {
  const u = W / 1080, pad = 84 * u;
  ctx.clearRect(0, 0, W, H);
  sky(ctx, W, H);
  logo(ctx, pad, pad, 46 * u);
  ctx.textBaseline = "alphabetic";
  ctx.font = `500 ${24 * u}px ${M}`; ctx.fillStyle = "rgba(255,255,255,.72)";
  const ky = pad + 46 * u + (H > 1400 ? 220 : H > 1100 ? 130 : 90) * u;
  ctx.fillText(hook.kicker.toUpperCase(), pad, ky);
  const size = (H > 1400 ? 122 : H > 1100 ? 104 : 92) * u;
  ctx.font = `700 ${size}px ${F}`; ctx.letterSpacing = `${-size * 0.045}px`; ctx.fillStyle = "#fff";
  const lines = wrap(ctx, hook.headline, W - pad * 2);
  let y = ky + size * 1.05;
  for (const l of lines) { ctx.fillText(l, pad, y); y += size * 0.98; }
  ctx.letterSpacing = "0px";
  ctx.font = `500 ${32 * u}px ${F}`; ctx.fillStyle = "rgba(255,255,255,.86)";
  y += 14 * u;
  for (const l of wrap(ctx, hook.sub, W - pad * 2 - 80 * u)) { ctx.fillText(l, pad, y); y += 44 * u; }
  const by = H - pad - 76 * u;
  illustration(ctx, hook, pad, y + 40 * u, W - pad * 2, by - y - 90 * u, u);
  button(ctx, pad, by, hook.cta, u, true);
  ctx.font = `400 ${20 * u}px ${M}`; ctx.fillStyle = "rgba(10,10,10,.55)"; ctx.textBaseline = "alphabetic";
  const tag = "CONCEPT BY DHRUV PALEJA";
  ctx.fillText(tag, W - pad - ctx.measureText(tag).width, by + 48 * u);
}

function textIn(ctx, text, x, y, size, t0, t, u, color = "#fff", weight = 700) {
  const p = ease((t - t0) / 0.6);
  if (p <= 0) return;
  ctx.save();
  ctx.globalAlpha = p; ctx.filter = `blur(${(1 - p) * 14 * u}px)`;
  ctx.font = `${weight} ${size}px ${F}`; ctx.letterSpacing = `${-size * 0.045}px`; ctx.fillStyle = color; ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y + (1 - p) * 30 * u);
  ctx.restore();
}

export function drawVideo(ctx, W, H, t) {
  const u = W / 1080, pad = 84 * u;
  const { beat, local } = at(t);
  ctx.clearRect(0, 0, W, H);
  sky(ctx, W, H, t * 0.6);
  logo(ctx, pad, pad, 44 * u);
  const size = 104 * u, ty = H * 0.22;
  const [l1, l2] = beat.lines;

  if (beat.id === "hook") {
    textIn(ctx, l1, pad, ty, size * 0.82, 0.15, local, u);
    textIn(ctx, l2, pad, ty + size * 0.95, size * 0.82, 1.3, local, u, "#ffd1da");
    const cw = 360 * u, ch = 460 * u, cy = H * 0.42;
    const wob = Math.sin(local * 2) * 2;
    ctx.save(); ctx.translate(pad + cw / 2, cy + ch / 2); ctx.rotate(((-7 + wob) * Math.PI) / 180); card(ctx, -cw / 2, -ch / 2, cw, ch * 0.8, "ad", "#ff2a4d", u, ease(local / 0.5)); ctx.restore();
    ctx.save(); ctx.translate(W - pad - cw / 2, cy + ch / 2 + 40 * u); ctx.rotate(((8 - wob) * Math.PI) / 180); card(ctx, -cw / 2, -ch / 2, cw, ch * 1.1, "page", "#10b981", u, ease((local - 0.8) / 0.5)); ctx.restore();
  } else if (beat.id === "pair") {
    textIn(ctx, l1, pad, ty, size, 0.05, local, u);
    textIn(ctx, l2, pad, ty + size * 0.98, size, 0.45, local, u);
    const p = ease(local / 1.2), cw = 360 * u, ch = 460 * u, cy = H * 0.44;
    const lx = pad + (W / 2 - cw - 20 * u - pad) * p, rx = W - pad - cw - (W - pad - cw - (W / 2 + 20 * u)) * p;
    const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(",")})`;
    ctx.save(); ctx.translate(lx + cw / 2, cy + ch / 2); ctx.rotate(((-7 * (1 - p)) * Math.PI) / 180); card(ctx, -cw / 2, -ch * 0.4, cw, ch * 0.8, "ad", mix([255, 42, 77], [0, 37, 205]), u); ctx.restore();
    ctx.save(); ctx.translate(rx + cw / 2, cy + ch / 2); ctx.rotate(((8 * (1 - p)) * Math.PI) / 180); card(ctx, -cw / 2, -ch * 0.55, cw, ch * 1.1, "page", mix([16, 185, 129], [0, 37, 205]), u); ctx.restore();
  } else if (beat.id === "variants") {
    textIn(ctx, l1, pad, ty, size, 0.05, local, u);
    textIn(ctx, l2, pad, ty + size * 0.98, size, 0.5, local, u);
    const n = [1, 4, 16, 64][Math.min(3, Math.floor(local / 0.7))];
    const cols = Math.sqrt(n), area = W - pad * 2, gap = 14 * u, cw = (area - gap * (cols - 1)) / cols, ch = cw * 1.25;
    const top = H * 0.42;
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), c = i % cols;
      card(ctx, pad + c * (cw + gap), top + r * (ch * 0.62 + gap), cw, ch * 0.62, "ad", PALETTE[(i * 5) % PALETTE.length], u * Math.max(0.3, 1 / cols * 1.6), ease((local - (Math.floor(local / 0.7) * 0.7)) / 0.35 + (i < n / 4 ? 1 : 0)));
    }
  } else if (beat.id === "proof") {
    textIn(ctx, "-73%", pad, H * 0.36, 300 * u, 0.05, local, u);
    textIn(ctx, "production spend", pad, H * 0.36 + 80 * u, 54 * u, 0.3, local, u, "rgba(255,255,255,.9)", 500);
    textIn(ctx, "31%", pad, H * 0.62, 300 * u, 1.5, local, u);
    textIn(ctx, "average ROAS lift", pad, H * 0.62 + 80 * u, 54 * u, 1.75, local, u, "rgba(255,255,255,.9)", 500);
    textIn(ctx, "PER UPLANE.COM", pad, H * 0.62 + 140 * u, 24 * u, 2.0, local, u, "rgba(255,255,255,.7)", 500);
  } else {
    textIn(ctx, "You own the brand.", pad, H * 0.38, 84 * u, 0.05, local, u, "rgba(255,255,255,.85)", 500);
    const lines = ["Uplane runs", "your marketing."];
    lines.forEach((l, i) => textIn(ctx, l, pad, H * 0.38 + 130 * u + i * size, size, 0.3 + i * 0.15, local, u));
    if (local > 0.8) { ctx.save(); ctx.globalAlpha = ease((local - 0.8) / 0.5); button(ctx, pad, H * 0.62, "Book a demo at uplane.com", u, true); ctx.restore(); }
  }
  ctx.font = `400 ${20 * u}px ${M}`; ctx.fillStyle = "rgba(10,10,10,.5)"; ctx.textBaseline = "alphabetic";
  ctx.fillText("CONCEPT AD BY DHRUV PALEJA", pad, H - pad * 0.7);
  const prog = t / duration();
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(0, 0, W, 6 * u);
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W * prog, 6 * u);
}
