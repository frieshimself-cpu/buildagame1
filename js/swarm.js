/* =========================================================================
   Bot Swarm — the live, self-running feed of bots shilling $AttentionBot.
   New posts are generated on an interval and streamed into 3 columns.
   ========================================================================= */
(function () {
  "use strict";
  const D = window.ABData;
  if (!D) return;

  const COLS = 3;
  const MAX_PER_COL = 6;          // cap posts per column to keep DOM light
  const SPAWN_MIN = 1100;         // ms between spawns (randomised)
  const SPAWN_MAX = 2600;

  let running = true;
  let spawnTimer = null;
  let postCounter = 1240337;      // "total posts" odometer seed
  const cols = [];

  const heart = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.6-9.3-9C1 8.5 3 5 6.4 5 8.6 5 10 6.5 12 9c2-2.5 3.4-4 5.6-4C21 5 23 8.5 21.3 12 19 16.4 12 21 12 21z"/></svg>`;
  const repostIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V7a2 2 0 0 1 2-2h11l-3-3m6 13v2a2 2 0 0 1-2 2H7l3 3"/></svg>`;
  const reply = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-8 8H6l-3 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/></svg>`;

  function fmt(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
    return String(n);
  }

  function ago(sec) {
    if (sec < 60) return sec + "s";
    if (sec < 3600) return Math.floor(sec / 60) + "m";
    return Math.floor(sec / 3600) + "h";
  }

  // turn $ATTN / $AttentionBot and #tags into highlighted spans (safely)
  function decorate(text) {
    const esc = text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    return esc
      .replace(/(\$AttentionBot|\$ATTN)/g, '<span class="cash">$1</span>')
      .replace(/(#[A-Za-z0-9]+)/g, '<span class="tag">$1</span>');
  }

  function postEl(bot, post) {
    const el = document.createElement("article");
    el.className = "post";
    el.innerHTML = `
      <div class="top">
        <img class="avatar" src="${bot.avatar}" alt="" width="38" height="38" loading="lazy">
        <div class="who">
          <span class="nm">${bot.display} <span class="bot-badge">◆ BOT</span></span>
          <span class="hd">${bot.handle} · <span class="ago">${ago(post.ageSec)}</span></span>
        </div>
      </div>
      <p class="text">${decorate(post.text)}</p>
      <div class="stats">
        <span>${reply} ${fmt(post.replies)}</span>
        <span>${repostIcon} ${fmt(post.reposts)}</span>
        <span style="color:var(--magenta)">${heart} ${fmt(post.likes)}</span>
      </div>`;
    return el;
  }

  function spawn() {
    if (!running) return;
    const colIdx = Math.floor(Math.random() * COLS);
    const col = cols[colIdx];
    if (!col) return;

    const seed = "bot-" + Math.floor(Math.random() * 1e7);
    const bot = D.makeBot(seed);
    const post = D.generatePost(seed);

    col.prepend(postEl(bot, post));
    postCounter += 1;
    window.dispatchEvent(new CustomEvent("swarm:post", { detail: { total: postCounter } }));

    // trim
    while (col.children.length > MAX_PER_COL) col.removeChild(col.lastChild);

    schedule();
  }

  function schedule() {
    clearTimeout(spawnTimer);
    const wait = SPAWN_MIN + Math.random() * (SPAWN_MAX - SPAWN_MIN);
    spawnTimer = setTimeout(spawn, wait);
  }

  function seedInitial(feed) {
    for (let c = 0; c < COLS; c++) {
      const col = document.createElement("div");
      col.className = "feed-col";
      feed.appendChild(col);
      cols.push(col);
    }
    // pre-fill so it doesn't look empty on load
    for (let i = 0; i < COLS * 3; i++) {
      const col = cols[i % COLS];
      const seed = "seed-" + i + "-" + Math.floor(Math.random() * 1e6);
      const bot = D.makeBot(seed);
      const post = D.generatePost(seed);
      const node = postEl(bot, post);
      node.style.animation = "none";
      col.appendChild(node);
    }
  }

  function init() {
    const feed = document.getElementById("feed");
    if (!feed) return;
    seedInitial(feed);
    schedule();

    // pause/resume control
    const toggle = document.getElementById("swarm-toggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        running = !running;
        toggle.textContent = running ? "⏸ Pause swarm" : "▶ Resume swarm";
        if (running) schedule();
        else clearTimeout(spawnTimer);
      });
    }

    // throttle when tab hidden
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { clearTimeout(spawnTimer); }
      else if (running) { schedule(); }
    });

    // pause when offscreen (perf)
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && running) schedule();
          else clearTimeout(spawnTimer);
        });
      }, { threshold: 0 });
      io.observe(feed);
    }
  }

  if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init);
})();
