(() => {
  const body = document.body;
  if (!body) return;

  let leaving = false;
  const transitionTime = 360;
  const minimumLoaderTime = 520;
  const loaderStarted = performance.now();

  const loader = document.createElement("div");
  loader.className = "page-loader is-visible";
  loader.setAttribute("role", "status");
  loader.setAttribute("aria-live", "polite");
  loader.setAttribute("aria-label", "Loading Webcam Store");
  loader.innerHTML = `
    <div class="page-loader-mark" aria-hidden="true">
      <span class="page-loader-lens"></span>
      <span class="page-loader-monogram">W</span>
      <span class="page-loader-sweep"></span>
    </div>
    <span class="page-loader-name">webcam<span> store</span></span>
    <span class="page-loader-caption">Getting things ready</span>
  `;
  document.body.append(loader);

  function hideLoader() {
    const remaining = Math.max(0, minimumLoaderTime - (performance.now() - loaderStarted));
    window.setTimeout(() => {
      loader.classList.remove("is-visible");
      loader.classList.add("is-hidden");
    }, remaining);
  }

  if (document.readyState === "complete") hideLoader();
  else window.addEventListener("load", hideLoader, { once: true });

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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.location.href = destination.href;
      return;
    }

    event.preventDefault();
    if (leaving) return;
    leaving = true;
    loader.classList.remove("is-hidden");
    loader.classList.add("is-visible");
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
