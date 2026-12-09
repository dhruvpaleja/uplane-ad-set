import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SmoothScroll, Reveal, Arrow, easeOut } from "./motion";
import { drawStatic, drawVideo, fontsReady } from "./draw.js";
import { HOOKS, FORMATS, LIMITS, CLAIMS, READ_ON, check, duration, captions } from "../kit/ads.js";

const REPO = "https://github.com/dhruvpaleja/uplane-ad-set";
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const word = (w, i, cls = "") => (
  <motion.span key={i} className={`inline-block mr-[0.22em] ${cls}`} initial={{ opacity: 0, y: "0.45em", filter: "blur(10px)" }}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, delay: 0.15 + i * 0.07, ease: easeOut }}>{w}</motion.span>
);

function download(name, blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function Video({ scale = 0.5, t: tOut, playing = true, onTime, className = "" }) {
  const ref = useRef(null);
  const st = useRef({ t: 0, last: 0 });
  useEffect(() => {
    let id = 0, live = true;
    const c = ref.current, ctx = c.getContext("2d"), total = duration();
    fontsReady().then(() => {
      if (reduce() && tOut == null) { drawVideo(ctx, c.width, c.height, 8.2); return; }
      const loop = (now) => {
        if (!live) return;
        const s = st.current;
        if (tOut != null) s.t = tOut; else if (playing) s.t = (s.t + (s.last ? (now - s.last) / 1000 : 0)) % total;
        s.last = now;
        drawVideo(ctx, c.width, c.height, s.t);
        onTime?.(s.t);
        id = requestAnimationFrame(loop);
      };
      id = requestAnimationFrame(loop);
    });
    return () => { live = false; cancelAnimationFrame(id); };
  }, [tOut, playing, onTime]);
  return <canvas ref={ref} width={1080 * scale} height={1920 * scale} className={className} role="img" aria-label="15-second concept video ad for Uplane" />;
}

async function recordVideo(onProgress) {
  await fontsReady();
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
  const ctx = c.getContext("2d"), total = duration();
  const type = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  if (!type) throw new Error("This browser can't record video. Chrome or Edge can.");
  const rec = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 8_000_000 });
  const chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise((r) => (rec.onstop = r));
  rec.start(250);
  const t0 = performance.now();
  await new Promise((resolve) => {
    const step = () => { const t = (performance.now() - t0) / 1000; drawVideo(ctx, 1080, 1920, Math.min(t, total - 0.001)); onProgress(Math.min(1, t / total)); if (t < total + 0.2) requestAnimationFrame(step); else resolve(); };
    requestAnimationFrame(step);
  });
  rec.stop(); await done;
  return new Blob(chunks, { type: "video/webm" });
}

function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -70]);
  return (
    <section ref={ref} className="relative overflow-hidden bg-[linear-gradient(180deg,#000490_0%,#0025cd_55%,#2350ff_100%)] text-white">
      <motion.div style={{ y: y1 }} className="pointer-events-none absolute bottom-[12%] -left-[10%] w-[120%] h-[90px] blur-[50px] bg-[rgba(255,42,77,.7)]" />
      <motion.div style={{ y: y1 }} className="pointer-events-none absolute bottom-[4%] -left-[10%] w-[120%] h-[80px] blur-[60px] bg-[rgba(255,150,170,.45)]" />
      <div className="relative max-w-[1320px] mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-20 md:pb-24 grid grid-cols-1 lg:grid-cols-[1.25fr_.75fr] gap-12 items-center">
        <div>
          <motion.p className="mono text-[12px] uppercase text-white/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .8 }}>For Uplane's Video Producer, Landing Page Designer and Static Ad Designer roles</motion.p>
          <h1 className="kin mt-5 text-[clamp(48px,7vw,104px)]">
            {"Three roles.".split(" ").map((w, i) => word(w, i))}
            <br />
            {"One ad set.".split(" ").map((w, i) => word(w, i + 2, "text-[#ffd1da]"))}
          </h1>
          <motion.p className="mt-7 text-[18px] md:text-[20px] text-white/80 max-w-[52ch] leading-relaxed" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .7, ease: easeOut }}>
            I applied for all three remote roles, so here's the work for each: three static ads in three sizes, a 15-second video ad, and the landing pages they'd point to. Written only from what uplane.com says, rendered live in your browser, and exportable.
          </motion.p>
          <motion.div className="mt-9 flex flex-wrap gap-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .85, ease: easeOut }}>
            <a href="#statics" className="btn btn-w">See the ads <Arrow className="w-4 h-4" /></a>
            <a href="#me" className="btn btn-line">About me</a>
          </motion.div>
        </div>
        <motion.div style={{ y: y2 }} className="mx-auto" initial={{ opacity: 0, y: 30, filter: "blur(12px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, delay: .4, ease: easeOut }}>
          <div className="w-[min(70vw,320px)] rounded-[18px] overflow-hidden ring-1 ring-white/25 shadow-[0_30px_80px_-30px_rgba(0,0,0,.6)]"><Video className="w-full h-auto block" scale={0.4} /></div>
          <p className="mt-3 mono text-[11px] text-white/60 text-center">Live: the video ad, drawn frame by frame</p>
        </motion.div>
      </div>
    </section>
  );
}

