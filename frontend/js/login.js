(() => {
  const form = document.getElementById('login-form');
  const status = document.getElementById('login-status');
  const submit = document.getElementById('login-submit');
  if (!form || !status || !submit) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const values = new FormData(form);
    status.className = 'register-status';
    status.textContent = 'Signing you in…';
    submit.disabled = true;

    try {
      const response = await fetch('../../backend/auth/login.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: values.get('email'), password: values.get('password') }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Could not log in. Please try again.');

      status.classList.add('is-success');
      status.textContent = result.message || 'Signed in. Redirecting…';
      window.showWebcamToast?.('Login successful. Welcome back!');
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      const next = new URLSearchParams(window.location.search).get('next');
      const adminPage = next === 'admin-products' ? 'admin-products.html' : 'admin.html';
      window.location.href = result.user?.role === 'admin' ? adminPage : '../index.html';
    } catch (error) {
      status.classList.add('is-error');
      status.textContent = error instanceof TypeError
        ? 'Could not reach the server. Start the PHP server and try again.'
        : error.message;
      window.showWebcamToast?.(status.textContent);
    } finally {
      submit.disabled = false;
    }
  });
})();
