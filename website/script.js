/* Annovium AI — interactions. No dependencies. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- placeholder outline mode ---------- */
  if (new URLSearchParams(location.search).has("ph")) document.body.classList.add("show-ph");
  addEventListener("keydown", (e) => {
    if (e.shiftKey && e.key.toLowerCase() === "p" && !/input|textarea/i.test(e.target.tagName)) document.body.classList.toggle("show-ph");
  });

  const phBtn = $("[data-ph-toggle]");
  phBtn && phBtn.addEventListener("click", () => {
    const on = document.body.classList.toggle("show-ph");
    $("b", phBtn).textContent = on ? "hide placeholders" : "show placeholders";
  });

  /* ---------- year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- nav: scrolled state, progress, active link, mobile ---------- */
  const nav = $(".nav"), bar = $(".progress span"), sticky = $(".sticky-cta");
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("is-scrolled", y > 10);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const contact = $("#contact").getBoundingClientRect();
    sticky.classList.toggle("show", y > innerHeight * 0.9 && (contact.top > innerHeight || contact.bottom < 0));
    // console tilt flattens as you scroll
    const c = $(".console");
    if (c && !reduce) c.style.setProperty("--tilt", `${Math.max(0, 8 - y / 40)}deg`);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = $(".nav__burger"), mob = $(".nav__mobile");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", open);
    mob.hidden = !open;
  });
  $$(".nav__mobile a").forEach((a) => a.addEventListener("click", () => { mob.hidden = true; burger.setAttribute("aria-expanded", "false"); }));

  const navLinks = $$(".nav__links a");
  const secObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["services", "process", "quality", "about", "careers"].forEach((id) => { const s = document.getElementById(id); s && secObs.observe(s); });

  /* "Book a call" buttons jump to the booking card and highlight it */
  $$("[data-book]").forEach((b) => b.addEventListener("click", () => {
    const card = $("#book");
    setTimeout(() => { card.animate([{ boxShadow: "0 0 0 0 rgba(139,227,107,.6)" }, { boxShadow: "0 0 0 14px rgba(139,227,107,0)" }], { duration: 1200, iterations: 2 }); }, 600);
  }));

  /* ---------- reveal on scroll ---------- */
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); } });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el, i) => { el.style.setProperty("--rd", `${(i % 4) * 0.08}s`); revObs.observe(el); });
  $$(".svc__demo, .targets").forEach((el) => revObs.observe(el));

  /* ---------- counters ---------- */
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target, to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0;
      const t0 = performance.now(), dur = reduce ? 1 : 1600;
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        el.textContent = (to * e).toFixed(dec);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObs.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countObs.observe(el));

  /* ---------- hero grid canvas: dots that light up near the cursor, with drifting "label boxes" ---------- */
  const cv = $(".hero__grid");
  if (cv) {
    const ctx = cv.getContext("2d");
    let w, h, dpr, mx = -999, my = -999, boxes = [];
    const gap = 28;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = () => {
      const bw = (2 + Math.random() * 4) * gap, bh = (2 + Math.random() * 3) * gap;
      const side = Math.random() < 0.5 ? Math.random() * (w * 0.22) : w * 0.78 + Math.random() * (w * 0.22 - bw);
      boxes.push({ x: Math.round(side / gap) * gap, y: Math.round((Math.random() * (h * 0.55)) / gap) * gap + gap * 2, w: bw, h: bh, t: 0, life: 260 + Math.random() * 160, label: ["car", "text", "speech", "pref: A", "person", "ORG"][Math.floor(Math.random() * 6)] });
    };
    size(); addEventListener("resize", size);
    cv.parentElement.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    cv.parentElement.addEventListener("pointerleave", () => { mx = my = -999; });
    let frame = 0, visible = true;
    new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(cv);
    const draw = () => {
      requestAnimationFrame(draw);
      if (!visible) return;
      frame++;
      ctx.clearRect(0, 0, w, h);
      for (let x = gap / 2; x < w; x += gap) {
        for (let y = gap / 2; y < h; y += gap) {
          const d = Math.hypot(x - mx, y - my), k = Math.max(0, 1 - d / 160);
          const fade = Math.min(1, (h - y) / (h * 0.5));
          ctx.fillStyle = k > 0 ? `rgba(139,227,107,${0.12 + k * 0.7})` : `rgba(237,239,236,${0.07 * fade})`;
          const r = 1 + k * 1.4;
          ctx.fillRect(x - r / 2, y - r / 2, r, r);
        }
      }
      if (!reduce && frame % 90 === 0 && boxes.length < 4) spawn();
      boxes = boxes.filter((b) => b.t < b.life);
      boxes.forEach((b) => {
        b.t++;
        const a = Math.min(1, b.t / 30, (b.life - b.t) / 30) * 0.5;
        const p = Math.min(1, b.t / 50);
        ctx.strokeStyle = `rgba(139,227,107,${a})`; ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(b.x, b.y, b.w * p, b.h * p);
        ctx.setLineDash([]);
        if (p === 1) {
          ctx.fillStyle = `rgba(139,227,107,${a})`;
          ctx.font = "500 10px 'Geist Mono', monospace";
          ctx.fillText(b.label, b.x + 2, b.y - 6);
        }
      });
    };
    draw();
  }

  /* ---------- annotation console ---------- */
  const con = $("[data-console]");
  if (con) {
    const tabs = $$(".console__tabs button", con), panes = $$(".pane", con), qa = $("[data-qa]", con);
    const CYCLE = 6000;
    con.style.setProperty("--cycle", CYCLE + "ms");
    let idx = 0, timer, qaTimers = [];
    const runQA = () => {
      qaTimers.forEach(clearTimeout); qa.textContent = "0";
      [1, 2, 3].forEach((n, i) => qaTimers.push(setTimeout(() => (qa.textContent = n), 900 + i * 1100)));
    };
    const runs = () => {
      const rs = $$(".run", panes[0]); rs.forEach((r) => r.classList.remove("on"));
      rs.forEach((r, i) => setTimeout(() => r.classList.add("on"), 500 + i * 900));
    };
    const ner = () => {
      const marks = $$("mark", panes[2]); marks.forEach((m) => m.classList.remove("on"));
      marks.forEach((m, i) => setTimeout(() => m.classList.add("on"), 300 + i * 420));
    };
    const rl = () => {
      const a = $('[data-resp="a"]', panes[4]), b = $('[data-resp="b"]', panes[4]);
      a.classList.remove("win"); b.classList.remove("lose");
      setTimeout(() => { a.classList.add("win"); b.classList.add("lose"); }, 1600);
    };
    const show = (i) => {
      idx = i;
      tabs.forEach((t, j) => { t.classList.toggle("is-active", j === i); t.setAttribute("aria-selected", j === i); });
      panes.forEach((p, j) => {
        p.classList.toggle("is-active", j === i);
        if (j === i) { // restart CSS animations
          $$(".bbox rect, .bbox text, .seg", p).forEach((el) => { el.style.animation = "none"; el.getBoundingClientRect(); el.style.animation = ""; });
        }
      });
      // restart tab progress bar
      const at = tabs[i]; at.classList.remove("is-active"); at.getBoundingClientRect(); at.classList.add("is-active");
      runQA();
      if (i === 0) runs();
      if (i === 2) ner();
      if (i === 4) rl();
    };
    const next = () => show((idx + 1) % tabs.length);
    const start = () => { clearInterval(timer); if (!reduce) timer = setInterval(next, CYCLE); };
    tabs.forEach((t, i) => t.addEventListener("click", () => { show(i); start(); }));
    con.addEventListener("mouseenter", () => { clearInterval(timer); con.classList.add("is-paused"); });
    con.addEventListener("mouseleave", () => { con.classList.remove("is-paused"); start(); });
    show(0); start();
  }

  /* ---------- waveforms ---------- */
  $$("[data-wave]").forEach((wv) => {
    const n = wv.classList.contains("wave--sm") ? 72 : 110;
    for (let i = 0; i < n; i++) {
      const env = Math.sin((i / n) * Math.PI) * 0.6 + 0.4;
      const h = Math.max(6, Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.17)) * 100 * env + Math.random() * 18);
      const bar = document.createElement("i"); bar.style.setProperty("--h", Math.min(100, h) + "%"); wv.appendChild(bar);
    }
    if (reduce) return;
    const bars = $$("i", wv); let p = 0;
    setInterval(() => { bars.forEach((b, i) => b.classList.toggle("on", i <= p)); p = (p + 1) % (bars.length + 12); }, 6000 / bars.length);
  });

  /* video frames ticker */
  const frames = $$(".vframes i");
  if (frames.length && !reduce) { let f = 0; setInterval(() => { frames.forEach((x, i) => x.classList.toggle("on", i === f)); f = (f + 1) % frames.length; }, 500); }

  /* ---------- services: sticky nav sync ---------- */
  const svcLinks = $$(".svc__nav a");
  const svcObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) svcLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  $$(".svc__panel").forEach((p) => svcObs.observe(p));

  /* ---------- statement: words light up as you scroll ---------- */
  const st = $("[data-words]");
  if (st) {
    const hl = ["saturate.", "can't", "yet,"];
    st.innerHTML = st.textContent.trim().split(/\s+/).map((w) => `<span class="w${hl.includes(w) ? " hl" : ""}">${w}</span>`).join(" ");
    const words = $$(".w", st);
    const upd = () => {
      const r = st.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < n || reduce));
    };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* ---------- process: line + lit steps ---------- */
  const steps = $("[data-steps]"), line = $(".steps__line span");
  if (steps) {
    const items = $$(".step", steps);
    const upd = () => {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.2)));
      line.parentElement.style.setProperty("--p", p);
      line.style.transform = `scaleX(${p})`;
      items.forEach((it, i) => it.classList.toggle("is-lit", p >= (i + 0.5) / items.length));
    };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* ---------- card spotlight + magnetic buttons ---------- */
  $$(".card").forEach((c) => c.addEventListener("pointermove", (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  }));
  if (!reduce && matchMedia("(pointer: fine)").matches) {
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
  }

  /* ---------- labelling playground: draw a box, score IoU vs gold ---------- */
  const stage = $("[data-play]");
  if (stage) {
    const svg = $("svg", stage), user = $(".user", svg), goldEl = $(".gold", svg);
    const gold = { x: +goldEl.getAttribute("x"), y: +goldEl.getAttribute("y"), w: +goldEl.getAttribute("width"), h: +goldEl.getAttribute("height") };
    const ring = $(".ring"), iouEl = $("[data-iou]"), verdict = $("[data-verdict]"), tip = $("[data-tip]");
    let start = null;
    const pt = (e) => { const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 800, y: ((e.clientY - r.top) / r.height) * 450 }; };
    const setRect = (a, b) => {
      const x = Math.max(0, Math.min(a.x, b.x)), y = Math.max(0, Math.min(a.y, b.y));
      const w = Math.min(800, Math.max(a.x, b.x)) - x, h = Math.min(450, Math.max(a.y, b.y)) - y;
      user.setAttribute("x", x); user.setAttribute("y", y); user.setAttribute("width", w); user.setAttribute("height", h);
      return { x, y, w, h };
    };
    const iou = (a, b) => {
      const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
      const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      const inter = ix * iy, uni = a.w * a.h + b.w * b.h - inter;
      return uni > 0 ? inter / uni : 0;
    };
    const score = (box) => {
      const v = iou(box, gold);
      ring.style.setProperty("--p", Math.round(v * 100));
      iouEl.textContent = v.toFixed(2);
      if (v >= 0.9) { verdict.textContent = "Expert-level box"; tip.textContent = "That would pass our L3 audit. Seriously, check out the Careers section."; }
      else if (v >= 0.75) { verdict.textContent = "Solid, nearly there"; tip.textContent = "Our reviewers would ask you to tighten the edges a little. Include the whole wheel and head."; }
      else if (v > 0) { verdict.textContent = "Needs another pass"; tip.textContent = "This one would be sent back at peer review. Hit Show gold label to compare."; }
      else { verdict.textContent = "Missed the cyclist"; tip.textContent = "Draw around the person and the bike together."; }
    };
    stage.addEventListener("pointerdown", (e) => { start = pt(e); stage.setPointerCapture(e.pointerId); stage.classList.add("used"); stage.classList.remove("reveal-gold"); setRect(start, start); });
    stage.addEventListener("pointermove", (e) => { if (start) setRect(start, pt(e)); });
    stage.addEventListener("pointerup", (e) => {
      if (!start) return;
      const box = setRect(start, pt(e)); start = null;
      if (box.w < 6 || box.h < 6) return;
      score(box);
    });
    $("[data-reset]").addEventListener("click", () => { setRect({ x: 0, y: 0 }, { x: 0, y: 0 }); stage.classList.remove("reveal-gold", "used"); ring.style.setProperty("--p", 0); iouEl.textContent = "–"; verdict.textContent = "Your turn"; tip.textContent = "Tight boxes touch the object's outermost pixels and nothing more."; });
    $("[data-reveal]").addEventListener("click", () => stage.classList.toggle("reveal-gold"));
  }

  /* ---------- final CTA: email -> prefill quote form ---------- */
  const pilot = $("[data-pilot]");
  pilot && pilot.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = $("input", pilot).value.trim();
    const q = $(".quote");
    if (q && v) q.email.value = v;
    $("#contact").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    setTimeout(() => q && q.name.focus({ preventScroll: true }), 700);
  });

  /* ---------- quote form ---------- */
  const form = $(".quote");
  if (form) {
    const sum = (k, v) => { const dd = $(`[data-sum="${k}"]`); dd.textContent = v || "Not selected"; dd.classList.toggle("set", !!v); };
    const refresh = () => {
      const fd = new FormData(form);
      sum("type", fd.getAll("type").join(", "));
      sum("volume", fd.get("volume"));
      const date = fd.get("deadline_date");
      sum("deadline", date ? new Date(date + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : fd.get("deadline"));
    };
    form.addEventListener("change", (e) => {
      if (e.target.name === "deadline") form.deadline_date.value = "";
      if (e.target.name === "deadline_date" && e.target.value) $$('input[name="deadline"]', form).forEach((r) => (r.checked = false));
      refresh();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let ok = true;
      ["name", "email"].forEach((n) => {
        const el = form[n], bad = !el.value.trim() || (n === "email" && !/^\S+@\S+\.\S+$/.test(el.value));
        el.classList.toggle("invalid", bad); if (bad) ok = false;
      });
      if (!new FormData(form).getAll("type").length) { $('[data-group="type"]').animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 300 }); ok = false; }
      if (!ok) return;

      const fd = new FormData(form);
      const data = {
        name: fd.get("name"), email: fd.get("email"), company: fd.get("company"), role: fd.get("role"),
        data_type: fd.getAll("type").join(", "), volume: fd.get("volume") || "", deadline: fd.get("deadline_date") || fd.get("deadline") || "",
        details: fd.get("details"), nda_first: fd.get("nda") ? "yes" : "no",
      };
      const endpoint = form.dataset.endpoint;
      const btn = $("button[type=submit]", form);
      btn.disabled = true; btn.textContent = "Sending…";
      try {
        if (endpoint) {
          const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
          if (!res.ok) throw new Error(res.status);
        } else {
          // No backend configured yet: open a pre-filled email instead.
          const body = Object.entries(data).map(([k, v]) => `${k.replace(/_/g, " ")}: ${v || "-"}`).join("\n");
          location.href = `mailto:hello@annovium.app?subject=${encodeURIComponent("Quote request: " + data.data_type)}&body=${encodeURIComponent(body)}`;
        }
        $(".form__ok", form).hidden = false;
      } catch (err) {
        btn.disabled = false; btn.textContent = "Something went wrong. Try again →";
      }
    });
  }
})();
