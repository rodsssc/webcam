(() => {
  const products = window.PRODUCTS || [];

  const money = (n) =>
    "₱" +
    Number(n).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const read = (k, f) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || f;
    } catch {
      return f;
    }
  };

  let cart = read("orangeMarketCart", []);

  const layout = document.getElementById("checkout-layout");
  const orderItems = document.getElementById("order-items");
  const cardDetails = document.getElementById("card-details");
  const cardNumber = document.getElementById("card-number");
  const cardExpiry = document.getElementById("card-expiry");
  const cardCvc = document.getElementById("card-cvc");

  function render() {
    const valid = cart.filter((x) => products.some((p) => p.id === x.id));

    cart = valid;

    const subtotal = cart.reduce(
      (n, x) => n + products.find((p) => p.id === x.id).price * x.qty,
      0,
    );

    const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 79;

    orderItems.innerHTML = cart
      .map((x) => {
        const p = products.find((y) => y.id === x.id);

        return `
          <div class="order-item">
            <img src="${p.image}" alt="">

            <span>
              <b>${p.name}</b>
              <small>Qty: ${x.qty}</small>
            </span>

            <strong>${money(p.price * x.qty)}</strong>
          </div>
        `;
      })
      .join("");

    document.getElementById("order-subtotal").textContent = money(subtotal);

    document.getElementById("order-shipping").textContent =
      shipping === 0 ? "FREE" : money(shipping);

    document.getElementById("order-total").textContent = money(
      subtotal + shipping,
    );

    document.getElementById("free-note").textContent =
      subtotal >= 999
        ? "✦ You’ve got free shipping!"
        : "✦ Free shipping on orders over ₱999";

    if (!cart.length) {
      orderItems.innerHTML = `
        <div style="padding:20px 0;font-size:11px;color:#888">
          Your cart is empty.
          <a
            href="../index.html"
            style="color:#171717;text-decoration:underline"
          >
            Find something good
          </a>
        </div>
      `;

      document.querySelector(".place-order").disabled = true;
      document.querySelector(".place-order").style.opacity = ".5";
    }

    return { subtotal, shipping };
  }

  document.querySelectorAll('input[name="payment"]').forEach((r) =>
    r.addEventListener("change", () => {
      const needsCard =
        document.querySelector('input[name="payment"]:checked').value ===
        "card";

      cardDetails.classList.toggle("visible", needsCard);

      [cardNumber, cardExpiry, cardCvc].forEach(
        (i) => (i.required = needsCard),
      );

      document.getElementById("form-error").classList.remove("visible");
    }),
  );

  document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();

    const error = document.getElementById("form-error");

    if (!cart.length) {
      error.textContent = "Your cart is empty. Add a find before checking out.";

      error.classList.add("visible");
      return;
    }

    const payment = document.querySelector(
      'input[name="payment"]:checked',
    ).value;

    if (payment === "card" && !e.target.reportValidity()) {
      error.textContent = "Please check your card details.";

      error.classList.add("visible");
      return;
    }

    error.classList.remove("visible");

    const { subtotal, shipping } = render();
    const form = new FormData(e.target);

    const orderId =
      "OM-" + Math.random().toString(36).slice(2, 8).toUpperCase();

    const name = `${form.get("firstName")} ${form.get("lastName")}`;

    const order = {
      id: orderId,
      name,
      email: form.get("email"),
      address: `${form.get("address")}, ${form.get("city")}, ${form.get("region")} ${form.get("postal")}`,
      payment:
        payment === "cod"
          ? "Cash on delivery"
          : payment === "card"
            ? "Credit or debit card"
            : payment === "wallet"
              ? "E-wallet"
              : "Online banking",
      subtotal,
      shipping,
      total: subtotal + shipping,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem("orangeMarketLastOrder", JSON.stringify(order));

    localStorage.removeItem("orangeMarketCart");

    layout.hidden = true;

    const success = document.getElementById("success-screen");

    success.hidden = false;

    success.innerHTML = `
        <div class="success-icon">✓</div>

        <div
          class="eyebrow"
          style="justify-content:center"
        >
          A LITTLE JOY IS ON ITS WAY
        </div>

        <h1>
          Thanks,
          ${String(order.name.split(" ")[0]).replace(/[&<>"']/g, "")}!
        </h1>

        <p>
          Your order is all wrapped up. We’ve sent the details to
          <b>${String(order.email).replace(/[&<>"']/g, "")}</b>.
          <br>
          We can’t wait for your good finds to reach you.
        </p>

        <div class="order-number">
          ORDER NUMBER &nbsp;
          <b>${orderId}</b>

          <br>

          <span
            style="display:block;margin-top:8px;color:#777"
          >
            ${order.payment} · ${money(order.total)}
          </span>
        </div>

        <a
          class="button button-dark"
          href="../index.html"
        >
          Back to the good finds
          <span>↗</span>
        </a>
      `;

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  render();
})();
