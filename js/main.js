/* =========================================================
   VENXIA — interações e animações
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  document.body.classList.add("is-loading");
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Contadores ---------- */
  function countUp(el, duration = 1800) {
    const target = parseFloat(el.dataset.count);
    if (reduceMotion) { el.textContent = target; return; }
    const start = performance.now();
    const tick = (now) => {
      const p = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Preloader ---------- */
  const preloader = $("#preloader");
  const t0 = performance.now();
  let started = false;
  function startPage() {
    if (started) return;
    started = true;
    const wait = reduceMotion ? 0 : Math.max(0, 1600 - (performance.now() - t0));
    setTimeout(() => {
      preloader.classList.add("done");
      document.body.classList.remove("is-loading");
      document.body.classList.add("loaded");
      setTimeout(() => $$(".hero [data-count]").forEach((el) => countUp(el)), 900);
    }, wait);
  }
  window.addEventListener("load", startPage);
  setTimeout(startPage, 3500); // segurança caso alguma fonte demore

  /* ---------- Navegação ---------- */
  const nav = $("#nav");
  const toggle = $("#navToggle");
  const navLinks = $("#navLinks");
  let menuScrollY = 0;

  function openMenu() {
    menuScrollY = window.scrollY;
    nav.classList.add("open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Fechar menu");
    document.body.classList.add("menu-open");
    document.documentElement.classList.add("menu-open");
    document.body.style.top = `-${menuScrollY}px`;
    navLinks.querySelector("a")?.focus({ preventScroll: true });
  }

  function closeMenu({ restoreFocus = false, restoreScroll = true } = {}) {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
    document.body.classList.remove("menu-open");
    document.documentElement.classList.remove("menu-open");
    document.body.style.top = "";
    if (restoreScroll) window.scrollTo(0, menuScrollY);
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }

  toggle.addEventListener("click", () => {
    if (nav.classList.contains("open")) closeMenu({ restoreFocus: true });
    else openMenu();
  });

  $$("#navLinks a").forEach((a) =>
    a.addEventListener("click", () => closeMenu({ restoreScroll: false }))
  );
  $(".nav__logo")?.addEventListener("click", () => {
    if (nav.classList.contains("open")) closeMenu({ restoreScroll: false });
  });
  // clique no fundo do menu (fora dos links) fecha
  navLinks?.addEventListener("click", (e) => {
    if (e.target === navLinks && nav.classList.contains("open")) closeMenu();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      closeMenu({ restoreFocus: true });
    }
  });

  // fecha o menu ao voltar para desktop
  const desktopMq = window.matchMedia("(min-width: 901px)");
  const onDesktop = (e) => { if (e.matches && nav.classList.contains("open")) closeMenu(); };
  desktopMq.addEventListener?.("change", onDesktop);
  window.addEventListener("resize", () => {
    if (desktopMq.matches && nav.classList.contains("open")) closeMenu();
  });

  // link ativo conforme a seção visível
  const navMap = new Map($$("#navLinks a[href^='#']").map((a) => [a.getAttribute("href").slice(1), a]));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navMap.forEach((a) => a.classList.remove("active"));
        navMap.get(e.target.id)?.classList.add("active");
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  navMap.forEach((_, id) => { const s = document.getElementById(id); if (s) sectionObserver.observe(s); });

  /* ---------- Reveal ao rolar ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add("in");
        revealObserver.unobserve(el);
        if (el.classList.contains("card")) setTimeout(() => el.classList.add("ready"), 1300);
        if (el.id === "tracker") $$("[data-count]", el).forEach((c) => countUp(c, 2200));
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- Manifesto: palavras acendem com a rolagem ---------- */
  const manifesto = $("#manifesto");
  const highlight = ["resolver", "trava", "visível", "simplesmente", "funciona."];
  manifesto.innerHTML = manifesto.textContent
    .trim()
    .split(/\s+/)
    .map((w) => `<span class="w${highlight.includes(w.toLowerCase()) ? " hl" : ""}">${w}</span>`)
    .join(" ");
  const words = $$(".w", manifesto);

  /* ---------- Loop de rolagem ---------- */
  const progressBar = $("#scrollProgress");
  const timeline = $("#timeline");
  const timelineFill = $("#timelineFill");
  const steps = $$(".step", timeline);
  const brandFrame = $("#brandFrame");

  function onScroll() {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;

    nav.classList.toggle("scrolled", y > 30);
    progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    // manifesto
    const mr = manifesto.getBoundingClientRect();
    const mp = clamp((vh * 0.85 - mr.top) / (mr.height + vh * 0.35), 0, 1);
    const lit = Math.floor(mp * words.length * 1.05);
    words.forEach((w, i) => w.classList.toggle("on", i < lit));

    // timeline
    const tr = timeline.getBoundingClientRect();
    const tp = clamp((vh * 0.6 - tr.top) / tr.height, 0, 1);
    timelineFill.style.transform = `scaleY(${tp})`;
    steps.forEach((s) => {
      const dot = s.querySelector(".step__dot").getBoundingClientRect();
      s.classList.toggle("lit", dot.top + dot.height / 2 < vh * 0.6);
    });

    // banner da marca
    if (!reduceMotion) {
      const br = brandFrame.getBoundingClientRect();
      const bp = clamp(1 - (br.top + br.height / 2) / vh, 0, 1); // 0 embaixo → 1 em cima
      brandFrame.style.setProperty("--rx", `${lerp(18, -6, bp).toFixed(2)}deg`);
      brandFrame.style.setProperty("--s", lerp(0.9, 1, clamp(bp * 1.6, 0, 1)).toFixed(3));
    }
  }
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Brilho que segue o cursor ---------- */
  const glow = $("#cursorGlow");
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const glowPos = { x: mouse.x, y: mouse.y };
  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  if (finePointer && !reduceMotion) {
    (function glowLoop() {
      glowPos.x = lerp(glowPos.x, mouse.x, 0.12);
      glowPos.y = lerp(glowPos.y, mouse.y, 0.12);
      glow.style.transform = `translate3d(${glowPos.x}px, ${glowPos.y}px, 0)`;
      requestAnimationFrame(glowLoop);
    })();
  }

  /* ---------- Parallax do mockup no hero ---------- */
  const heroVisual = $("#heroVisual");
  if (finePointer && !reduceMotion && heroVisual) {
    const layers = $$("[data-depth]", heroVisual);
    const cur = { x: 0, y: 0 };
    const tgt = { x: 0, y: 0 };
    $(".hero").addEventListener("pointermove", (e) => {
      tgt.x = (e.clientX / innerWidth - 0.5) * 2;
      tgt.y = (e.clientY / innerHeight - 0.5) * 2;
    });
    $(".hero").addEventListener("pointerleave", () => { tgt.x = 0; tgt.y = 0; });
    (function parallaxLoop() {
      cur.x = lerp(cur.x, tgt.x, 0.07);
      cur.y = lerp(cur.y, tgt.y, 0.07);
      layers.forEach((l) => {
        const d = parseFloat(l.dataset.depth);
        if (l.classList.contains("mock")) {
          l.style.transform = `rotateY(${-12 + cur.x * 8}deg) rotateX(${6 - cur.y * 6}deg) translate3d(${cur.x * -8}px, ${cur.y * -8}px, 0)`;
        } else {
          l.style.transform = `translate3d(${cur.x * d * -12}px, ${cur.y * d * -10}px, 0)`;
        }
      });
      requestAnimationFrame(parallaxLoop);
    })();
  }

  /* ---------- Cards: spotlight + tilt 3D ---------- */
  $$(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
      if (finePointer && !reduceMotion && card.classList.contains("ready")) {
        const rx = ((y / r.height) - 0.5) * -8;
        const ry = ((x / r.width) - 0.5) * 8;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      }
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });

  /* ---------- Botões magnéticos ---------- */
  if (finePointer && !reduceMotion) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  /* ---------- Canvas: rede de partículas no hero ---------- */
  const canvas = $("#heroCanvas");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    const hero = $(".hero");
    let w, h, dpr, particles = [], running = true, rafId;
    const pointer = { x: -9999, y: -9999 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const isSmall = w < 640;
      const count = Math.round(clamp((w * h) / (isSmall ? 28000 : 16000), isSmall ? 16 : 30, isSmall ? 40 : 90));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.4,
        hue: Math.random() < 0.35 ? 255 : 222,
      }));
    }

    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    });
    hero.addEventListener("pointerleave", () => { pointer.x = pointer.y = -9999; });

    const LINK = 130;
    const linkDist = () => (w < 640 ? 90 : LINK);
    function draw() {
      ctx.clearRect(0, 0, w, h);
      const LD = linkDist();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // repulsão suave do cursor
        const dxm = p.x - pointer.x, dym = p.y - pointer.y;
        const dm = Math.hypot(dxm, dym);
        if (dm < 150 && dm > 0) {
          const f = (150 - dm) / 150 * 0.6;
          p.x += (dxm / dm) * f;
          p.y += (dym / dm) * f;
        }
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LD * LD) {
            const a = (1 - Math.sqrt(d2) / LD) * 0.22;
            ctx.strokeStyle = `rgba(110, 140, 255, ${a})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        // linhas até o cursor (só em ponteiro fino)
        if (finePointer && dm < 190) {
          ctx.strokeStyle = `rgba(140, 110, 255, ${(1 - dm / 190) * 0.45})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
        }
        ctx.fillStyle = `hsla(${p.hue}, 100%, 75%, .85)`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running) rafId = requestAnimationFrame(draw);
    }

    // pausa quando o hero sai da tela
    new IntersectionObserver(([e]) => {
      const vis = e.isIntersecting;
      if (vis && !running) { running = true; draw(); }
      else if (!vis) { running = false; cancelAnimationFrame(rafId); }
    }).observe(hero);

    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    resize();
    draw();
  }
})();
