(() => {
  const body = document.body;
  if (!body) return;

  let leaving = false;
  const transitionTime = 180;

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target && link.target !== "_self") return;
    if (link.hasAttribute("download")) return;

    const destination = new URL(link.href, window.location.href);
    if (!["http:", "https:", "file:"].includes(destination.protocol)) return;
    if (destination.origin !== window.location.origin) return;
    if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    event.preventDefault();
    if (leaving) return;
    leaving = true;
    body.classList.add("page-leaving");
    window.setTimeout(() => {
      window.location.href = destination.href;
    }, transitionTime);
  });

  window.addEventListener("pageshow", () => {
    leaving = false;
    body.classList.remove("page-leaving");
  });
})();
