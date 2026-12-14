(() => {
  // Products
  const products = window.PRODUCTS || [];

  // Format Currency
  const money = (n) =>
    "₱" +
    Number(n).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // Safely Read Local Storage
  const safeRead = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch {
      return fallback;
    }
  };

  // Retry failed catalog photos with known-good camera images.
  function loadCatalogImage(image, frame) {
    const fallbacks = window.CAMERA_IMAGE_FALLBACKS || [];
    const tried = new Set([image.src]);
    const markLoaded = () => {
      frame.classList.remove("has-error");
      frame.classList.add("has-loaded");
    };
    const tryFallback = () => {
      const next = fallbacks.find((src) => !tried.has(src));
      if (!next) {
        frame.classList.add("has-error");
        return;
      }
      tried.add(next);
      image.src = next;
    };

    image.addEventListener("load", markLoaded);
    image.addEventListener("error", tryFallback);
    if (image.complete) {
      if (image.naturalWidth > 0) markLoaded();
      else tryFallback();
    }
  }

  // Initial States
  let cart = safeRead("orangeMarketCart", []);
  let query = "";
  let sort = "featured";

  // DOM Elements
  const grid = document.getElementById("product-grid");
  const count = document.getElementById("cart-count");
  const drawerCount = document.getElementById("drawer-count");
  const cartItems = document.getElementById("cart-items");
  const empty = document.getElementById("cart-empty");
  const bottom = document.getElementById("drawer-bottom");
  const productDialog = document.getElementById("product-dialog");
  const productDetailContent = document.getElementById("product-detail-content");

  const toastEl = document.getElementById("toast");

  let toastTimer;

  // Toast Notification
  function toast(message) {
    if (!toastEl) return;

    toastEl.textContent = message;

    toastEl.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2300);
  }

  // Save Cart to Local Storage
  function persist() {
    localStorage.setItem("orangeMarketCart", JSON.stringify(cart));

    renderCart();
  }

  // Generate Product Card
  function productCard(p) {
    return `
            <article class="product-card">

                <a
                    class="product-image"
                    href="#products"
                    aria-label="${p.name}"
                >

                    <img
                        src="${p.image}"
                        alt="${p.name}"
                        loading="lazy"
                    >

                    <span class="product-badge">
                        ${p.badge}
                    </span>

                </a>


                <button
                    class="wish-button"
                    aria-label="Add ${p.name} to favorites"
                    data-wish="${p.id}"
                >
                    ♡
                </button>


                <div class="product-info">

                    <div class="product-category">
                        ${p.category}
                    </div>

                    <div class="product-name">
                        ${p.name}
                    </div>

                    <!-- Product Rating -->
                    <div class="product-meta">

                        <span class="stars">
                            ★★★★★
                        </span>

                        <span>${p.rating}</span>

                        <span class="dot">·</span>

                        <span>
                            ${p.sold.toLocaleString()} sold
                        </span>

                    </div>


                    <!-- Product Price -->
                    <div class="product-price-row">

                        <span class="product-price">
                            ${money(p.price)}
                        </span>

                        <span class="old-price">
                            ${money(p.oldPrice)}
                        </span>

                        <button
                            class="view-product"
                            type="button"
                            data-view="${p.id}"
                            aria-label="View product details for ${p.name}"
                        >
                            View <span>↗</span>
                        </button>

                        <!-- Add to Cart -->
                        <button
                            class="add-button"
                            data-add="${p.id}"
                            aria-label="Add ${p.name} to cart"
                        >
                            +
                        </button>

                    </div>

                </div>

            </article>
        `;
  }

  // Render Products
  function renderProducts() {
    if (!grid) return;

    // Search Products
    let list = products.filter(
      (p) =>
        (!query ||
          `${p.name} ${p.category} ${p.badge}`
            .toLowerCase()
            .includes(query.toLowerCase())),
    );

    // Sort Products
    if (sort === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }

    // Display Products
    grid.innerHTML = list.map(productCard).join("");

    // Fade product photos in as soon as each image is ready.
    grid.querySelectorAll(".product-image img").forEach((image) => {
      loadCatalogImage(image, image.closest(".product-image"));
    });

    // Handle No Results
    document.getElementById("no-results").hidden = list.length > 0;

    grid.hidden = !list.length;

    // Add to Cart Events
    grid.querySelectorAll("[data-add]").forEach((b) => {
      b.addEventListener("click", () => {
        add(Number(b.dataset.add));
      });
    });

    grid.querySelectorAll("[data-view]").forEach((button) => {
      button.addEventListener("click", () => {
        const product = products.find((item) => item.id === Number(button.dataset.view));
        if (product) showProduct(product);
      });
    });

    // Wishlist Events
    grid.querySelectorAll("[data-wish]").forEach((b) => {
      b.addEventListener("click", () => {
        b.classList.toggle("liked");

        b.textContent = b.classList.contains("liked") ? "♥" : "♡";

        toast(
          b.classList.contains("liked")
            ? "Saved to your little wishlist"
            : "Removed from wishlist",
        );
      });
    });
  }

  // Show Product Details
  function showProduct(product) {
    if (!productDialog || !productDetailContent) return;

    productDetailContent.innerHTML = `
      <div class="product-detail-layout">
        <div class="product-detail-image">
          <img src="${product.image}" alt="${product.name}" />
        </div>
        <div class="product-detail-copy">
          <div class="product-category">${product.category}</div>
          <span class="product-detail-badge">${product.badge}</span>
          <h2 id="product-dialog-title">${product.name}</h2>
          <div class="product-meta"><span class="stars">★★★★★</span><span>${product.rating}</span><span class="dot">·</span><span>${product.sold.toLocaleString()} sold</span></div>
          <p>${product.description || "Get a clearer picture for video calls, online classes, and live streams with this webcam and camera pick."}</p>
          <div class="product-detail-price"><strong>${money(product.price)}</strong><del>${money(product.oldPrice)}</del></div>
          <button class="button product-detail-add" type="button" data-modal-add="${product.id}">Add to cart <span>＋</span></button>
        </div>
      </div>`;

    const detailImage = productDetailContent.querySelector(".product-detail-image img");
    const imageFrame = detailImage.parentElement;
    loadCatalogImage(detailImage, imageFrame);

    productDetailContent.querySelector("[data-modal-add]").addEventListener("click", () => {
      productDialog.close();
      add(product.id);
    });

    productDialog.showModal();
  }

  // Add Product to Cart
  function add(id) {
    const item = cart.find((x) => x.id === id);

    if (item) {
      item.qty++;
    } else {
      cart.push({
        id,
        qty: 1,
      });
    }

    persist();

    toast("A good find, added to your cart ✦");
  }

  // Change Product Quantity
  function change(id, delta) {
    const item = cart.find((x) => x.id === id);

    if (!item) return;

    item.qty += delta;

    if (item.qty < 1) {
      cart = cart.filter((x) => x.id !== id);
    }

    persist();
  }

  // Render Shopping Cart
  function renderCart() {
    if (!count) return;

    // Calculate Cart Units
    const units = cart.reduce((n, x) => n + x.qty, 0);

    // Calculate Subtotal
    const subtotal = cart.reduce((n, x) => {
      const p = products.find((y) => y.id === x.id);

      return n + (p ? p.price * x.qty : 0);
    }, 0);

    // Update Cart Information
    count.textContent = units;

    drawerCount.textContent = `(${units})`;

    document.getElementById("cart-subtotal").textContent = money(subtotal);

    // Toggle Empty Cart
    empty.hidden = units > 0;

    cartItems.hidden = units === 0;

    bottom.hidden = units === 0;

    // Generate Cart Items
    cartItems.innerHTML = cart
      .map((x) => {
        const p = products.find((y) => y.id === x.id);

        if (!p) return "";

        return `
                <div class="cart-line">

                    <img
                        src="${p.image}"
                        alt=""
                    >


                    <!-- Cart Product Details -->
                    <div>

                        <div class="cart-line-name">
                            ${p.name}
                        </div>

                        <div class="cart-line-price">
                            ${money(p.price)}
                        </div>


                        <!-- Quantity Controls -->
                        <div class="qty-control">

                            <button
                                data-qty="${p.id}"
                                data-delta="-1"
                                aria-label="Decrease quantity"
                            >
                                −
                            </button>

                            <span>${x.qty}</span>

                            <button
                                data-qty="${p.id}"
                                data-delta="1"
                                aria-label="Increase quantity"
                            >
                                +
                            </button>

                        </div>

                    </div>


                    <!-- Cart Item Total -->
                    <div class="cart-line-end">

                        <span class="cart-line-total">
                            ${money(p.price * x.qty)}
                        </span>

                        <button
                            class="remove-line"
                            data-remove="${p.id}"
                        >
                            Remove
                        </button>

                    </div>

                </div>
            `;
      })
      .join("");

    cartItems.querySelectorAll(".cart-line img").forEach((image) => {
      loadCatalogImage(image, image.parentElement);
    });

    // Quantity Button Events
    cartItems.querySelectorAll("[data-qty]").forEach((b) => {
      b.onclick = () => {
        change(Number(b.dataset.qty), Number(b.dataset.delta));
      };
    });

    // Remove Cart Item Events
    cartItems.querySelectorAll("[data-remove]").forEach((b) => {
      b.onclick = () => {
        cart = cart.filter((x) => x.id !== Number(b.dataset.remove));

        persist();
      };
    });

    // Update Free Shipping Message
    const shippingCopy = document.getElementById("shipping-copy");

    shippingCopy.textContent =
      subtotal >= 999
        ? "You’ve unlocked free shipping!"
        : `You’re ${money(999 - subtotal)} away from free shipping!`;
  }

  // Shopping Cart Drawer
  const drawer = document.getElementById("cart-drawer");

  const scrim = document.getElementById("drawer-scrim");
  const cartOpenButton = document.getElementById("cart-open");
  const cartCloseButton = document.getElementById("cart-close");

  // Open / Close Cart Drawer
  function setDrawer(open) {
    drawer.classList.toggle("open", open);

    scrim.classList.toggle("open", open);

    drawer.setAttribute("aria-hidden", String(!open));
    drawer.inert = !open;

    document.body.style.overflow = open ? "hidden" : "";
    if (open) cartCloseButton?.focus();
    else cartOpenButton?.focus();
  }

  // Cart Drawer Events
  cartOpenButton?.addEventListener("click", () => setDrawer(true));

  cartCloseButton?.addEventListener("click", () => setDrawer(false));

  scrim?.addEventListener("click", () => setDrawer(false));

  document
    .getElementById("continue-shopping")
    ?.addEventListener("click", () => setDrawer(false));

  document
    .getElementById("keep-shopping")
    ?.addEventListener("click", () => setDrawer(false));

  productDialog?.querySelector("[data-dialog-close]")?.addEventListener("click", () => productDialog.close());
  productDialog?.addEventListener("click", (event) => {
    if (event.target === productDialog) productDialog.close();
  });

  // Close Drawer with Escape Key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("open")) {
      setDrawer(false);
    }
  });

  // Search Form
  document.getElementById("search-form")?.addEventListener("submit", (e) => {
    e.preventDefault();

    query = document.getElementById("search-input").value.trim();

    renderProducts();

    document.getElementById("products").scrollIntoView({
      behavior: "smooth",
    });
  });

  // Sort Products
  document.getElementById("sort-select")?.addEventListener("change", (e) => {
    sort = e.target.value;

    renderProducts();
  });

  // Clear Search
  document.getElementById("clear-search")?.addEventListener("click", () => {
    query = "";

    document.getElementById("search-input").value = "";

    renderProducts();
  });

  // View All Products
  document.getElementById("view-all")?.addEventListener("click", (e) => {
    e.preventDefault();

    query = "";

    document.getElementById("search-input").value = "";

    renderProducts();
  });

  // Newsletter Subscription
  document
    .getElementById("newsletter-form")
    ?.addEventListener("submit", (e) => {
      e.preventDefault();

      document.getElementById("newsletter-message").textContent =
        "You’re on the list! Check your inbox for a little treat. ✦";

      e.target.reset();
    });

  // Initial Rendering
  renderProducts();

  renderCart();
})();
