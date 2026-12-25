(() => {
  const header = document.querySelector(".header");
  const burger = document.querySelector(".burger");
  const drops = [...document.querySelectorAll(".drop")];
  const setMenu = (open) => {
    header.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  };
  const closeDrops = (except) => drops.forEach((d) => { if (d !== except) d.open = false; });

  burger.addEventListener("click", () => setMenu(!header.classList.contains("open")));
  drops.forEach((d) => d.addEventListener("toggle", () => { if (d.open) closeDrops(d); }));
  document.addEventListener("click", (e) => {
    if (e.target.closest(".menu a")) { closeDrops(); setMenu(false); }
    else if (!e.target.closest(".drop")) closeDrops();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = drops.find((d) => d.open);
    if (open) { open.open = false; open.querySelector("summary").focus(); }
    else if (header.classList.contains("open")) { setMenu(false); burger.focus(); }
  });
})();
