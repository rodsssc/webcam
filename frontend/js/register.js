(() => {
  const form = document.getElementById("register-form");
  const status = document.getElementById("register-status");
  const submitButton = document.getElementById("register-submit");
  if (!form || !status || !submitButton) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.className = "register-status";
    status.textContent = "";

    const formData = new FormData(form);
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");
    if (password !== confirmPassword) {
      status.classList.add("is-error");
      status.textContent = "The passwords do not match.";
      document.getElementById("register-confirm-password").focus();
      return;
    }
    if (!form.reportValidity()) return;

    submitButton.disabled = true;
    submitButton.textContent = "Creating your account…";
    status.textContent = "Sending your details securely…";

    try {
      const response = await fetch("../../backend/auth/register.php", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          password,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "We couldn’t create your account. Please try again.");

      status.classList.add("is-success");
      status.textContent = `${result.message || "Account created."} You can now continue shopping.`;
      window.showWebcamToast?.("Your account was created successfully.");
      form.reset();
    } catch (error) {
      status.classList.add("is-error");
      status.textContent = error instanceof TypeError
        ? "Could not reach the registration server. Start the PHP server and try again."
        : error.message;
      window.showWebcamToast?.(status.textContent);
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = 'Create account <span>↗</span>';
    }
  });
})();
