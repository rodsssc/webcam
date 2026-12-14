(() => {
  const carousel = document.getElementById("hero-carousel");
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll(".hero-slide-image")];
  const count = document.getElementById("hero-slide-count");
  const caption = document.getElementById("hero-slide-caption");
  if (!slides.length) return;

  let activeIndex = 0;
  let timer;

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const active = i === activeIndex;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });

    if (count) {
      count.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    }
    if (caption) caption.textContent = slides[activeIndex].dataset.caption || "FEATURED WEBCAM";
    carousel.classList.toggle("has-active-image", slides[activeIndex].classList.contains("is-loaded"));
  }

  slides.forEach((slide) => {
    const markLoaded = () => {
      slide.classList.add("is-loaded");
      if (slide === slides[activeIndex]) carousel.classList.add("has-active-image");
    };
    slide.addEventListener("load", markLoaded, { once: true });
    slide.addEventListener("error", () => {
      slide.classList.add("has-error");
      if (slide === slides[activeIndex]) carousel.classList.add("has-active-image");
    }, { once: true });
    if (slide.complete) {
      if (slide.naturalWidth > 0) markLoaded();
      else {
        slide.classList.add("has-error");
        if (slide === slides[activeIndex]) carousel.classList.add("has-active-image");
      }
    }
  });

  function stopAutoplay() {
    window.clearInterval(timer);
  }

  function startAutoplay() {
    stopAutoplay();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer = window.setInterval(() => showSlide(activeIndex + 1), 5000);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
  });

  showSlide(0);
  startAutoplay();
})();
