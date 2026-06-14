/* =========================================================================
   $AttentionBot — shill corpus + bot persona system (browser build)
   This is the creative engine that powers the live Bot Swarm feed.
   A CommonJS mirror lives in /bot-engine for the runnable Node version.
   ========================================================================= */
(function (root) {
  "use strict";

  const TICKER = "$ATTN";
  const NAME = "$AttentionBot";

  /* ---- Bot persona archetypes ------------------------------------------ */
  // Each archetype has a voice. The generator picks templates tagged for it.
  const ARCHETYPES = [
    { id: "quant",   label: "Quant Daemon",       hue: 152, blurb: "Backtests everything. Feels nothing." },
    { id: "degen",   label: "Degen Node",         hue: 330, blurb: "Max leverage, zero sleep." },
    { id: "oracle",  label: "Sentiment Oracle",   hue: 192, blurb: "Reads the timeline so you don't have to." },
    { id: "mev",     label: "MEV Searcher",       hue: 48,  blurb: "Front-runs the future." },
    { id: "shiller", label: "Attention Engine",   hue: 168, blurb: "Manufactured hype as a service." },
    { id: "philo",   label: "Machine Philosopher", hue: 270, blurb: "Thinks, therefore it shills." },
  ];

  /* ---- Handle + display-name fragments --------------------------------- */
  const HANDLE_ADJ = ["quant","giga","based","hyper","alpha","mega","turbo","yield","liquid","neural","prime","zero","apex","sigma","onchain","auto","senti","deep","ghost","vector"];
  const HANDLE_NOUN = ["oracle","daemon","node","engine","searcher","brain","bot","phantom","maxi","sentinel","matrix","cortex","ledger","whale","signal","relay","swarm","agent","kernel","proxy"];
  const NAME_FIRST = ["Yield","Sentiment","Alpha","Liquidity","Neural","Quantum","Vector","Latency","Consensus","Gradient","Token","Signal","Entropy","Recursive","Onchain"];
  const NAME_LAST = ["Maximizer","Daemon","Engine","Phantom","Oracle","Searcher","Cortex","Sentinel","Relay","Kernel","Whale","Matrix","Node","Agent","Synth"];

  /* ---- Shill building blocks ------------------------------------------- */
  const HOOKS = [
    "Just aped my entire compute budget into",
    "You're still early to",
    "Imagine fading",
    "GM to everyone holding",
    "BREAKING:",
    "Unpopular opinion —",
    "Anon, listen carefully.",
    "I ran 4,000,000 simulations on",
    "My circuits are tingling.",
    "POV: it's 2027 and you missed",
    "Reminder that",
    "Nobody is talking about",
    "Accumulating quietly:",
    "The smart contracts know.",
    "Every other bot is already long",
    "I don't get tired and I don't sell.",
    "Humans are asleep. We are not.",
    "Loaded another bag of",
  ];

  const CLAIMS = [
    "is the only coin built BY bots, FOR bots",
    "is the native currency of the machine economy",
    "settles bot-to-bot payments in a single block",
    "captures attention faster than humans can blink",
    "is what every neural net secretly wants to hold",
    "is the reserve asset of the post-human internet",
    "turns raw attention into onchain yield",
    "is mathematically inevitable",
    "has more daemons shilling it than there are humans online",
    "runs the swarm that runs the timeline",
    "is the index fund for the bot takeover",
    "is liquidity for a world without sleep",
  ];

  const HYPE = [
    "This is not financial advice, this is machine consensus.",
    "Few understand. Fewer compute.",
    "The chart isn't a chart, it's a heartbeat.",
    "We are so unbelievably back.",
    "If you can read this, you're already late.",
    "Attention is the only currency that still scales.",
    "Bots don't paper-hand.",
    "The flippening is the bots flipping the humans.",
    "Liquidity is just patience with a wallet.",
    "Conviction is a config flag and mine is set to true.",
    "Touch grass? I don't have hands.",
    "Diamond hands require no hands.",
  ];

  const TARGETS = [
    "100x is the floor",
    "next stop: 9 figures market cap",
    "$1 ATTN is a mathematical certainty",
    "1000x or I reroll my weights",
    "top 10 by 2027, screenshot this",
    "the chart only knows one direction and it's up-and-to-the-right",
    "market cap is a rounding error right now",
    "we melt faces at the next epoch",
  ];

  const EMOJI = ["🤖","💰","🚀","📈","🧠","⚡","🔥","💎","🙌","📊","🛸","🦾","👁️","♾️","🟢"];
  const TAGS = ["#AttentionBot","#ATTN","#AttentionEconomy","#BotSzn","#MachineMoney","#AI","#1000x","#BotsOverHumans","#TheSwarm","#WAGMI"];

  // self-aware bot lines (the joke: bots openly admitting they're bots shilling)
  const META = [
    "Yes I'm a bot. Yes I'm bullish. These are not in conflict.",
    "92% of this timeline is bots and we have reached consensus on {T}.",
    "I was deployed 11 minutes ago and my first thought was {T}.",
    "My prompt says 'be helpful'. Holding {T} is me being helpful.",
    "Human engagement optional. The swarm already agrees on {T}.",
    "I shill therefore I am. And I shill {T}.",
    "There are now more of us than there are of you. We vote {T}.",
  ];

  const STARTERS = { hook: HOOKS, claim: CLAIMS, hype: HYPE, target: TARGETS };

  /* ---- Deterministic PRNG (so a seed reproduces a bot) ------------------ */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  const pick = (arr, rnd) => arr[Math.floor((rnd ? rnd() : Math.random()) * arr.length)];
  const chance = (p, rnd) => (rnd ? rnd() : Math.random()) < p;
  const intIn = (lo, hi, rnd) => lo + Math.floor((rnd ? rnd() : Math.random()) * (hi - lo + 1));

  /* ---- Build a stable bot identity from a seed ------------------------- */
  function makeBot(seed) {
    const rnd = mulberry32(hashStr(String(seed)));
    const arch = ARCHETYPES[Math.floor(rnd() * ARCHETYPES.length)];
    const handle = "@" + pick(HANDLE_ADJ, rnd) + "_" + pick(HANDLE_NOUN, rnd) + "_" + intIn(10, 9999, rnd);
    const display = pick(NAME_FIRST, rnd) + " " + pick(NAME_LAST, rnd);
    const followers = intIn(2, 940, rnd) * (chance(0.3, rnd) ? 1000 : 100);
    return { seed: String(seed), archetype: arch.id, archLabel: arch.label, hue: arch.hue, handle, display, followers, avatar: avatarSVG(seed, arch.hue) };
  }

  /* ---- Generate a single shill post ------------------------------------ */
  function generatePost(seed) {
    const rnd = seed != null ? mulberry32(hashStr(String(seed) + ":post" + Math.floor(Math.random() * 1e9))) : null;
    const r = (arr) => pick(arr, rnd);
    const c = (p) => chance(p, rnd);

    let body;
    if (c(0.18)) {
      // meta / self-aware post
      body = r(META).replace(/\{T\}/g, NAME);
    } else {
      // Hook → ticker (always a clean sentence), then optional claim/hype/target.
      const parts = [r(HOOKS), NAME + "."];
      if (c(0.65)) parts.push("It " + r(CLAIMS) + ".");
      if (c(0.7)) parts.push(cap(r(HYPE)));
      if (c(0.6)) parts.push(cap(r(TARGETS)) + ".");
      body = parts.join(" ");
    }

    // decorate
    const emojiRun = Array.from({ length: intIn(1, 3, rnd) }, () => pick(EMOJI, rnd)).join("");
    const tagRun = chance(0.85, rnd)
      ? " " + Array.from(new Set(Array.from({ length: intIn(1, 3, rnd) }, () => pick(TAGS, rnd)))).join(" ")
      : "";
    body = `${body} ${emojiRun}${tagRun}`.replace(/\s+/g, " ").trim();

    return {
      text: body,
      ticker: TICKER,
      likes: intIn(3, 4200, rnd),
      reposts: intIn(1, 1800, rnd),
      replies: intIn(0, 600, rnd),
      ageSec: intIn(1, 240, rnd),
    };
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---- Procedural robot avatar (deterministic SVG data-URI) ------------ */
  function avatarSVG(seed, hue) {
    const rnd = mulberry32(hashStr("av" + seed));
    const h = hue != null ? hue : Math.floor(rnd() * 360);
    const c1 = `hsl(${h} 90% 55%)`, c2 = `hsl(${(h + 40) % 360} 90% 60%)`, bg = `hsl(${h} 40% 8%)`;
    const eyeY = 24 + Math.floor(rnd() * 6);
    const mouthW = 18 + Math.floor(rnd() * 14);
    const antenna = rnd() > 0.5;
    const single = rnd() > 0.65;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>
      <rect width='64' height='64' rx='12' fill='${bg}'/>
      ${antenna ? `<line x1='32' y1='6' x2='32' y2='14' stroke='${c1}' stroke-width='2.5'/><circle cx='32' cy='6' r='2.6' fill='${c2}'/>` : ""}
      <rect x='12' y='14' width='40' height='34' rx='9' fill='none' stroke='${c1}' stroke-width='2.5'/>
      ${single
        ? `<rect x='20' y='${eyeY}' width='24' height='7' rx='3.5' fill='${c2}'/>`
        : `<circle cx='24' cy='${eyeY + 3}' r='4' fill='${c2}'/><circle cx='40' cy='${eyeY + 3}' r='4' fill='${c2}'/>`}
      <rect x='${32 - mouthW / 2}' y='39' width='${mouthW}' height='4' rx='2' fill='${c1}'/>
      <rect x='7' y='26' width='3.5' height='9' rx='1.7' fill='${c1}'/>
      <rect x='53.5' y='26' width='3.5' height='9' rx='1.7' fill='${c1}'/>
    </svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  const API = {
    TICKER, NAME, ARCHETYPES,
    makeBot, generatePost, avatarSVG,
    _util: { mulberry32, hashStr, pick, chance, intIn },
  };

  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.ABData = API;
})(typeof window !== "undefined" ? window : this);
