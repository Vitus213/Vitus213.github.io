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
    if (root.dataset.align === "left") {
      const moz = "mozInnerScreenX" in window && typeof window.mozInnerScreenX === "number"
        ? window.mozInnerScreenX - window.screenX - gap / 2
        : 0;
      offset = Math.max(0, moz || gap / 2);
    } else if (maximized && "mozInnerScreenX" in window && typeof window.mozInnerScreenX === "number") {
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
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-anchor]")]
    .filter(link => document.getElementById(link.dataset.anchor!));
  const headings = links.map(link => document.getElementById(link.dataset.anchor!)!);
  const progress = document.getElementById("progress");
  const header = document.querySelector("header");
  const backToTop = document.getElementById("back-to-top");
  const pill = document.getElementById("resume-pill");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const key = "position:" + location.pathname.replace(/\/$/, "");
  const saved = Number(localStorage.getItem(key));
  let pillTimer = 0;
  if (saved && !location.hash && !scrollY) {
    scrollTo({ top: saved, behavior: "instant" });
    if (saved > 200 && pill) {
      pill.hidden = false;
      pillTimer = window.setTimeout(() => { pill.hidden = true; }, 8000);
    }
  }
  backToTop?.addEventListener("click", () => {
    scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
  }, { signal });
  pill?.querySelector("[data-resume-dismiss]")?.addEventListener("click", () => { pill.hidden = true; }, { signal });
  pill?.querySelector("[data-resume-top]")?.addEventListener("click", () => {
    scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
    localStorage.removeItem(key);
    pill.hidden = true;
  }, { signal });

  // Several near-end headings can share a single, clamped scroll position.
  let requested = -1;
  let wasAtEnd = false;
  function followHash() {
    requested = headings.findIndex(heading => heading.matches(":target"));
    update();
  }
  window.addEventListener("hashchange", followHash, { signal });
  document.querySelector<HTMLElement>(".outline-nav")?.addEventListener("click", event => {
    const link = (event.target as Element).closest("a");
    // ClientRouter can update the fragment without dispatching hashchange.
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      requested = links.indexOf(link);
      update();
    }
  }, { signal });
  let active = -1;
  let anchorTop = 0;
  let headerHeight = 0;
  function resize() {
    anchorTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    headerHeight = header?.getBoundingClientRect().height ?? 0;
    update();
  }
  function update() {
    const rect = article!.getBoundingClientRect();
    const pageHeight = document.documentElement.scrollHeight;
    let fraction: number;
    if (scrollY <= 0) fraction = 0;
    else if (scrollY + innerHeight >= pageHeight - 4) fraction = 1;
    else {
      const total = rect.height - innerHeight + headerHeight;
      fraction = total > 0 ? Math.max(0, Math.min(1, (-rect.top + headerHeight) / total)) : Math.max(0, Math.min(1, scrollY / Math.max(1, pageHeight - innerHeight)));
    }
    if (progress) progress.style.transform = "scaleX(" + fraction + ")";
    if (backToTop) backToTop.hidden = scrollY <= 600;
    // Headings follow document order. Find the first one below the sticky controls.
    let lo = 0, hi = headings.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (headings[mid].getBoundingClientRect().top <= anchorTop + 6) lo = mid + 1;
      else hi = mid;
    }
    // Short final sections may never reach the sticky header.
    const atEnd = scrollY > 0 && scrollY + innerHeight >= pageHeight - 1;
    if (wasAtEnd && !atEnd) requested = -1;
    wasAtEnd = atEnd;
    let next = lo - 1;
    if (atEnd) {
      const target = headings[requested];
      next = target && target.getBoundingClientRect().top >= anchorTop - 1 ? requested : headings.length - 1;
    }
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
  if (location.hash) followHash();
  resize();
  let frame = 0;
  function onScroll() {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); });
  }
  window.addEventListener("scroll", onScroll, { passive: true, signal });
  const observer = new ResizeObserver(resize);
  observer.observe(article);
  observer.observe(document.querySelector("header")!);
  window.addEventListener("pagehide", save, { signal });
  document.addEventListener("astro:before-swap", () => {
    save();
    cancelAnimationFrame(frame);
    clearTimeout(pillTimer);
    observer.disconnect();
    controller.abort();
  }, { once: true });
});
