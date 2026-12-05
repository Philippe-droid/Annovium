/* Quavium AI — interactions. No dependencies. */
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
    nav && nav.classList.toggle("is-scrolled", y > 10);
    if (bar) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const contactEl = $("#contact");
    if (sticky && contactEl) {
      const contact = contactEl.getBoundingClientRect();
      sticky.classList.toggle("show", y > innerHeight * 0.9 && (contact.top > innerHeight || contact.bottom < 0));
    }
    // console tilt flattens as you scroll
    const c = $(".console");
    if (c && !reduce) c.style.setProperty("--tilt", `${Math.max(0, 8 - y / 40)}deg`);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = $(".nav__burger"), mob = $(".nav__mobile");
  if (burger && mob) {
    burger.addEventListener("click", () => {
      const open = burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", open);
      mob.hidden = !open;
    });
    $$(".nav__mobile a").forEach((a) => a.addEventListener("click", () => { mob.hidden = true; burger.setAttribute("aria-expanded", "false"); }));
  }

  const navLinks = $$(".nav__links a");
  const secObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["services", "approach", "security", "faq"].forEach((id) => { const s = document.getElementById(id); s && secObs.observe(s); });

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
      boxes.push({ x: Math.round(side / gap) * gap, y: Math.round((Math.random() * (h * 0.55)) / gap) * gap + gap * 2, w: bw, h: bh, t: 0, life: 260 + Math.random() * 160, label: ["✓ pass", "preferred: A", "rubric 4/5", "✗ step 3", "verified", "needs review"][Math.floor(Math.random() * 6)] });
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
    const seq = (sel, p, gap, d0) => {
      const els = $$(sel, p); els.forEach((r) => r.classList.remove("on"));
      els.forEach((r, i) => setTimeout(() => r.classList.add("on"), d0 + i * gap));
    };
    const judge = (p) => {
      const a = $('[data-resp="a"]', p), b = $('[data-resp="b"]', p);
      a.classList.remove("win"); b.classList.remove("lose");
      setTimeout(() => { a.classList.add("win"); b.classList.add("lose"); }, 1600);
    };
    const FX = { runs: (p) => seq(".run", p, 900, 500), steps: (p) => seq(".sol__steps li", p, 800, 300), judge };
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
      const fx = FX[panes[i].dataset.fx];
      fx && fx(panes[i]);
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
    const all = st.textContent.trim().split(/\s+/), from = all.length - (st.dataset.hl || "").trim().split(/\s+/).filter(Boolean).length;
    st.innerHTML = all.map((w, i) => `<span class="w${i >= from ? " hl" : ""}">${w}</span>`).join(" ");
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

})();

/* ---------- Book a call: enquiry form in a pop-up ----------
   ENDPOINT: paste a form backend URL (Formspree, Basin, Getform, a Vercel function...)
   to receive submissions as JSON. Left empty, the form opens a pre-filled email to EMAIL.
   SCHEDULER: optional booking link (Cal.com, Calendly). If set, the thank-you screen offers it. */
