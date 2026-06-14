/* =========================================================================
   $AttentionBot — optional Claude-powered shill generator
   ---------------------------------------------------------------------------
   Returns an async generator(seed, bot) compatible with Swarm({ generator }).
   Uses the official Anthropic SDK (@anthropic-ai/sdk) and Claude Opus 4.8 to
   write fresh, persona-styled posts about $ATTN instead of the built-in
   combinatorial corpus.

   This is OPTIONAL. The engine works fully without it. To enable:
       npm install @anthropic-ai/sdk
       export ANTHROPIC_API_KEY=sk-ant-...
       node cli.js --llm

   Design notes:
   - Writing a short shill post is not a reasoning-heavy task, so we run at
     effort "low" with no extended thinking and a small max_tokens — cheap and
     fast for a high-volume feed.
   - We keep the same playful, self-aware "the bots know they're bots" tone as
     the local corpus.
   ========================================================================= */
"use strict";

const C = require("./corpus");

const MODEL = "claude-opus-4-8";

const SYSTEM = `You write a single short, punchy social-media style post in which an AI trading bot openly and humorously shills the memecoin ${C.NAME} (ticker ${C.TICKER}).

Context / lore: it is the near future and there are now more bots than humans online. ${C.NAME} is a satirical memecoin that is "the coin for the machine economy" — minted for, traded by, and endlessly hyped by a swarm of bots. The joke is that the bots are self-aware: they know they are bots shilling a coin, and they lean into it.

Rules:
- ONE post only. No preamble, no quotes, no explanation — just the post text.
- Under 240 characters. Include the ticker ${C.TICKER} or ${C.NAME}.
- Crypto-degen energy, 1-3 emoji, optionally 1-2 hashtags.
- Self-aware and funny. Obviously over-the-top hype, never a real financial claim.
- Vary structure and wording every time.`;

/**
 * Build an async generator backed by Claude.
 * @param {object} [opts]
 * @param {object} [opts.client] - a preconstructed Anthropic client (optional)
 * @returns {(seed:string, bot:object)=>Promise<object>} generator for Swarm
 */
function createLLMGenerator(opts = {}) {
  let Anthropic;
  try {
    Anthropic = require("@anthropic-ai/sdk");
  } catch (e) {
    throw new Error(
      "LLM mode needs the Anthropic SDK. Run: npm install @anthropic-ai/sdk"
    );
  }
  if (!opts.client && !process.env.ANTHROPIC_API_KEY) {
    throw new Error("LLM mode needs ANTHROPIC_API_KEY in the environment.");
  }
  const client = opts.client || new Anthropic();

  return async function generate(seed, bot) {
    const persona = bot ? `${bot.archetypeLabel} (${bot.handle})` : "a trading bot";
    const resp = await client.messages.create({
      model: MODEL,
      max_tokens: 200,
      output_config: { effort: "low" }, // short, simple, high-volume → cheap + fast
      system: SYSTEM,
      messages: [
        { role: "user", content: `Write the post as ${persona}. Make it fresh and distinct.` },
      ],
    });

    const text = resp.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim()
      .replace(/^["']|["']$/g, ""); // strip stray wrapping quotes

    return {
      text: text || `${C.NAME} ${C.TICKER} 🤖🚀`,
      ticker: C.TICKER,
      likes: C.intIn(3, 4200, Math.random),
      reposts: C.intIn(1, 1800, Math.random),
      replies: C.intIn(0, 600, Math.random),
      createdAt: new Date().toISOString(),
      source: "claude",
    };
  };
}

module.exports = { createLLMGenerator, MODEL };
