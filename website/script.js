/* Quavium AI — interactions. No dependencies. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- nav: background once scrolled, mobile menu, active link ---------- */
  const nav = $(".nav");
  const onScroll = () => nav && nav.classList.toggle("is-scrolled", scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = $(".nav__burger"), mob = $(".nav__mobile");
  if (burger && mob) {
    burger.addEventListener("click", () => {
      const open = burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", open);
      mob.hidden = !open;
    });
    $$("a", mob).forEach((a) => a.addEventListener("click", () => { mob.hidden = true; burger.setAttribute("aria-expanded", "false"); }));
  }

  const navLinks = $$(".nav__links a");
  if (navLinks.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); s && obs.observe(s); });
  }

  /* ---------- one subtle fade-in per element ---------- */
  if (reduce) {
    $$(".reveal").forEach((el) => el.classList.add("in"));
  } else {
    const revObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); } });
    }, { threshold: 0.15 });
    $$(".reveal").forEach((el) => revObs.observe(el));
  }

  /* ---------- hero: a field of drifting marks (model outputs); every few seconds
     one is "reviewed" by a thin green ring with a short verdict ---------- */
  const cv = $(".hero__field");
  if (cv) {
    const ctx = cv.getContext("2d");
    const VERDICTS = ["✓ pass", "✗ fails step 3", "preferred: B", "rubric 4 / 5", "needs revision", "✓ verified"];
    let w = 0, h = 0, marks = [], reviews = [], frame = 0, visible = true, vi = 0;

    const build = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 5200);
      marks = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        len: 6 + Math.random() * 22, v: 0.08 + Math.random() * 0.18, lit: 0,
      }));
      reviews = [];
    };

    // marks are dim on the left (behind the headline) and clearer on the right
    const sideAlpha = (x) => { const t = Math.min(1, Math.max(0, (x / w - 0.3) / 0.35)); return 0.05 + t * 0.17; };

    const startReview = () => {
      const pool = marks.filter((m) => m.x > w * 0.55 && m.x < w * 0.88 && m.y > h * 0.15 && m.y < h * 0.85 && !m.lit);
      if (!pool.length) return;
      const m = pool[Math.floor(Math.random() * pool.length)];
      m.lit = 1;
      reviews.push({ m, t: 0, label: VERDICTS[vi++ % VERDICTS.length], fail: false });
      reviews[reviews.length - 1].fail = /✗|revision/.test(reviews[reviews.length - 1].label);
    };

    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const RING = 36, HOLD = 110, OUT = 36, LIFE = RING + HOLD + OUT;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      for (const m of marks) {
        ctx.strokeStyle = m.lit ? "rgba(139,227,107,.85)" : `rgba(237,239,236,${sideAlpha(m.x)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + m.len, m.y); ctx.stroke();
      }
      for (const r of reviews) {
        const cx = r.m.x + r.m.len / 2, cy = r.m.y;
        const draw01 = ease(Math.min(1, r.t / RING));
        const alpha = r.t > RING + HOLD ? 1 - (r.t - RING - HOLD) / OUT : 1;
        const rad = 14 + r.m.len / 2;
        ctx.strokeStyle = `rgba(139,227,107,${0.9 * alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + draw01 * Math.PI * 2); ctx.stroke();
        if (r.t > RING * 0.7) {
          const la = Math.min(1, (r.t - RING * 0.7) / 14) * alpha;
          ctx.strokeStyle = `rgba(139,227,107,${0.5 * la})`;
          ctx.font = "500 12px 'Geist Mono', ui-monospace, monospace";
          const tw = ctx.measureText(r.label).width, dir = cx + rad + 22 + tw > w - 16 ? -1 : 1; // flip left near the edge
          ctx.beginPath(); ctx.moveTo(cx + dir * rad * 0.72, cy - rad * 0.72); ctx.lineTo(cx + dir * (rad + 14), cy - rad - 10); ctx.stroke();
          ctx.fillStyle = r.fail ? `rgba(255,150,130,${la})` : `rgba(139,227,107,${la})`;
          ctx.textAlign = dir > 0 ? "left" : "right";
          ctx.fillText(r.label, cx + dir * (rad + 18), cy - rad - 7);
        }
      }
    };

    const tick = () => {
      requestAnimationFrame(tick);
      if (!visible) return;
      frame++;
      for (const m of marks) { m.x -= m.v; if (m.x + m.len < 0) { m.x = w + Math.random() * 40; m.y = Math.random() * h; m.lit = 0; } }
      if (frame % 140 === 20 && reviews.length < 2) startReview();
      reviews.forEach((r) => { r.t++; if (r.t >= LIFE) r.m.lit = 0; });
      reviews = reviews.filter((r) => r.t < LIFE);
      draw();
    };

    build();
    addEventListener("resize", () => { build(); if (reduce) { startReview(); reviews.forEach((r) => (r.t = RING + 20)); draw(); } });
    if (reduce) {
      startReview(); reviews.forEach((r) => (r.t = RING + 20)); draw();
    } else {
      new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(cv);
      tick();
    }
  }
})();