(() => {
  const BOOKING = { ENDPOINT: "", EMAIL: "hello@quavium.com", SCHEDULER: "" };
  const triggers = document.querySelectorAll("[data-book]");
  if (!triggers.length || !window.HTMLDialogElement) return;

  const opt = (list) => list.map((v) => `<option>${v}</option>`).join("");
  const dlg = document.createElement("dialog");
  dlg.className = "book";
  dlg.setAttribute("aria-labelledby", "book-title");
  dlg.innerHTML = `
    <form class="book__form" novalidate>
      <button type="button" class="book__x" aria-label="Close" data-close>×</button>
      <div class="book__step" data-step="form">
        <p class="eyebrow">Book a call</p>
        <h2 id="book-title">Tell us about <span class="serif">your project.</span></h2>
        <p class="book__lede">A few details help us come to the call prepared. We reply within one business day.</p>
        <div class="book__grid">
          <label><span>First name</span><input name="first_name" autocomplete="given-name" required /></label>
          <label><span>Last name</span><input name="last_name" autocomplete="family-name" required /></label>
          <label><span>Work email</span><input name="email" type="email" autocomplete="email" required /></label>
          <label><span>Phone <em>optional</em></span><input name="phone" type="tel" autocomplete="tel" /></label>
          <label><span>Company</span><input name="company" autocomplete="organization" required /></label>
          <label><span>Your role</span><input name="role" autocomplete="organization-title" placeholder="e.g. ML lead, Head of research" /></label>
          <label><span>Company website <em>optional</em></span><input name="website" type="url" inputmode="url" placeholder="https://" /></label>
          <label><span>What are you looking for?</span><select name="interest" required><option value="">Choose one</option>${opt(["Evaluation tasks", "Expert judgments", "Reference solutions", "Tooling", "A mix of these", "Not sure yet"])}</select></label>
          <label><span>Field or domain <em>optional</em></span><input name="domain" placeholder="e.g. finance, medicine, software" /></label>
          <label><span>When do you want to start?</span><select name="timeline" required><option value="">Choose one</option>${opt(["As soon as possible", "Within a month", "In 1 to 3 months", "Just exploring"])}</select></label>
          <label class="book__wide"><span>What's going on, and why are you reaching out?</span><textarea name="message" rows="4" required placeholder="What your model needs to get better at, what you've tried, and any deadlines."></textarea></label>
          <label class="book__wide"><span>How did you hear about us? <em>optional</em></span><input name="source" /></label>
        </div>
        <label class="book__check"><input type="checkbox" name="consent" required /><span>I agree that Quavium AI may contact me about this enquiry, as described in the <a href="privacy.html" target="_blank" rel="noopener">privacy policy</a>.</span></label>
        <input type="text" name="_gotcha" class="book__hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <p class="book__err" role="alert" hidden></p>
        <button type="submit" class="btn btn--primary btn--lg btn--block">Send request <span class="btn__arrow">→</span></button>
      </div>
      <div class="book__step" data-step="done" hidden>
        <p class="eyebrow">Request received</p>
        <h2>Thanks, <span class="serif" data-name>we'll be in touch.</span></h2>
        <p class="book__lede" data-done-msg>We'll reply within one business day to set up a time.</p>
        <a class="btn btn--primary btn--lg" data-sched hidden target="_blank" rel="noopener">Pick a time now <span class="btn__arrow">→</span></a>
        <button type="button" class="btn btn--ghost btn--lg" data-close>Close</button>
      </div>
    </form>`;
  document.body.appendChild(dlg);

  const form = dlg.querySelector("form"), err = dlg.querySelector(".book__err");
  const stepForm = dlg.querySelector('[data-step="form"]'), stepDone = dlg.querySelector('[data-step="done"]');
  const open = (e) => {
    e && e.preventDefault();
    stepForm.hidden = false; stepDone.hidden = true; err.hidden = true;
    dlg.showModal(); document.documentElement.classList.add("book-open");
    setTimeout(() => form.first_name.focus(), 50);
  };
  const close = () => dlg.close();
  dlg.addEventListener("close", () => document.documentElement.classList.remove("book-open"));
  triggers.forEach((t) => t.addEventListener("click", open));
  dlg.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", close));
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
  if (location.hash === "#book") open();

  form.addEventListener("input", (e) => e.target.classList.remove("invalid"));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form._gotcha.value) return;
    let bad = null;
    form.querySelectorAll("[required]").forEach((el) => {
      const v = el.type === "checkbox" ? el.checked : el.value.trim();
      const ok = v && (el.type !== "email" || /^\S+@\S+\.\S+$/.test(el.value));
      el.classList.toggle("invalid", !ok); if (!ok && !bad) bad = el;
    });
    if (bad) { err.textContent = "Please fill in the highlighted fields."; err.hidden = false; bad.focus(); return; }
    err.hidden = true;

    const fd = new FormData(form); fd.delete("_gotcha");
    const data = Object.fromEntries(fd.entries());
    data.consent = "yes"; data.page = location.href; data.submitted_at = new Date().toISOString();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.firstChild.textContent = "Sending… ";
    try {
      if (BOOKING.ENDPOINT) {
        const res = await fetch(BOOKING.ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
        if (!res.ok) throw new Error(res.status);
      } else {
        const labels = { first_name: "First name", last_name: "Last name", email: "Email", phone: "Phone", company: "Company", role: "Role", website: "Website", interest: "Looking for", domain: "Field", timeline: "Start", message: "Details", source: "Heard about us" };
        const body = Object.entries(labels).map(([k, l]) => `${l}: ${data[k] || "-"}`).join("\n");
        location.href = `mailto:${BOOKING.EMAIL}?subject=${encodeURIComponent(`Book a call: ${data.company}`)}&body=${encodeURIComponent(body)}`;
        dlg.querySelector("[data-done-msg]").textContent = "Your email app should open with your details filled in. Press send and we'll reply within one business day.";
      }
      dlg.querySelector("[data-name]").textContent = `${data.first_name}.`;
      const s = dlg.querySelector("[data-sched]");
      if (BOOKING.SCHEDULER) { s.href = BOOKING.SCHEDULER; s.hidden = false; }
      stepForm.hidden = true; stepDone.hidden = false;
      form.reset();
    } catch (x) {
      err.textContent = `Something went wrong. Please try again, or email ${BOOKING.EMAIL}.`; err.hidden = false;
    } finally {
      btn.disabled = false; btn.firstChild.textContent = "Send request ";
    }
  });
})();
