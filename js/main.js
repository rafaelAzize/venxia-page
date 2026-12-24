(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  $("#year").textContent = new Date().getFullYear();

  /* Menu */
  const nav = $("#nav");
  const toggle = $("#navToggle");
  const navLinks = $("#navLinks");
  const navLogo = $(".nav__logo");
  const menuBackground = [$("#topo"), $(".footer")];
  const desktopMq = window.matchMedia("(min-width: 901px)");
  let menuScrollY = 0;

  function openMenu() {
    menuScrollY = window.scrollY;
    nav.classList.add("open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Fechar menu");
    document.body.classList.add("menu-open");
    document.documentElement.classList.add("menu-open");
    document.body.style.top = `-${menuScrollY}px`;
    menuBackground.forEach((element) => { element.inert = true; });
    navLinks.inert = false;
    navLinks.querySelector("a")?.focus({ preventScroll: true });
  }

  function closeMenu(focusTarget) {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
    document.body.classList.remove("menu-open");
    document.documentElement.classList.remove("menu-open");
    document.body.style.top = "";
    menuBackground.forEach((element) => { element.inert = false; });
    navLinks.inert = !desktopMq.matches;
    window.scrollTo({ top: menuScrollY, behavior: "instant" });
    scheduleScrollUpdate();
    focusTarget?.focus({ preventScroll: true });
  }

  toggle.addEventListener("click", () => {
    if (nav.classList.contains("open")) closeMenu(toggle);
    else openMenu();
  });

  $$("#navLinks a").forEach((link) =>
    link.addEventListener("click", () => {
      if (nav.classList.contains("open")) closeMenu(document.getElementById(link.hash.slice(1)));
    })
  );
  navLogo.addEventListener("click", () => {
    if (nav.classList.contains("open")) closeMenu($("#topo"));
  });
  navLinks.addEventListener("click", (e) => {
    if (e.target === navLinks && nav.classList.contains("open")) closeMenu(toggle);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      closeMenu(toggle);
    }
  });

  function syncMenuLayout() {
    if (desktopMq.matches && nav.classList.contains("open")) closeMenu();
    navLinks.inert = !desktopMq.matches && !nav.classList.contains("open");
  }
  desktopMq.addEventListener?.("change", syncMenuLayout);
  window.addEventListener("resize", syncMenuLayout);
  syncMenuLayout();
  nav.classList.add("nav--interactive");

  /* Links ativos e efeitos */
  if ("IntersectionObserver" in window) {
    const links = [...$$('#navLinks a[href^="#"]')];
    const navMap = new Map(links.map((link) => [link.hash.slice(1), link]));
    let activeLink;
    let sectionObserver;
    let observedHeight;

    function observeSections() {
      const height = window.innerHeight;
      if (height === observedHeight) return;
      observedHeight = height;
      sectionObserver?.disconnect();
      const marker = Math.floor(height * 0.4);
      sectionObserver = new IntersectionObserver((entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        const previous = entries.find((entry) => navMap.get(entry.target.id) === activeLink);
        if (!visible && !previous) return;
        activeLink?.removeAttribute("aria-current");
        activeLink = visible ? navMap.get(visible.target.id) : undefined;
        activeLink?.setAttribute("aria-current", "location");
      }, { rootMargin: `-${marker}px 0px -${Math.max(height - marker - 1, 0)}px 0px` });
      navMap.forEach((_, id) => sectionObserver.observe(document.getElementById(id)));
    }

    observeSections();
    window.addEventListener("resize", observeSections);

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
