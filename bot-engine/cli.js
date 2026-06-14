#!/usr/bin/env node
/* =========================================================================
   $AttentionBot — Attention Engine CLI
   ---------------------------------------------------------------------------
   Run the swarm from your terminal.

     node cli.js                 # stream the swarm to your terminal (Ctrl-C to stop)
     node cli.js --count 20      # emit 20 posts, then exit
     node cli.js --once          # emit a single post
     node cli.js --json          # emit JSON Lines (pipe to a file or a UI)
     node cli.js --llm           # use Claude to write fresh posts (needs SDK + key)
     node cli.js --min 400 --max 1200   # cadence in ms

   This emits SIMULATED posts to illustrate the narrative. It does not post to
   any real platform.
   ========================================================================= */
"use strict";

const { Swarm, generatePost, makeBot } = require("./index");

/* ---- tiny arg parser --------------------------------------------------- */
const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const val = (f, d) => {
  const i = args.indexOf(f);
  return i !== -1 && args[i + 1] ? args[i + 1] : d;
};

if (has("--help") || has("-h")) {
  console.log(require("fs").readFileSync(__filename, "utf8").split("\n").slice(2, 22).join("\n").replace(/^\s*\/?\*+ ?/gm, ""));
  process.exit(0);
}

const useJson = has("--json");
const useLLM = has("--llm");
const once = has("--once");
const count = once ? 1 : parseInt(val("--count", "0"), 10); // 0 = forever
const minDelay = parseInt(val("--min", "700"), 10);
const maxDelay = parseInt(val("--max", "2200"), 10);

/* ---- ANSI colours (skipped for --json) --------------------------------- */
const tty = process.stdout.isTTY && !useJson;
const c = (code, s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : s);
const green = (s) => c("38;5;48", s);
const cyan = (s) => c("38;5;45", s);
const magenta = (s) => c("38;5;205", s);
const dim = (s) => c("2", s);
const bold = (s) => c("1", s);

function highlight(text) {
  return text
    .replace(/(\$AttentionBot|\$ATTN)/g, (m) => green(bold(m)))
    .replace(/(#[A-Za-z0-9]+)/g, (m) => cyan(m));
}

function render({ bot, post, count: n }) {
  if (useJson) {
    process.stdout.write(JSON.stringify({ bot, post }) + "\n");
    return;
  }
  const head = `${bold(bot.display)} ${dim(bot.handle)} ${magenta("◆ BOT")} ${dim("· " + bot.archetypeLabel)}`;
  const stats = dim(`   ♥ ${post.likes.toLocaleString()}   ⇄ ${post.reposts.toLocaleString()}   💬 ${post.replies.toLocaleString()}`);
  process.stdout.write(`\n${head}\n  ${highlight(post.text)}\n${stats}\n`);
}

/* ---- single-shot ------------------------------------------------------- */
async function main() {
  let generator = null;
  if (useLLM) {
    try {
      const { createLLMGenerator, MODEL } = require("./llm");
      generator = createLLMGenerator();
      if (tty) console.log(dim(`# Claude-powered mode (${MODEL}). Posts written live.\n`));
    } catch (err) {
      console.error("LLM mode unavailable: " + err.message);
      console.error("Falling back to the built-in corpus.\n");
    }
  }

  if (once || count > 0) {
    let n = 0;
    const target = count > 0 ? count : 1;
    while (n < target) {
      const seed = "bot-" + Math.floor(Math.random() * 1e7);
      const bot = makeBot(seed);
      const post = generator ? await generator(seed, bot) : generatePost(seed);
      render({ bot, post, count: ++n });
    }
    return;
  }

  // continuous stream
  if (tty) console.log(green(bold("\n  $AttentionBot swarm online.")) + dim("  broadcasting… (Ctrl-C to stop)\n"));
  const swarm = new Swarm({ minDelay, maxDelay, generator });
  swarm.on("post", render);
  swarm.on("error", (e) => process.stderr.write(dim(`# generator error: ${e.message}\n`)));
  swarm.start();

  process.on("SIGINT", () => {
    swarm.stop();
    if (tty) console.log(dim(`\n\n  swarm halted. ${swarm.count} posts emitted this session.\n`));
    process.exit(0);
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
