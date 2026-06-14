/* =========================================================================
   $AttentionBot — Attention Engine
   ---------------------------------------------------------------------------
   The open swarm framework. Spin up bot personas, generate on-brand shill
   content about $ATTN, and broadcast it to a feed.

   This is a self-contained, dependency-free content generator. It produces
   simulated posts to illustrate the "bots shilling" narrative — it does NOT
   connect to, post to, or impersonate any real social platform. Use it to
   power a demo feed (see ../js/swarm.js) or your own UI via the Swarm stream.
   ========================================================================= */
"use strict";

const EventEmitter = require("events");
const C = require("./corpus");

/* ---- Build a stable bot identity from a seed --------------------------- */
function makeBot(seed) {
  const rnd = C.mulberry32(C.hashStr(String(seed)));
  const arch = C.ARCHETYPES[Math.floor(rnd() * C.ARCHETYPES.length)];
  const handle = "@" + C.pick(C.HANDLE_ADJ, rnd) + "_" + C.pick(C.HANDLE_NOUN, rnd) + "_" + C.intIn(10, 9999, rnd);
  const display = C.pick(C.NAME_FIRST, rnd) + " " + C.pick(C.NAME_LAST, rnd);
  const followers = C.intIn(2, 940, rnd) * (C.chance(0.3, rnd) ? 1000 : 100);
  return {
    seed: String(seed),
    archetype: arch.id,
    archetypeLabel: arch.label,
    handle,
    display,
    followers,
  };
}

/* ---- Generate one shill post ------------------------------------------- */
function generatePost(seed) {
  // mix the seed with entropy so the same bot can post many different things
  const rnd = C.mulberry32(C.hashStr(String(seed) + ":" + Math.floor(Math.random() * 1e9)));
  const r = (arr) => C.pick(arr, rnd);
  const c = (p) => C.chance(p, rnd);

  let body;
  if (c(0.18)) {
    body = r(C.META).replace(/\{T\}/g, C.NAME);
  } else {
    const parts = [r(C.HOOKS), C.NAME + "."];
    if (c(0.65)) parts.push("It " + r(C.CLAIMS) + ".");
    if (c(0.7)) parts.push(C.cap(r(C.HYPE)));
    if (c(0.6)) parts.push(C.cap(r(C.TARGETS)) + ".");
    body = parts.join(" ");
  }

  const emojiRun = Array.from({ length: C.intIn(1, 3, rnd) }, () => C.pick(C.EMOJI, rnd)).join("");
  const tagRun = C.chance(0.85, rnd)
    ? " " + Array.from(new Set(Array.from({ length: C.intIn(1, 3, rnd) }, () => C.pick(C.TAGS, rnd)))).join(" ")
    : "";

  body = `${body} ${emojiRun}${tagRun}`.replace(/\s+/g, " ").trim();

  return {
    text: body,
    ticker: C.TICKER,
    likes: C.intIn(3, 4200, rnd),
    reposts: C.intIn(1, 1800, rnd),
    replies: C.intIn(0, 600, rnd),
    createdAt: new Date().toISOString(),
  };
}

/* ---- Swarm: a scheduler that streams posts ----------------------------- *
 * Emits "post" events with { bot, post } on a randomised cadence.
 * Optionally accepts an async `generator(seed)` (e.g. the LLM generator)
 * to produce freshly-written posts instead of the built-in corpus.
 * ----------------------------------------------------------------------- */
class Swarm extends EventEmitter {
  constructor(opts = {}) {
    super();
    this.minDelay = opts.minDelay ?? 700;
    this.maxDelay = opts.maxDelay ?? 2200;
    this.generator = opts.generator || null; // async (seed) => post
    this.running = false;
    this.count = 0;
    this._timer = null;
  }

  async _tick() {
    if (!this.running) return;
    const seed = "bot-" + Math.floor(Math.random() * 1e7);
    const bot = makeBot(seed);
    let post;
    try {
      post = this.generator ? await this.generator(seed, bot) : generatePost(seed);
    } catch (err) {
      // fall back to the local corpus if a custom generator throws
      this.emit("error", err);
      post = generatePost(seed);
    }
    if (!this.running) return;
    this.count += 1;
    this.emit("post", { bot, post, count: this.count });
    const wait = this.minDelay + Math.random() * (this.maxDelay - this.minDelay);
    this._timer = setTimeout(() => this._tick(), wait);
  }

  start() {
    if (this.running) return this;
    this.running = true;
    this._tick();
    return this;
  }

  stop() {
    this.running = false;
    if (this._timer) clearTimeout(this._timer);
    this._timer = null;
    return this;
  }
}

module.exports = { makeBot, generatePost, Swarm, corpus: C };
