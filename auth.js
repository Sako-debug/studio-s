
document.addEventListener("DOMContentLoaded", () => {
  const client = window.supabaseClient;

  if (!client) {
    console.error("Supabase connection not found.");
    return;
  }

  const form = document.getElementById("auth-form");
  const emailInput = document.getElementById("auth-email");
  const passwordInput = document.getElementById("auth-password");
  const submitButton = document.getElementById("auth-submit");
  const message = document.getElementById("auth-message");

  const loginTab = document.getElementById("show-login");
  const registerTab = document.getElementById("show-register");

  if (!form || !emailInput || !passwordInput || !submitButton) {
    return;
  }

  let mode = form.dataset.startMode || "login";

  function showMessage(text) {
    if (message) {
      message.textContent = text;
    }
  }

  function setMode(newMode) {
    mode = newMode;

    if (loginTab) {
      loginTab.classList.toggle("active", mode === "login");
    }

    if (registerTab) {
      registerTab.classList.toggle("active", mode === "register");
    }

    submitButton.textContent =
      mode === "login" ? "Log in" : "Create account";

    passwordInput.autocomplete =
      mode === "login" ? "current-password" : "new-password";

    showMessage("");
  }

  if (loginTab) {
    loginTab.addEventListener("click", () => setMode("login"));
  }

  if (registerTab) {
    registerTab.addEventListener("click", () => setMode("register"));
  }

  setMode(mode);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    submitButton.disabled = true;
    showMessage("Please wait...");

    try {
      if (mode === "register") {
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: new URL(
              "index.html",
              window.location.href
            ).href
          }
        });

        if (error) throw error;

        if (data.session) {
          window.location.href = "index.html";
        } else {
          showMessage(
            "Registration successful! Please check your email to confirm your account."
          );
        }

      } else {
        const { error } = await client.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        window.location.href = "index.html";
      }

    } catch (error) {
      showMessage(error.message);
    } finally {
      submitButton.disabled = false;
    }
  });

  client.auth.onAuthStateChange((event, session) => {
    if (session) {
      console.log("STUDIO S member signed in:", session.user.email);
    }
  });
});
