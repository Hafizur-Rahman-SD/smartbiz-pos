/**
 * SmartBiz POS - Backend JWT Authentication
 * Register and login against the Express + MySQL API.
 */

(function () {
  const API_BASE = "http://localhost:5000/api/auth";

  function saveSession(user, token) {
    localStorage.setItem("sb_token", token);
    localStorage.setItem("sb_role", user.role || "owner");
    localStorage.setItem("sb_shop", user.shop_name || "SmartBiz Store");
    localStorage.setItem("user_email", user.email || "");
    localStorage.setItem("sb_user_email", user.email || "");
    localStorage.setItem("sb_shop_name", user.shop_name || "");
  }

  function clearSession() {
    localStorage.removeItem("sb_token");
    localStorage.removeItem("sb_role");
    localStorage.removeItem("sb_shop");
    localStorage.removeItem("user_email");
    localStorage.removeItem("sb_user_email");
    localStorage.removeItem("sb_shop_name");
  }

  function isLoggedIn() {
    return Boolean(localStorage.getItem("sb_token"));
  }

  function loginUser(user, token) {
    saveSession(user, token);
    alert("Login Successful!");
    window.location.href = "dashboard.html";
  }

  function setButtonState(button, isLoading, loadingText, defaultText) {
    if (!button) return;
    button.disabled = isLoading;
    button.textContent = isLoading ? loadingText : defaultText;
  }

  async function handleRegister(event) {
    event.preventDefault();

    const shopName = document.getElementById("reg-shop-name")?.value.trim();
    const email = document.getElementById("reg-email")?.value.trim();
    const password = document.getElementById("reg-password")?.value;
    const submitBtn = document.querySelector("#registerForm button[type='submit']");

    if (!shopName || !email || !password) {
      alert("Please fill in shop name, email, and password.");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters long.");
      return;
    }

    setButtonState(submitBtn, true, "Registering...", "Create Account");

    try {
      const response = await fetch(`${API_BASE}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          shop_name: shopName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Registration failed. Please try again.");
        return;
      }

      alert(`Registration Successful for ${shopName}!`);

      if (typeof window.switchTab === "function") {
        window.switchTab("login");
      }
    } catch (error) {
      console.error("[Auth] Registration error:", error);
      alert("Could not reach the server. Make sure the backend is running on port 5000.");
    } finally {
      setButtonState(submitBtn, false, "Registering...", "Create Account");
    }
  }

  async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById("login-email")?.value.trim();
    const password = document.getElementById("login-password")?.value;
    const submitBtn = document.querySelector("#loginForm button[type='submit']");

    if (!email || !password) {
      alert("Please enter both email and password.");
      return;
    }

    setButtonState(submitBtn, true, "Signing in...", "Login");

    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Invalid email or password.");
        return;
      }

      loginUser(data.user, data.token);
    } catch (error) {
      console.error("[Auth] Login error:", error);
      alert("Could not reach the server. Make sure the backend is running on port 5000.");
    } finally {
      setButtonState(submitBtn, false, "Signing in...", "Login");
    }
  }

  function logout() {
    if (window.SmartBizStorage?.clearSession) {
      window.SmartBizStorage.clearSession();
    } else {
      clearSession();
    }

    window.location.href = "index.html";
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (isLoggedIn() && window.location.pathname.endsWith("index.html")) {
      window.location.href = "dashboard.html";
      return;
    }

    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    if (loginForm) {
      loginForm.addEventListener("submit", handleLogin);
    }

    if (registerForm) {
      registerForm.addEventListener("submit", handleRegister);
    }
  });

  window.SmartBizAuth = {
    logout,
    isLoggedIn,
    clearSession,
  };

  window.logout = logout;
})();
