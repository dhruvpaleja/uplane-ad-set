import { test } from "node:test";
import assert from "node:assert/strict";
import { HOOKS, CLAIMS, check, checkVideo, duration, at, captions, BEATS, numbersIn } from "../kit/ads.js";

test("every hook fits Meta's limits and only uses published numbers", () => {
  for (const h of HOOKS) assert.deepEqual(check(h), [], h.id);
});

test("an invented number is caught", () => {
  const bad = { ...HOOKS[2], headline: "-90% production spend." };
  assert.ok(check(bad).some((m) => m.includes("-90%")));
  const long = { ...HOOKS[0], adHeadline: "x".repeat(41) };
  assert.ok(check(long).some((m) => m.includes("adHeadline")));
});

test("every percentage in the set traces to a claim on uplane.com", () => {
  const vals = new Set(CLAIMS.map((c) => c.value.replace(/^[-+]/, "")));
  const all = HOOKS.flatMap((h) => [h.headline, h.sub, h.primary, h.page.h1, h.page.sub]).concat(BEATS.flatMap((b) => b.lines));
  for (const s of all) for (const n of numbersIn(s)) if (n.endsWith("%")) assert.ok(vals.has(n.replace(/^[-+]/, "")), `${n} in "${s}"`);
});

test("the video reads in time and runs about 15 seconds", () => {
  assert.deepEqual(checkVideo(), []);
  assert.ok(duration() >= 14 && duration() <= 15.5);
});

test("timeline lookup lands on the right beat", () => {
  assert.equal(at(0).beat.id, "hook");
  assert.equal(at(4.0).beat.id, "pair");
  assert.equal(at(duration() + 5).beat.id, "end");
});

test("captions cover every beat back to back", () => {
  const srt = captions();
  assert.equal(srt.split("-->").length - 1, BEATS.length);
  assert.match(srt, /00:00:00,000 --> 00:00:03,800/);
});