const SHOTS = [["u1", "uplane.com"], ["u2", "Careers"], ["u5", "How it works"], ["u6", "Results"], ["u7", "Two ways to work"], ["u3", "Open roles on Ashby"]];
function Marquee() {
  const row = [...SHOTS, ...SHOTS];
  return (
    <section className="border-b border-line py-10 overflow-hidden">
      <p className="max-w-[1320px] mx-auto px-5 md:px-8 mono text-[12px] uppercase text-mute">Every line in the ads comes from these pages</p>
      <div className="mt-6 flex w-max gap-5 marq">
        {row.map(([f, l], i) => (
          <figure key={i} className="w-[300px] md:w-[420px] shrink-0">
            <img src={`./img/${f}.jpg`} alt={i < SHOTS.length ? `Uplane page: ${l}` : ""} loading="lazy" className="w-full aspect-[16/10] object-cover object-top rounded-lg border border-line" />
            <figcaption className="mt-2 text-[13px] text-mute">{l}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function StaticAd({ hook, format }) {
  const ref = useRef(null);
  const f = FORMATS[format];
  useEffect(() => { const c = ref.current; fontsReady().then(() => drawStatic(c.getContext("2d"), c.width, c.height, hook)); }, [hook, format]);
  const save = async () => {
    await fontsReady();
    const c = document.createElement("canvas"); c.width = f.w; c.height = f.h;
    drawStatic(c.getContext("2d"), f.w, f.h, hook);
    c.toBlob((b) => download(`uplane-${hook.id}-${format}.png`, b), "image/png");
  };
  const warn = check(hook);
  return (
    <Reveal className="min-w-0">
      <div className="rounded-[14px] overflow-hidden border border-line bg-[#0025cd]"><canvas ref={ref} width={f.w / 2} height={f.h / 2} className="w-full h-auto block" role="img" aria-label={`Static ad: ${hook.headline}`} /></div>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <p className="mono text-[12px] uppercase text-mute">{hook.angle}</p>
        <button onClick={save} className="text-[14px] font-semibold text-blue hover:underline">Save PNG</button>
      </div>
      <dl className="mt-2 text-[14px] border-t border-line">
        {[["Primary text", hook.primary, LIMITS.primary], ["Headline", hook.adHeadline, LIMITS.adHeadline]].map(([k, v, lim]) => (
          <div key={k} className="py-2.5 border-b border-line">
            <dt className="flex justify-between text-mute text-[12.5px]"><span>{k}</span><span className="mono">{v.length}/{lim}</span></dt>
            <dd className="mt-1">{v}</dd>
          </div>
        ))}
      </dl>
      <p className={`mt-2 mono text-[12px] ${warn.length ? "text-[#c2410c]" : "text-[#047857]"}`}>{warn.length ? warn.join("; ") : "Fits Meta's limits · numbers all from uplane.com"}</p>
    </Reveal>
  );
}

function Statics() {
  const [format, setFormat] = useState("portrait");
  return (
    <section id="statics" className="border-b border-line">
      <div className="max-w-[1320px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase text-blue">01 · Static ads</p>
          <h2 className="kin mt-4 text-[clamp(36px,5.2vw,70px)] max-w-[18ch]">Three angles, each in three sizes.</h2>
          <p className="mt-5 text-[17px] text-mute max-w-[62ch] leading-relaxed">Message match, volume and proof. Each ad comes with Meta copy cut to what shows before "See more", and every number in it is one uplane.com already publishes.</p>
        </Reveal>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
          {Object.entries(FORMATS).map(([k, f]) => (
            <button key={k} onClick={() => setFormat(k)} className={`pb-1 border-b-2 ${format === k ? "border-blue font-semibold" : "border-transparent text-mute hover:text-ink"}`}>{f.label}</button>
          ))}
        </div>
        <div className={`mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 ${format === "story" ? "lg:max-w-[1000px]" : ""}`}>
          {HOOKS.map((h) => <StaticAd key={h.id + format} hook={h} format={format} />)}
        </div>
      </div>
    </section>
  );
}

function VideoSection() {
  const [playing, setPlaying] = useState(true);
  const [scrub, setScrub] = useState(null);
  const [now, setNow] = useState(0);
  const [rec, setRec] = useState(null);
  const tRef = useRef(0);
  const onTime = useRef((t) => { tRef.current = t; }).current;
  useEffect(() => { const i = setInterval(() => setNow(tRef.current), 120); return () => clearInterval(i); }, []);
  const total = duration();
  const exp = async () => { try { setRec(0); download("uplane-concept-ad-9x16.webm", await recordVideo(setRec)); } catch (e) { alert(e.message); } setRec(null); };
  return (
    <section id="video" className="border-b border-line bg-[#f3f6ff]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-8 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-10 lg:gap-16 items-center">
        <div className="mx-auto">
          <div className="w-[min(78vw,340px)] rounded-[16px] overflow-hidden border border-line"><Video className="w-full h-auto block" playing={playing && scrub == null} t={scrub} onTime={onTime} /></div>
          <div className="mt-4 flex items-center gap-3">
            <button onClick={() => setPlaying((p) => !p)} className="btn btn-ghost !py-2 !px-3 w-[78px] justify-center">{playing ? "Pause" : "Play"}</button>
            <input type="range" min={0} max={total} step={0.05} value={scrub ?? now} aria-label="Scrub the video" onChange={(e) => setScrub(+e.target.value)} onPointerUp={() => setScrub(null)} onKeyUp={() => setScrub(null)} className="flex-1 accent-[#0025cd]" />
            <span className="mono text-[12px] text-mute w-[44px] text-right">{(scrub ?? now).toFixed(1)}s</span>
          </div>
        </div>
        <div>
          <Reveal>
            <p className="mono text-[12px] uppercase text-blue">02 · Video ad</p>
            <h2 className="kin mt-4 text-[clamp(36px,5.2vw,70px)] max-w-[15ch]">Fifteen seconds, five beats.</h2>
            <p className="mt-5 text-[17px] text-mute max-w-[56ch] leading-relaxed">Problem, fix, scale, proof, brand. The copy is timed so every line can be read at 15 characters a second, a test fails if it can't, and the captions file comes from the same script.</p>
          </Reveal>
          <ol className="mt-8 border-t border-line max-w-[560px]">
            {[["0–3.8s", "Your ad says one thing. Your page says another."], ["3.8–6.6s", "Uplane makes them as a pair."], ["6.6–9.6s", "One campaign. Hundreds of variants."], ["9.6–13.2s", "-73% production spend · 31% average ROAS lift"], ["13.2–15.4s", "Uplane runs your marketing. Book a demo."]].map(([t, l]) => (
              <li key={t} className="grid grid-cols-[96px_1fr] gap-3 py-3 border-b border-line text-[15px]"><span className="mono text-[12px] text-mute pt-0.5">{t}</span><span>{l}</span></li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={exp} disabled={rec != null} className="btn btn-p">{rec != null ? `Recording ${Math.round(rec * 100)}%` : "Save 1080×1920 video"}</button>
            <button onClick={() => download("uplane-concept-ad.srt", new Blob([captions()], { type: "text/plain" }))} className="btn btn-ghost">Captions (.srt)</button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pages() {
  return (
    <section id="pages" className="border-b border-line">
      <div className="max-w-[1320px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase text-blue">03 · Landing pages</p>
          <h2 className="kin mt-4 text-[clamp(36px,5.2vw,70px)] max-w-[18ch]">Each ad lands on a page that says the same thing.</h2>
          <p className="mt-5 text-[17px] text-mute max-w-[62ch] leading-relaxed">The first screen of the page repeats the ad's promise in the ad's colours, so nobody wonders if they clicked the wrong link. This page you're reading is the long version of the same idea.</p>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {HOOKS.map((h, i) => (
            <Reveal key={h.id} delay={i * .06} className="rounded-[14px] overflow-hidden border border-line bg-white">
              <div className="flex items-center gap-1.5 px-4 h-9 border-b border-line bg-[#f7f8fb]"><span className="w-2.5 h-2.5 rounded-full bg-[#e3e6ee]" /><span className="w-2.5 h-2.5 rounded-full bg-[#e3e6ee]" /><span className="w-2.5 h-2.5 rounded-full bg-[#e3e6ee]" /><span className="ml-3 mono text-[11px] text-mute truncate">concept landing page · {h.angle.toLowerCase()}</span></div>
              <div className="relative overflow-hidden bg-[linear-gradient(180deg,#000490,#0025cd_70%,#2350ff)] text-white px-6 pt-8 pb-10 min-h-[300px]">
                <div className="pointer-events-none absolute bottom-6 -left-6 right-[-24px] h-8 blur-[22px] bg-[rgba(255,42,77,.7)]" />
                <p className="relative mono text-[11px] uppercase text-white/70">{h.kicker}</p>
                <h3 className="relative kin mt-3 text-[34px]">{h.page.h1}</h3>
                <p className="relative mt-4 text-[15px] text-white/80 leading-relaxed">{h.page.sub}</p>
                <span className="relative mt-6 inline-flex rounded-[10px] bg-white text-[#0a0a0a] text-[14px] font-semibold px-4 py-2.5">{h.cta}</span>
              </div>
              <p className="px-5 py-3 text-[13px] text-mute border-t border-line">From the "{h.angle.toLowerCase()}" ad: <span className="text-ink">{h.adHeadline}</span></p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const HOW = [
  ["Only their numbers", `Every percentage traces to uplane.com (read ${READ_ON}): ${CLAIMS.map((c) => c.value).join(", ")}. A test fails if an ad uses any other number.`],
  ["Cut to what Meta shows", `Primary text stays under ${LIMITS.primary} characters and headlines under ${LIMITS.adHeadline}, so nothing important hides behind "See more".`],
  ["Readable at speed", "Each video line gets enough time to read at 15 characters a second. If a beat is too short, the build fails rather than the viewer."],
  ["One look, four places", "The cobalt sky and red horizon from your homepage run through the statics, the video, the landing pages and this page."],
];
function How() {
  return (
    <section className="border-b border-line">
      <div className="max-w-[1320px] mx-auto px-5 md:px-8 py-20 md:py-24">
        <Reveal><h2 className="kin text-[clamp(34px,4.6vw,60px)] max-w-[18ch]">Rules I held the set to.</h2></Reveal>
        <ol className="mt-10 border-t border-line">
          {HOW.map(([h, t], i) => (
            <Reveal key={h} delay={i * .04}>
              <li className="grid grid-cols-[44px_1fr] md:grid-cols-[80px_320px_1fr] gap-x-4 gap-y-1 py-6 border-b border-line">
                <span className="mono text-[13px] text-blue pt-1">0{i + 1}</span>
                <h3 className="text-[19px] font-semibold tracking-[-0.02em]">{h}</h3>
                <p className="col-start-2 md:col-start-3 text-[16px] text-mute leading-relaxed">{t}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

const ROLE = [
  ["I edit video", "My editing portfolio is at yatrimedia.com, and I take night shifts happily, so US hours are fine."],
  ["I run paid ads", "I plan and run Meta and Google campaigns, so I write ads for the auction, not for a mood board."],
  ["I build pages", "Five years of building for the web in React and Next.js, including the Jyotish app at Soul Yatri, now used by 5,000 astrologers. This page and its renderer are mine."],
  ["I sell", "I started in sales at Go Shoonya at 15 and have done 20,000+ one-to-one consultations, which is where hooks come from."],
];
function Role() {
  return (
    <section id="me" className="border-b border-line bg-[#f3f6ff]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase text-blue">Why me</p>
          <h2 className="kin mt-4 text-[clamp(36px,5.2vw,70px)] max-w-[17ch]">The video, the page and the ad are all one job to me.</h2>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
          {ROLE.map(([h, t], i) => (
            <Reveal key={h} delay={i * .05} className="rounded-[14px] border border-line bg-white p-6 md:p-8">
              <h3 className="text-[20px] font-semibold tracking-[-0.02em]">{h}</h3>
              <p className="mt-2 text-[16px] text-mute leading-relaxed">{t}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Final() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#0025cd,#000490)] text-white">
      <div className="pointer-events-none absolute top-[30%] -left-[10%] w-[120%] h-[70px] blur-[50px] bg-[rgba(255,42,77,.55)]" />
      <div className="relative max-w-[1320px] mx-auto px-5 md:px-8 py-24 md:py-32">
        <Reveal>
          <h2 className="kin text-[clamp(48px,8vw,116px)] max-w-[13ch]">Let me make the next batch with your engine.</h2>
          <p className="mt-6 text-[18px] text-white/80 max-w-[58ch]">I'm Dhruv Paleja, 20, from Mumbai. I applied for the remote Video Producer, Landing Page Designer and Static Ad Designer roles on your Ashby page. I'm happy to work US or Berlin hours, and I can join immediately.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="mailto:chindhru@gmail.com?subject=Uplane%20creative%20roles" className="btn btn-w">chindhru@gmail.com <Arrow className="w-4 h-4" /></a>
            <a href={REPO} className="btn btn-line">The code</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <SmoothScroll />
      <div className="bg-[#0a0a0a] text-white text-[13px] text-center px-4 py-2.5 mono">Not Uplane's website or ads. A job sample by Dhruv Paleja for three creative roles.</div>
      <div className="sticky top-0 z-30 bg-white/85 backdrop-blur border-b border-line">
        <div className="max-w-[1320px] mx-auto px-5 md:px-8 h-14 flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold tracking-[-0.02em] whitespace-nowrap">Ad set <span className="hidden sm:inline text-mute font-normal">for Uplane</span></span>
          <nav className="flex items-center gap-5 text-[14px]">
            <a href="#statics" className="hidden sm:inline text-mute hover:text-ink">Statics</a>
            <a href="#video" className="hidden sm:inline text-mute hover:text-ink">Video</a>
            <a href="#pages" className="hidden sm:inline text-mute hover:text-ink">Pages</a>
            <a href="#me" className="btn btn-p !py-2 whitespace-nowrap">About me</a>
          </nav>
        </div>
      </div>
      <main>
        <Hero />
        <Marquee />
        <Statics />
        <VideoSection />
        <Pages />
        <How />
        <Role />
        <Final />
      </main>
      <footer className="max-w-[1320px] mx-auto px-5 md:px-8 py-8 mono text-[12px] text-mute">Made by Dhruv Paleja as a job sample. Not affiliated with Uplane. Claims and screenshots are from uplane.com, read {READ_ON}.</footer>
    </>
  );
}
