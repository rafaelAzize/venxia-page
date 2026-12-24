(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  $("#year").textContent = new Date().getFullYear();

  /* Menu */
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

  function closeMenu({ restoreFocus = false } = {}) {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
    document.body.classList.remove("menu-open");
    document.documentElement.classList.remove("menu-open");
    document.body.style.top = "";
    window.scrollTo({ top: menuScrollY, behavior: "instant" });
    scheduleScrollUpdate();
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }

  toggle.addEventListener("click", () => {
    if (nav.classList.contains("open")) closeMenu({ restoreFocus: true });
    else openMenu();
  });

  $$("#navLinks a").forEach((a) =>
    a.addEventListener("click", () => {
      if (nav.classList.contains("open")) closeMenu();
    })
  );
  $(".nav__logo")?.addEventListener("click", () => {
    if (nav.classList.contains("open")) closeMenu();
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

  /* Links ativos e efeitos */
  if ("IntersectionObserver" in window) {
    const links = [...$$('#navLinks a[href^="#"]')];
    const navMap = new Map(links.map((link) => [link.hash.slice(1), link]));
    let activeLink;
    const sectionObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        activeLink?.classList.remove("active");
        activeLink = navMap.get(entry.target.id);
        activeLink.classList.add("active");
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    navMap.forEach((_, id) => sectionObserver.observe(document.getElementById(id)));

    const marquee = $("#marquee");
    const effectsObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === marquee) {
          marquee.classList.toggle("is-visible", entry.isIntersecting);
        } else if (entry.isIntersecting) {
          entry.target.classList.add("in");
          effectsObserver.unobserve(entry.target);
        }
      }
    });
    effectsObserver.observe(marquee);
    $$(".reveal").forEach((element) => effectsObserver.observe(element));
  }

  /* ---------- Progresso de leitura ---------- */
  const progressBar = $("#scrollProgress");
  const timeline = $("#timeline");
  const timelineFill = $("#timelineFill");
  const stepDots = [...timeline.querySelectorAll(".step__dot")];
  let frame = 0;
  let lastProgress;
  let lastTimelineProgress;
  let lastLitSteps;

  function updateScroll() {
    frame = 0;
    if (nav.classList.contains("open")) return;
    const y = window.scrollY;
    const height = window.innerHeight;
    const max = document.documentElement.scrollHeight - height;
    const progress = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
    let timelineProgress;
    let litSteps;

    if (!reduceMotion.matches) {
      const bounds = timeline.getBoundingClientRect();
      const marker = height * 0.6;
      timelineProgress = Math.min(Math.max((marker - bounds.top) / bounds.height, 0), 1);
      if (timelineProgress === 0) {
        litSteps = 0;
      } else if (timelineProgress === 1) {
        litSteps = stepDots.length;
      } else {
        litSteps = stepDots.filter((dot) => {
          const { top, height } = dot.getBoundingClientRect();
          return top + height / 2 < marker;
        }).length;
      }
    }

    nav.classList.toggle("scrolled", y > 30);
    if (progress !== lastProgress) {
      progressBar.style.transform = `scaleX(${progress})`;
      lastProgress = progress;
    }
    if (timelineProgress !== undefined && timelineProgress !== lastTimelineProgress) {
      timelineFill.style.transform = `scaleY(${timelineProgress})`;
      lastTimelineProgress = timelineProgress;
    }
    if (litSteps !== undefined && litSteps !== lastLitSteps) {
      stepDots.forEach((dot, index) => dot.classList.toggle("lit", index < litSteps));
      lastLitSteps = litSteps;
    }
  }

  function scheduleScrollUpdate() {
    if (!frame) frame = requestAnimationFrame(updateScroll);
  }

  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  window.addEventListener("resize", scheduleScrollUpdate);
  reduceMotion.addEventListener?.("change", scheduleScrollUpdate);
  document.fonts?.ready.then(scheduleScrollUpdate);
  scheduleScrollUpdate();
})();
