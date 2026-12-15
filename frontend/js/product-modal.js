(() => {
  let products = window.PRODUCTS || [];
  const dialog = document.getElementById("product-dialog");
  const content = document.getElementById("product-detail-content");
  if (!dialog || !content) return;

  const money = (value) =>
    "₱" + Number(value).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);

  function loadImage(image, frame) {
    const fallbacks = window.CAMERA_IMAGE_FALLBACKS || [];
    const tried = new Set([image.src]);
    const nextFallback = () => {
      const next = fallbacks.find((source) => !tried.has(source));
      if (!next) {
        frame.classList.add("has-error");
        return;
      }
      tried.add(next);
      image.src = next;
    };

    image.addEventListener("load", () => {
      frame.classList.remove("has-error");
      frame.classList.add("has-loaded");
    });
    image.addEventListener("error", nextFallback);

    if (image.complete) {
      if (image.naturalWidth) frame.classList.add("has-loaded");
      else nextFallback();
    }
  }

  function openProduct(product) {
    content.innerHTML = `
      <div class="product-detail-layout">
        <div class="product-detail-image">
          <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" />
        </div>
        <div class="product-detail-copy">
          <div class="product-category">${escapeHTML(product.category)}</div>
          <span class="product-detail-badge">${escapeHTML(product.badge)}</span>
          <h2 id="product-dialog-title">${escapeHTML(product.name)}</h2>
          <div class="product-meta"><span class="stars">★★★★★</span><span>${product.rating}</span><span class="dot">·</span><span>${product.sold.toLocaleString()} sold</span></div>
          <p>${escapeHTML(product.description || "Get a clearer picture for video calls, online classes, and live streams with this webcam.")}</p>
          <div class="product-detail-price"><strong>${money(product.price)}</strong><del>${money(product.oldPrice)}</del></div>
          <button class="button product-detail-add" type="button" data-modal-add="${product.id}" ${product.stock === 0 ? "disabled" : ""}>${product.stock === 0 ? "Out of stock" : "Add to cart <span>＋</span>"}</button>
        </div>
      </div>`;

    const image = content.querySelector(".product-detail-image img");
    loadImage(image, image.parentElement);
    content.querySelector("[data-modal-add]").addEventListener("click", () => {
      window.dispatchEvent(
        new CustomEvent("webcam-store:add-to-cart", { detail: { id: product.id } }),
      );
      dialog.close();
    });
    dialog.showModal();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-view]");
    if (!button) return;
    const product = products.find((item) => item.id === Number(button.dataset.view));
    if (product) openProduct(product);
  });

  window.PRODUCTS_READY?.then((catalog) => {
    if (Array.isArray(catalog)) products = catalog;
  });

  dialog.querySelector("[data-dialog-close]")?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
