// ClientRouter keeps the document alive. Each visit owns its listeners and saved position.
document.addEventListener("astro:page-load", () => {
  const article = document.querySelector<HTMLElement>("article[data-post]");
  if (!article) return;
  const controller = new AbortController();
  const { signal } = controller;
  const desktop = matchMedia("(min-width: 1200px)");
  // Firefox exposes the viewport origin. Width alone cannot distinguish a right sidebar from a left one.
  function align() {
    const root = document.documentElement;
    const maximized = Math.abs(window.outerWidth - screen.availWidth) < 48;
    const gap = window.outerWidth - window.innerWidth;
    let offset = 0;
    if (maximized && root.dataset.align === "left") offset = Math.max(0, gap / 2);
    else if (maximized && "mozInnerScreenX" in window && typeof window.mozInnerScreenX === "number") {
      offset = window.mozInnerScreenX - window.screenX - gap / 2;
    }
    root.style.setProperty("--sidebar-offset", `${offset}px`);
  }
  align();
  document.addEventListener("reader:align", align, { signal });
  window.addEventListener("resize", align, { signal });
  for (const rail of document.querySelectorAll<HTMLDetailsElement>(".rail")) {
    const adapt = () => { rail.open = desktop.matches; };
    adapt();
    desktop.addEventListener("change", adapt, { signal });
    rail.addEventListener("click", event => {
      if (!desktop.matches && (event.target as Element).closest("a")) rail.open = false;
    }, { signal });
  }
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-anchor]")];
  const headings = links.map(link => document.getElementById(link.dataset.anchor!)!);
  const progress = document.getElementById("progress");
  const key = "position:" + location.pathname.replace(/\/$/, "");
  const saved = Number(localStorage.getItem(key));
  if (saved && !location.hash && !scrollY) scrollTo({ top: saved, behavior: "instant" });

  let active = -1;
  let anchorTop = 0;
  function resize() {
    anchorTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 6;
    update();
  }
  function update() {
    const rect = article!.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (innerHeight - rect.top) / rect.height));
    if (progress) progress.style.transform = "scaleX(" + fraction + ")";
    // Headings follow document order. Find the first one below the sticky controls.
    let lo = 0, hi = headings.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (headings[mid].getBoundingClientRect().top <= anchorTop) lo = mid + 1;
      else hi = mid;
    }
    const next = lo - 1;
    if (active === next) return;
    links[active]?.removeAttribute("aria-current");
    active = next;
    const link = links[active];
    if (!link) return;
    link.setAttribute("aria-current", "location");
    const nav = link.parentElement!;
    const { top, bottom } = link.getBoundingClientRect();
    const box = nav.getBoundingClientRect();
    if (top < box.top || bottom > box.bottom) nav.scrollTop += top - box.top - nav.clientHeight / 2;
  }
  function save() {
    if (scrollY > 100 && article!.getBoundingClientRect().bottom > innerHeight) localStorage.setItem(key, String(scrollY));
    else localStorage.removeItem(key);
  }
  resize();
  window.addEventListener("scroll", update, { passive: true, signal });
  const observer = new ResizeObserver(resize);
  observer.observe(article);
  observer.observe(document.querySelector("header")!);
  window.addEventListener("pagehide", save, { signal });
  document.addEventListener("astro:before-swap", () => {
    save();
    observer.disconnect();
    controller.abort();
  }, { once: true });
});
