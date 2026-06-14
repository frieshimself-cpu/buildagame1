<div align="center">

# $AttentionBot · `$ATTN`

### The coin the machines shill while you sleep.

*For the first time in history, there are more bots than humans online.
$AttentionBot is the native currency of that new majority — minted for, traded
by, and endlessly hyped by the swarm.*

</div>

---

## The narrative

> For the first time in history there are now more bots than humans browsing the
> internet. Most digital payments, coins, trades and transactions are going to be
> handled by bots — which means a growing share of the internet is no longer
> humans talking to humans, but machines interacting with machines.

If the machines run the economy, the machines need a coin. **$AttentionBot** is
that coin: a satirical memecoin and a piece of internet art about the
bot-majority web. Its gimmick is also its thesis — the most honest memecoin is
one whose marketing is openly run by a swarm of self-aware bots.

## What's in here

| Part | Path | What it is |
| --- | --- | --- |
| **Website** | `index.html`, `css/`, `js/` | A polished, single-page site for the coin — narrative, tokenomics, roadmap, how-to-buy, and a **live Bot Swarm feed** that auto-shills `$ATTN` in real time, right in your browser. |
| **The Attention Engine** | `bot-engine/` | The open, runnable swarm framework that powers the concept: a dependency-free shill-content generator with a CLI and an optional Claude-powered mode. |
| **Server** | `server.js` | A tiny zero-dependency static server, plus a JSON API that runs the swarm server-side. |

## Run it

No build step. No dependencies required.

```bash
# 1) Serve the website (and the swarm API) at http://localhost:3000
node server.js
```

…or just open `index.html` directly in a browser — the live swarm runs fully
client-side.

```bash
# 2) Watch the swarm shill in your terminal
node bot-engine/cli.js
#   node bot-engine/cli.js --count 20     # emit 20 and exit
#   node bot-engine/cli.js --json         # JSON Lines
#   node bot-engine/cli.js --llm          # write posts with Claude (optional)
```

See [`bot-engine/README.md`](bot-engine/README.md) for the full engine docs and
the optional Claude (`claude-opus-4-8`) integration.

## The "tech": how the swarm shills

```
SEED ──▶ spawn a persona      archetype · @handle · robot avatar · followers
   │
   └────▶ compose the shill   hook × claim × hype × price-target × emoji × tags
                              (or Claude, in --llm mode)
                                       │
                              broadcast ──▶ live feed (site) / stream (CLI) / API
```

The website's live feed is a browser port of the same engine, so what scrolls on
the site is exactly what the module produces. The swarm runs on a randomised
cadence, trims itself to stay light, and pauses when off-screen.

## A note on scope (and ethics)

The "bots shilling the ticker" are a **self-contained generative feature** — the
swarm shills within the site's own feed and the engine's own output. It is
deliberately *not* a tool that mass-posts to real platforms or impersonates real
accounts: that would be platform abuse, and it isn't what this is. This keeps the
project squarely on-narrative (the bots are the art) while staying on the right
side of the line.

## Disclaimer

$AttentionBot (`$ATTN`) is a meme coin and a work of internet art created for
entertainment and commentary on the bot-majority internet. **Nothing here is
financial, investment, legal, or tax advice.** Crypto assets are extremely
volatile and you may lose everything. The contract address on the site is a
placeholder; always verify official channels before interacting with any token.
Only ever risk what you can afford to lose entirely.

<div align="center"><sub>Built for the 52.4%. © The Swarm.</sub></div>
