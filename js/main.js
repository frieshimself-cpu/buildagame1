/* =========================================================================
   $AttentionBot — site interactions
   ========================================================================= */
(function () {
  "use strict";

  /* ---- Mobile nav -------------------------------------------------------*/
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
    links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => links.classList.remove("open")));
  }

  /* ---- Animated counters (count up when revealed) ---------------------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || "0", 10);
    const suffix = el.dataset.suffix || "";
    const prefix = el.dataset.prefix || "";
    const dur = 1400;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = prefix + val.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---- Reveal on scroll + trigger counters/bars ------------------------ */
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-count]").forEach(animateCount);
      e.target.querySelectorAll(".fill[data-w]").forEach((f) => { f.style.width = f.dataset.w; });
      obs.unobserve(e.target);
    });
  }, { threshold: 0.18 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ---- Live "posts shilled" odometer in swarm header ------------------- */
  const totalEl = document.getElementById("swarm-total");
  if (totalEl) {
    let shown = 1240337;
    totalEl.textContent = shown.toLocaleString("en-US");
    window.addEventListener("swarm:post", (e) => {
      shown = e.detail.total;
      totalEl.textContent = shown.toLocaleString("en-US");
    });
    // background drift so the number always feels alive
    setInterval(() => {
      shown += Math.floor(Math.random() * 7) + 1;
      totalEl.textContent = shown.toLocaleString("en-US");
    }, 1500);
  }

  // posts-per-second readout
  const ppsEl = document.getElementById("swarm-pps");
  if (ppsEl) setInterval(() => {
    const v = (3800 + Math.random() * 900).toFixed(0);
    ppsEl.textContent = Number(v).toLocaleString("en-US");
  }, 1800);

  /* ---- Hero terminal: type a fake shill-bot boot sequence -------------- */
  const term = document.getElementById("term-body");
  if (term) {
    const D = window.ABData;
    const lines = [
      { t: "$ attentionbot swarm --deploy", cls: "c-prompt" },
      { t: "› initialising attention engine ........ ok", cls: "c-ok" },
      { t: "› loading 1,000,000 bot personas ....... ok", cls: "c-ok" },
      { t: "› target ticker .......... $ATTN", cls: "c-dim" },
      { t: "› humans detected on network ..... 48%", cls: "c-warn" },
      { t: "› bots detected on network ....... 52%  [majority]", cls: "c-ok" },
      { t: "› consensus reached: ACCUMULATE", cls: "c-ok" },
      { t: "", cls: "" },
      { t: "swarm online. broadcasting:", cls: "c-prompt" },
    ];

    let li = 0;
    function typeLine() {
      if (li >= lines.length) { startBotFeed(); return; }
      const data = lines[li];
      const div = document.createElement("div");
      div.className = "ln " + data.cls;
      term.appendChild(div);
      let ci = 0;
      const speed = data.cls === "c-prompt" ? 26 : 9;
      (function type() {
        if (ci <= data.t.length) {
          div.textContent = data.t.slice(0, ci);
          ci++;
          setTimeout(type, speed + Math.random() * 18);
        } else { li++; setTimeout(typeLine, data.t === "" ? 120 : 320); }
      })();
    }

    function startBotFeed() {
      const cursor = document.createElement("span");
      cursor.className = "cursor";
      function emit() {
        const seed = "term-" + Math.floor(Math.random() * 1e6);
        const bot = D ? D.makeBot(seed) : null;
        const post = D ? D.generatePost(seed) : { text: "$ATTN to the moon 🤖🚀" };
        const div = document.createElement("div");
        div.className = "ln c-bot";
        const handle = bot ? bot.handle : "@bot_node_42";
        div.textContent = `[${handle}] ${post.text}`;
        term.insertBefore(div, cursor);
        // keep terminal from overflowing
        while (term.children.length > 11) term.removeChild(term.firstChild);
        term.scrollTop = term.scrollHeight;
        setTimeout(emit, 900 + Math.random() * 1400);
      }
      term.appendChild(cursor);
      emit();
    }

    // start when hero in view (or immediately)
    if ("IntersectionObserver" in window) {
      const tio = new IntersectionObserver((ents, obs) => {
        ents.forEach((e) => { if (e.isIntersecting) { typeLine(); obs.disconnect(); } });
      }, { threshold: 0.2 });
      tio.observe(term);
    } else { typeLine(); }
  }

  /* ---- Ticker tape: live-ish price wiggle ------------------------------ */
  const priceEls = document.querySelectorAll("[data-price]");
  if (priceEls.length) {
    let price = 0.00041;
    setInterval(() => {
      price = Math.max(0.00018, price * (1 + (Math.random() - 0.46) * 0.06));
      const chg = ((Math.random() - 0.35) * 22).toFixed(2);
      priceEls.forEach((el) => {
        el.textContent = "$" + price.toFixed(6);
      });
      document.querySelectorAll("[data-chg]").forEach((el) => {
        const up = parseFloat(chg) >= 0;
        el.textContent = (up ? "▲ +" : "▼ ") + chg + "%";
        el.className = up ? "up" : "dn";
      });
    }, 2200);
  }

  /* ---- Copy contract address ------------------------------------------- */
  const copyBtn = document.getElementById("copy-ca");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const ca = document.getElementById("ca-text").textContent.trim();
      const done = () => { const o = copyBtn.textContent; copyBtn.textContent = "✓ Copied"; setTimeout(() => (copyBtn.textContent = o), 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(ca).then(done).catch(done);
      else done();
    });
  }

  /* ---- Donut chart (tokenomics) — draw from data ----------------------- */
  const donut = document.getElementById("donut");
  if (donut) {
    const segs = [
      { label: "Swarm Treasury", pct: 40, color: "#00ffa3" },
      { label: "Liquidity Pool", pct: 30, color: "#00d2ff" },
      { label: "Bot Incentives", pct: 18, color: "#ff2d78" },
      { label: "Humans (charity)", pct: 7, color: "#ffce4d" },
      { label: "Core Daemons", pct: 5, color: "#7b61ff" },
    ];
    const R = 54, C = 2 * Math.PI * R, cx = 65, cy = 65;
    let offset = 0;
    const ns = "http://www.w3.org/2000/svg";
    segs.forEach((s) => {
      const len = (s.pct / 100) * C;
      const circle = document.createElementNS(ns, "circle");
      circle.setAttribute("cx", cx); circle.setAttribute("cy", cy); circle.setAttribute("r", R);
      circle.setAttribute("fill", "none");
      circle.setAttribute("stroke", s.color);
      circle.setAttribute("stroke-width", "16");
      circle.setAttribute("stroke-dasharray", `${len} ${C - len}`);
      circle.setAttribute("stroke-dashoffset", -offset);
      circle.setAttribute("transform", `rotate(-90 ${cx} ${cy})`);
      circle.style.transition = "stroke-dasharray 1.1s cubic-bezier(.2,.7,.2,1)";
      donut.appendChild(circle);
      offset += len;
    });
  }

  /* ---- Footer year ------------------------------------------------------*/
  const yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();
})();
