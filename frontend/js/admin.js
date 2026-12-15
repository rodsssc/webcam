(() => {
  const layout = document.getElementById('admin-layout');
  const accessCheck = document.getElementById('admin-access-check');
  const usersBody = document.getElementById('recent-users');
  const ordersBody = document.getElementById('recent-orders');
  const logoutButton = document.getElementById('admin-logout');
  const orderDialog = document.getElementById('order-dialog');
  const orderDetails = document.getElementById('order-details');
  let ordersChart = null;
  let accountsChart = null;
  let salesChart = null;

  function makeCell(row, value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
    return cell;
  }

  async function getJson(url) {
    const response = await fetch(url, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(result.message || 'The request failed.');
      error.status = response.status;
      throw error;
    }
    return result;
  }

  async function postJson(url, body) {
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'The update failed.');
    return result;
  }

  function handleAccessError(error) {
    if (error.status === 401) {
      window.location.replace('login.html?next=admin');
      return true;
    }
    if (error.status === 403) {
      window.location.replace('../index.html');
      return true;
    }
    accessCheck.textContent = error.message || 'Could not connect to the dashboard API.';
    return false;
  }

  function formatDate(value) {
    const date = new Date(String(value).replace(' ', 'T'));
    return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
  }

  function renderUsers(users) {
    usersBody.replaceChildren();
    document.getElementById('recent-user-count').textContent = String(users.length);
    users.forEach((user) => {
      const row = document.createElement('tr');
      makeCell(row, user.name);
      makeCell(row, user.email);
      const roleCell = makeCell(row, '');
      const badge = document.createElement('span');
      badge.className = `admin-role${user.role === 'admin' ? ' is-admin' : ''}`;
      badge.textContent = user.role;
      roleCell.append(badge);
      makeCell(row, formatDate(user.createdAt));
      usersBody.append(row);
    });
    if (!users.length) usersBody.innerHTML = '<tr><td colspan="4" class="admin-table-message">No user accounts yet.</td></tr>';
  }

  function nextOrderStatuses(status) {
    const transitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['packed', 'cancelled'],
      packed: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: [],
    };
    return transitions[status] || [];
  }

  function renderOrderDetails(order, cell) {
    const button = document.createElement('button');
    button.className = 'admin-view-order';
    button.type = 'button';
    button.textContent = 'View order';
    button.addEventListener('click', () => openOrderDetails(order));
    cell.append(button);
  }

  function addOrderDetail(label, value, className = '') {
    const item = document.createElement('div');
    item.className = `admin-order-detail${className ? ` ${className}` : ''}`;
    const heading = document.createElement('span');
    heading.className = 'admin-order-detail-label';
    heading.textContent = label;
    const content = document.createElement('strong');
    content.textContent = value || 'Not provided';
    item.append(heading, content);
    orderDetails.append(item);
  }

  function openOrderDetails(order) {
    orderDetails.replaceChildren();
    document.getElementById('order-dialog-title').textContent = order.number;
    addOrderDetail('Customer', order.customer);
    addOrderDetail('Email', order.email);
    addOrderDetail('Phone', order.phone);
    addOrderDetail('Delivery address', order.deliveryAddress, 'is-wide');
    addOrderDetail('Landmark', order.landmark);
    addOrderDetail('Order items', order.itemsSummary, 'is-wide');
    addOrderDetail('Payment method', order.paymentMethod.toUpperCase());
    addOrderDetail('Payment status', order.paymentStatus);
    addOrderDetail('Order status', order.status);
    addOrderDetail('Placed on', formatDate(order.createdAt));
    addOrderDetail('Order total', `₱${Number(order.total).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`, 'is-total');
    if (order.notes) addOrderDetail('Customer note', order.notes, 'is-wide');
    orderDialog.showModal();
  }

  function renderOrderAction(order, cell) {
    const statuses = nextOrderStatuses(order.status);
    if (!statuses.length) {
      cell.textContent = '—';
      return;
    }
    const select = document.createElement('select');
    select.className = 'admin-select';
    select.setAttribute('aria-label', `New status for order ${order.number}`);
    statuses.forEach((status) => {
      const option = document.createElement('option');
      option.value = status;
      option.textContent = status;
      select.append(option);
    });
    const save = document.createElement('button');
    save.className = 'admin-small-button';
    save.type = 'button';
    save.textContent = 'Save';
    save.addEventListener('click', () => updateOrder(order.id, select.value, save));
    cell.append(select, save);
  }

  function renderOrders(orders) {
    ordersBody.replaceChildren();
    document.getElementById('recent-order-count').textContent = String(orders.length);
    orders.forEach((order) => {
      const row = document.createElement('tr');
      makeCell(row, order.number);
      const customer = makeCell(row, order.customer);
      customer.title = order.email;
      renderOrderDetails(order, makeCell(row, ''));
      makeCell(row, `₱${Number(order.total).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`);
      const statusCell = makeCell(row, '');
      const badge = document.createElement('span');
      badge.className = `admin-role${order.status === 'delivered' ? ' is-admin' : ''}`;
      badge.textContent = order.status;
      statusCell.append(badge);
      renderOrderAction(order, makeCell(row, ''));
      ordersBody.append(row);
    });
    if (!orders.length) ordersBody.innerHTML = '<tr><td colspan="6" class="admin-table-message">No orders have been placed yet.</td></tr>';
  }

  function renderCharts(charts) {
    if (!window.echarts) {
      document.getElementById('orders-chart').textContent = 'Could not load charts. Check your internet connection.';
      document.getElementById('accounts-chart').textContent = 'Could not load charts. Check your internet connection.';
      document.getElementById('sales-chart').textContent = 'Could not load charts. Check your internet connection.';
      return;
    }
    ordersChart ||= window.echarts.init(document.getElementById('orders-chart'));
    accountsChart ||= window.echarts.init(document.getElementById('accounts-chart'));
    salesChart ||= window.echarts.init(document.getElementById('sales-chart'));
    salesChart.setOption({
      color: ['#171717'],
      tooltip: {
        trigger: 'axis',
        valueFormatter: (value) => `₱${Number(value).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      },
      grid: { left: 74, right: 24, top: 25, bottom: 32 },
      xAxis: { type: 'category', boundaryGap: false, data: charts.salesByMonth.map((month) => month.label), axisTick: { show: false }, axisLine: { lineStyle: { color: '#ddd' } } },
      yAxis: {
        type: 'value',
        min: 0,
        axisLabel: { formatter: (value) => `₱${Number(value).toLocaleString('en-PH')}` },
        splitLine: { lineStyle: { color: '#eee' } },
      },
      series: [{
        name: 'Sales',
        type: 'line',
        smooth: true,
        showSymbol: true,
        symbolSize: 7,
        data: charts.salesByMonth.map((month) => month.sales),
        lineStyle: { width: 3, color: '#171717' },
        itemStyle: { color: '#171717', borderColor: '#fff', borderWidth: 2 },
        areaStyle: { color: 'rgba(23, 23, 23, 0.08)' },
      }],
    });
    ordersChart.setOption({
      color: ['#171717'],
      tooltip: { trigger: 'axis' },
      grid: { left: 35, right: 18, top: 20, bottom: 28 },
      xAxis: { type: 'category', data: charts.ordersByMonth.map((month) => month.label), axisTick: { show: false }, axisLine: { lineStyle: { color: '#ddd' } } },
      yAxis: { type: 'value', minInterval: 1, splitLine: { lineStyle: { color: '#eee' } } },
      series: [{ name: 'Orders', type: 'bar', data: charts.ordersByMonth.map((month) => month.orders), barMaxWidth: 34, itemStyle: { borderRadius: [4, 4, 0, 0] } }],
    });
    accountsChart.setOption({
      color: ['#171717', '#bdbdbd'],
      tooltip: { trigger: 'item' },
      legend: { bottom: 3, icon: 'circle', itemWidth: 8, textStyle: { color: '#777', fontSize: 10 } },
      series: [{ type: 'pie', radius: ['48%', '72%'], center: ['50%', '46%'], label: { show: true, formatter: '{b}: {c}', color: '#555', fontSize: 10 }, data: charts.accountsByRole }],
    });
  }

  function drawSparkline(name, values) {
    const line = document.querySelector(`#spark-${name} polyline`);
    if (!line || !Array.isArray(values) || !values.length) return;
    const numbers = values.map(Number);
    const min = Math.min(...numbers);
    const range = Math.max(...numbers) - min || 1;
    const points = numbers.map((value, index) => {
      const x = numbers.length === 1 ? 55 : 5 + (index / (numbers.length - 1)) * 100;
      const y = 25 - ((value - min) / range) * 20;
      return `${x},${y}`;
    });
    line.setAttribute('points', points.join(' '));
  }

  async function loadDashboard() {
    try {
      const result = await getJson('../../backend/admin/dashboard.php');
      layout.hidden = false;
      accessCheck.hidden = true;
      document.getElementById('admin-user-label').textContent = result.admin.name;
      document.getElementById('admin-name').textContent = result.admin.name;
      logoutButton.hidden = false;
      document.getElementById('stat-users').textContent = result.stats.users.toLocaleString();
      document.getElementById('stat-admins').textContent = result.stats.admins.toLocaleString();
      document.getElementById('stat-customers').textContent = result.stats.regularUsers.toLocaleString();
      document.getElementById('stat-products').textContent = result.stats.products.toLocaleString();
      document.getElementById('stat-orders').textContent = result.stats.orders.toLocaleString();
      document.getElementById('stat-pending').textContent = result.stats.pendingOrders.toLocaleString();
      document.getElementById('stat-sales').textContent = `₱${Number(result.stats.sales).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      document.getElementById('stat-delivered').textContent = result.stats.deliveredOrders.toLocaleString();
      renderUsers(result.recentUsers);
      renderCharts(result.charts);
      Object.entries(result.summaryTrends).forEach(([name, values]) => drawSparkline(name, values));
    } catch (error) {
      if (!handleAccessError(error)) {
        const message = document.getElementById('admin-message');
        message.textContent = error.message;
        message.className = 'admin-message is-error';
        message.hidden = false;
      }
    }
  }

  async function loadOrders() {
    try {
      const result = await getJson('../../backend/admin/orders.php');
      renderOrders(result.orders);
    } catch (error) {
      if (handleAccessError(error)) return;
      const row = document.createElement('tr');
      const cell = makeCell(row, error.message);
      cell.colSpan = 6;
      cell.className = 'admin-table-message';
      ordersBody.replaceChildren(row);
    }
  }

  async function updateOrder(orderId, status, button) {
    button.disabled = true;
    try {
      await postJson('../../backend/admin/update_order.php', { orderId, status });
      window.showWebcamToast?.('Order status updated.');
      await Promise.all([loadOrders(), loadDashboard()]);
    } catch (error) {
      window.showWebcamToast?.(error.message);
    } finally {
      button.disabled = false;
    }
  }

  async function logOut() {
    logoutButton.disabled = true;
    try {
      await postJson('../../backend/auth/logout.php', {});
      window.location.href = 'login.html';
    } catch (error) {
      window.showWebcamToast?.(error.message);
      logoutButton.disabled = false;
    }
  }

  logoutButton.addEventListener('click', logOut);
  document.getElementById('close-order-dialog').addEventListener('click', () => orderDialog.close());
  document.getElementById('done-order-dialog').addEventListener('click', () => orderDialog.close());
  orderDialog.addEventListener('click', (event) => {
    if (event.target === orderDialog) orderDialog.close();
  });
  window.addEventListener('resize', () => {
    ordersChart?.resize();
    accountsChart?.resize();
    salesChart?.resize();
  });
  loadDashboard();
  loadOrders();
})();
