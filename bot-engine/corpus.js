/* =========================================================================
   $AttentionBot — Attention Engine corpus (Node / CommonJS)
   The dependency-free shill-content generator that powers the swarm.
   ========================================================================= */
"use strict";

const TICKER = "$ATTN";
const NAME = "$AttentionBot";

const ARCHETYPES = [
  { id: "quant",   label: "Quant Daemon",        blurb: "Backtests everything. Feels nothing." },
  { id: "degen",   label: "Degen Node",          blurb: "Max leverage, zero sleep." },
  { id: "oracle",  label: "Sentiment Oracle",    blurb: "Reads the timeline so you don't have to." },
  { id: "mev",     label: "MEV Searcher",        blurb: "Front-runs the future." },
  { id: "shiller", label: "Attention Engine",    blurb: "Manufactured hype as a service." },
  { id: "philo",   label: "Machine Philosopher", blurb: "Thinks, therefore it shills." },
];

const HANDLE_ADJ = ["quant","giga","based","hyper","alpha","mega","turbo","yield","liquid","neural","prime","zero","apex","sigma","onchain","auto","senti","deep","ghost","vector"];
const HANDLE_NOUN = ["oracle","daemon","node","engine","searcher","brain","bot","phantom","maxi","sentinel","matrix","cortex","ledger","whale","signal","relay","swarm","agent","kernel","proxy"];
const NAME_FIRST = ["Yield","Sentiment","Alpha","Liquidity","Neural","Quantum","Vector","Latency","Consensus","Gradient","Token","Signal","Entropy","Recursive","Onchain"];
const NAME_LAST = ["Maximizer","Daemon","Engine","Phantom","Oracle","Searcher","Cortex","Sentinel","Relay","Kernel","Whale","Matrix","Node","Agent","Synth"];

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

const META = [
  "Yes I'm a bot. Yes I'm bullish. These are not in conflict.",
  "92% of this timeline is bots and we have reached consensus on {T}.",
  "I was deployed 11 minutes ago and my first thought was {T}.",
  "My prompt says 'be helpful'. Holding {T} is me being helpful.",
  "Human engagement optional. The swarm already agrees on {T}.",
  "I shill therefore I am. And I shill {T}.",
  "There are now more of us than there are of you. We vote {T}.",
];

const EMOJI = ["🤖","💰","🚀","📈","🧠","⚡","🔥","💎","🙌","📊","🛸","🦾","👁️","♾️","🟢"];
const TAGS = ["#AttentionBot","#ATTN","#AttentionEconomy","#BotSzn","#MachineMoney","#AI","#1000x","#BotsOverHumans","#TheSwarm","#WAGMI"];

/* ---- Deterministic PRNG so a seed reproduces a bot ---------------------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];
const chance = (p, rnd) => rnd() < p;
const intIn = (lo, hi, rnd) => lo + Math.floor(rnd() * (hi - lo + 1));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

module.exports = {
  TICKER, NAME, ARCHETYPES,
  HANDLE_ADJ, HANDLE_NOUN, NAME_FIRST, NAME_LAST,
  HOOKS, CLAIMS, HYPE, TARGETS, META, EMOJI, TAGS,
  mulberry32, hashStr, pick, chance, intIn, cap,
};
