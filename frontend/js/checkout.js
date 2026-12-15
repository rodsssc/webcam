(() => {
  const products = window.PRODUCTS || [];
  const form = document.getElementById('checkout-form');
  const layout = document.getElementById('checkout-layout');
  const itemsElement = document.getElementById('order-items');
  const submitButton = form.querySelector('.place-order');
  let cart = readCart();

  function readCart() {
    try {
      const value = JSON.parse(localStorage.getItem('orangeMarketCart') || '[]');
      return Array.isArray(value) ? value.filter((item) => Number.isInteger(item.id) && Number.isInteger(item.qty) && item.qty > 0) : [];
    } catch {
      return [];
    }
  }

  function money(value) {
    return `₱${Number(value).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function findProduct(id) {
    return products.find((product) => product.id === id);
  }

  function renderItems() {
    const cartProducts = cart.map((item) => ({ item, product: findProduct(item.id) })).filter((row) => row.product);
    const subtotal = cartProducts.reduce((sum, row) => sum + row.product.price * row.item.qty, 0);
    const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 79;

    itemsElement.replaceChildren();
    if (!cartProducts.length) {
      const empty = document.createElement('p');
      empty.className = 'checkout-empty-message';
      empty.textContent = 'Your cart is empty. Add a webcam before checkout.';
      itemsElement.append(empty);
    }

    cartProducts.forEach(({ item, product }) => {
      const row = document.createElement('div');
      row.className = 'order-item';
      const image = document.createElement('img');
      image.src = product.image;
      image.alt = '';
      const description = document.createElement('span');
      const name = document.createElement('b');
      name.textContent = product.name;
      const quantity = document.createElement('small');
      quantity.textContent = `Qty: ${item.qty}`;
      description.append(name, quantity);
      const price = document.createElement('strong');
      price.textContent = money(product.price * item.qty);
      row.append(image, description, price);
      itemsElement.append(row);
    });

    document.getElementById('order-subtotal').textContent = money(subtotal);
    document.getElementById('order-shipping').textContent = shipping ? money(shipping) : 'FREE';
    document.getElementById('order-total').textContent = money(subtotal + shipping);
    document.getElementById('free-note').textContent = subtotal >= 999
      ? '✦ You’ve got free shipping!'
      : '✦ Free shipping on orders over ₱999';
    submitButton.disabled = !cartProducts.length;
    submitButton.style.opacity = cartProducts.length ? '' : '.5';
    return cartProducts;
  }

  function showError(message) {
    const error = document.getElementById('form-error');
    error.textContent = message;
    error.classList.add('visible');
    window.showWebcamToast?.(message);
  }

  function showSuccess(order) {
    localStorage.removeItem('orangeMarketCart');
    const success = document.getElementById('success-screen');
    success.replaceChildren();

    const icon = document.createElement('div');
    icon.className = 'success-icon';
    icon.textContent = '✓';
    const headingLabel = document.createElement('div');
    headingLabel.className = 'eyebrow';
    headingLabel.textContent = 'ORDER RECEIVED';
    headingLabel.style.justifyContent = 'center';
    const heading = document.createElement('h1');
    heading.textContent = `Thanks, ${order.customerName.split(' ')[0]}!`;
    const detail = document.createElement('p');
    detail.textContent = `Order details for ${order.email} are saved. Pay ₱${Number(order.total).toLocaleString('en-PH', { minimumFractionDigits: 2 })} when your parcel arrives.`;
    const number = document.createElement('div');
    number.className = 'order-number';
    number.textContent = `ORDER NUMBER  ${order.number}`;
    const back = document.createElement('a');
    back.className = 'button button-dark';
    back.href = '../index.html';
    back.textContent = 'Back to the store ↗';

    success.append(icon, headingLabel, heading, detail, number, back);
    layout.hidden = true;
    success.hidden = false;
    window.showWebcamToast?.('Your order has been saved.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function placeOrder(event) {
    event.preventDefault();
    document.getElementById('form-error').classList.remove('visible');
    if (!form.reportValidity()) return;

    const cartProducts = renderItems();
    if (!cartProducts.length) {
      showError('Your cart is empty. Add a webcam before checkout.');
      return;
    }

    const values = new FormData(form);
    const customer = Object.fromEntries(values.entries());
    delete customer.payment;
    submitButton.disabled = true;
    submitButton.textContent = 'Saving your order…';

    try {
      const response = await fetch('../../backend/orders/create.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          customer,
          paymentMethod: 'cod',
          items: cartProducts.map(({ item }) => ({ id: item.id, qty: item.qty })),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Could not place your order.');
      showSuccess(result.order);
    } catch (error) {
      showError(error instanceof TypeError ? 'Could not reach the order server. Check that PHP and MySQL are running.' : error.message);
      submitButton.disabled = false;
      submitButton.innerHTML = 'Place my order <span>↗</span>';
    }
  }

  form.addEventListener('submit', placeOrder);
  renderItems();
  window.PRODUCTS_READY?.then((catalog) => {
    if (!Array.isArray(catalog)) return;
    products.splice(0, products.length, ...catalog);
    const activeIds = new Set(products.map((product) => product.id));
    cart = readCart().filter((item) => activeIds.has(item.id));
    localStorage.setItem('orangeMarketCart', JSON.stringify(cart));
    renderItems();
  });
})();
