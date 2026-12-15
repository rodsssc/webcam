(() => {
  const center = document.querySelector('[data-notification-center]');
  if (!center) return;

  const base = document.currentScript?.dataset.apiBase || '../backend';
  const toggle = center.querySelector('[data-notification-toggle]');
  const panel = center.querySelector('[data-notification-panel]');
  const count = center.querySelector('[data-notification-count]');
  const list = center.querySelector('[data-notification-list]');
  const markAll = center.querySelector('[data-notification-read-all]');

  async function request(url, options = {}) {
    const response = await fetch(url, {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
      ...options,
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(result.message || 'Could not update notifications.');
      error.status = response.status;
      throw error;
    }
    return result;
  }

  function formatTime(value) {
    const date = new Date(String(value).replace(' ', 'T'));
    return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  }

  function renderNotifications(notifications, unreadCount) {
    list.replaceChildren();
    count.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
    count.hidden = unreadCount < 1;
    markAll.hidden = unreadCount < 1;
    if (!notifications.length) {
      const empty = document.createElement('p');
      empty.className = 'notification-empty';
      empty.textContent = 'You’re all caught up.';
      list.append(empty);
      return;
    }
    notifications.forEach((notification) => {
      const item = document.createElement('button');
      item.className = `notification-item${notification.isRead ? '' : ' is-unread'}`;
      item.type = 'button';
      const title = document.createElement('span');
      title.className = 'notification-item-title';
      title.textContent = notification.title;
      const message = document.createElement('span');
      message.className = 'notification-item-message';
      message.textContent = notification.message;
      const time = document.createElement('span');
      time.className = 'notification-item-time';
      time.textContent = formatTime(notification.createdAt);
      item.append(title, message, time);
      item.addEventListener('click', async () => {
        if (notification.isRead) return;
        try {
          await request(`${base}/notifications/read.php`, { method: 'POST', body: JSON.stringify({ notificationId: notification.id }) });
          await loadNotifications();
        } catch (error) {
          window.showWebcamToast?.(error.message);
        }
      });
      list.append(item);
    });
  }

  async function loadNotifications() {
    try {
      const result = await request(`${base}/notifications/list.php`);
      center.hidden = false;
      renderNotifications(result.notifications, result.unreadCount);
    } catch (error) {
      if (error.status === 401 || error.status === 403) center.hidden = true;
      else if (!center.hidden) {
        list.replaceChildren();
        const message = document.createElement('p');
        message.className = 'notification-empty';
        message.textContent = error.message;
        list.append(message);
      }
    }
  }

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close notifications' : 'Open notifications');
    if (open) loadNotifications();
  }

  toggle.addEventListener('click', () => setOpen(panel.hidden));
  markAll.addEventListener('click', async () => {
    try {
      await request(`${base}/notifications/read.php`, { method: 'POST', body: JSON.stringify({ markAll: true }) });
      await loadNotifications();
    } catch (error) {
      window.showWebcamToast?.(error.message);
    }
  });
  document.addEventListener('click', (event) => {
    if (!center.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });

  loadNotifications();
  window.setInterval(() => {
    if (!document.hidden) loadNotifications();
  }, 45000);
})();
