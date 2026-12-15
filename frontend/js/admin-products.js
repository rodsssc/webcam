(() => {
  const layout = document.getElementById('products-layout');
  const accessCheck = document.getElementById('products-access-check');
  const productsBody = document.getElementById('admin-products');
  const dialog = document.getElementById('product-dialog');
  const form = document.getElementById('product-form');
  const saveButton = document.getElementById('save-product');

  async function requestJson(url, body = null) {
    const options = {
      method: body ? 'POST' : 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    };
    if (body) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
    const response = await fetch(url, options);
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(result.message || 'The request failed.');
      error.status = response.status;
      throw error;
    }
    return result;
  }

  function redirectIfUnauthorized(error) {
    if (error.status === 401) {
      window.location.replace('login.html?next=admin-products');
      return true;
    }
    if (error.status === 403) {
      window.location.replace('../index.html');
      return true;
    }
    return false;
  }

  function makeCell(row, value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
    return cell;
  }

  function renderProducts(products) {
    productsBody.replaceChildren();
    products.forEach((product) => {
      const row = document.createElement('tr');
      const nameCell = makeCell(row, '');
      const name = document.createElement('div');
      name.className = 'admin-product-name';
      const image = document.createElement('img');
      image.className = 'admin-product-thumb';
      image.src = product.image;
      image.alt = '';
      const label = document.createElement('span');
      label.textContent = product.name;
      name.append(image, label);
      nameCell.append(name);
      makeCell(row, `₱${Number(product.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`);
      makeCell(row, String(product.stock));

      const actions = makeCell(row, '');
      actions.className = 'admin-product-actions';
      const edit = document.createElement('button');
      edit.className = 'admin-small-button';
      edit.type = 'button';
      edit.textContent = 'Edit';
      edit.addEventListener('click', () => openProductDialog(product));
      const remove = document.createElement('button');
      remove.className = 'admin-small-button admin-remove-button';
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.addEventListener('click', () => removeProduct(product.id, remove));
      actions.append(edit, remove);
      productsBody.append(row);
    });
    if (!products.length) productsBody.innerHTML = '<tr><td colspan="4" class="admin-table-message">No products found.</td></tr>';
  }

  async function loadProducts() {
    try {
      const result = await requestJson('../../backend/admin/products.php');
      layout.hidden = false;
      accessCheck.hidden = true;
      renderProducts(result.products);
    } catch (error) {
      if (redirectIfUnauthorized(error)) return;
      accessCheck.textContent = error.message || 'Could not load products.';
      const row = document.createElement('tr');
      const cell = makeCell(row, error.message || 'Could not load products.');
      cell.colSpan = 4;
      cell.className = 'admin-table-message';
      productsBody.replaceChildren(row);
    }
  }

  function openProductDialog(product = null) {
    form.reset();
    form.elements.namedItem('id').value = product?.id || '';
    form.elements.namedItem('name').value = product?.name || '';
    form.elements.namedItem('category').value = product?.category || 'Webcams';
    form.elements.namedItem('price').value = product?.price ?? '';
    form.elements.namedItem('oldPrice').value = product?.oldPrice ?? 0;
    form.elements.namedItem('image').value = product?.image || '';
    form.elements.namedItem('badge').value = product?.badge || '';
    form.elements.namedItem('stock').value = product?.stock ?? 0;
    document.getElementById('product-dialog-title').textContent = product ? 'Edit product' : 'Add product';
    document.getElementById('product-form-error').hidden = true;
    dialog.showModal();
  }

  async function saveProduct(event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    const id = fields.get('id');
    const product = {
      action: id ? 'update' : 'create',
      ...(id ? { id: Number(id) } : {}),
      name: fields.get('name').trim(),
      category: fields.get('category').trim(),
      price: Number(fields.get('price')),
      oldPrice: Number(fields.get('oldPrice')),
      image: fields.get('image').trim(),
      badge: fields.get('badge').trim(),
      stock: Number(fields.get('stock')),
    };
    saveButton.disabled = true;
    saveButton.textContent = 'Saving…';
    try {
      const result = await requestJson('../../backend/admin/products.php', product);
      dialog.close();
      window.showWebcamToast?.(result.message);
      await loadProducts();
    } catch (error) {
      const errorMessage = document.getElementById('product-form-error');
      errorMessage.textContent = error.message;
      errorMessage.hidden = false;
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = 'Save product';
    }
  }

  async function removeProduct(id, button) {
    if (!window.confirm('Remove this product from the storefront? Past orders will be kept.')) return;
    button.disabled = true;
    try {
      const result = await requestJson('../../backend/admin/products.php', { action: 'remove', id });
      window.showWebcamToast?.(result.message);
      await loadProducts();
    } catch (error) {
      window.showWebcamToast?.(error.message);
      button.disabled = false;
    }
  }

  async function logOut() {
    const button = document.getElementById('products-logout');
    button.disabled = true;
    try {
      await requestJson('../../backend/auth/logout.php', {});
      window.location.href = 'login.html';
    } catch (error) {
      window.showWebcamToast?.(error.message);
      button.disabled = false;
    }
  }

  document.getElementById('products-logout').addEventListener('click', logOut);
  document.getElementById('add-product').addEventListener('click', () => openProductDialog());
  document.getElementById('close-product-dialog').addEventListener('click', () => dialog.close());
  document.getElementById('cancel-product-dialog').addEventListener('click', () => dialog.close());
  form.addEventListener('submit', saveProduct);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  loadProducts();
})();
