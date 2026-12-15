(() => {
  const loginLink = document.getElementById('login-link');
  const registerLink = document.getElementById('register-link');
  const account = document.getElementById('store-account');
  const accountName = document.getElementById('account-name');
  const accountAvatar = document.getElementById('account-avatar');
  const accountTrigger = document.getElementById('account-trigger');
  const accountMenu = document.getElementById('account-menu');
  const accountMenuName = document.getElementById('account-menu-name');
  const accountMenuEmail = document.getElementById('account-menu-email');
  const adminDashboardLink = document.getElementById('admin-dashboard-link');
  const logoutButton = document.getElementById('logout-button');
  if (!loginLink || !registerLink || !account || !accountName || !accountAvatar || !accountTrigger || !accountMenu || !accountMenuName || !accountMenuEmail || !adminDashboardLink || !logoutButton) return;

  function setMenuOpen(open) {
    accountMenu.hidden = !open;
    accountTrigger.setAttribute('aria-expanded', String(open));
  }

  function showSignedIn(user) {
    loginLink.hidden = Boolean(user);
    registerLink.hidden = Boolean(user);
    account.hidden = !user;
    accountName.textContent = user?.name || '';
    accountAvatar.textContent = user?.name?.trim()?.charAt(0)?.toUpperCase() || '?';
    accountAvatar.title = user ? `${user.name}'s account` : '';
    accountTrigger.setAttribute('aria-label', user ? `Account menu for ${user.name}` : 'Open account menu');
    accountMenuName.textContent = user?.name || '';
    accountMenuEmail.textContent = user?.email || '';
    adminDashboardLink.hidden = user?.role !== 'admin';
    if (!user) setMenuOpen(false);
  }

  fetch('../backend/auth/current_user.php', {
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  })
    .then((response) => response.ok ? response.json() : Promise.reject(new Error('Session check failed')))
    .then((result) => showSignedIn(result?.user || null))
    .catch((error) => {
      console.error('Could not check the Webcam Store session:', error);
      showSignedIn(null);
    });

  accountTrigger.addEventListener('click', () => {
    setMenuOpen(accountMenu.hidden);
  });

  document.addEventListener('click', (event) => {
    if (!account.contains(event.target)) setMenuOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !accountMenu.hidden) {
      setMenuOpen(false);
      accountTrigger.focus();
    }
  });

  logoutButton.addEventListener('click', async () => {
    logoutButton.disabled = true;
    try {
      const response = await fetch('../backend/auth/logout.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Could not log out. Please try again.');
      showSignedIn(null);
      window.showWebcamToast?.('You have been logged out.');
    } catch (error) {
      window.showWebcamToast?.(error.message);
    } finally {
      logoutButton.disabled = false;
    }
  });
})();
