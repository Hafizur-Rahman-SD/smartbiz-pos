/**
 * SmartBiz POS - Shared App Shell
 */
function signOut() {
  if (window.SmartBizAuth?.logout) {
    window.SmartBizAuth.logout();
    return;
  }
  if (window.SmartBizStorage) {
    window.SmartBizStorage.clearSession();
    window.location.href = "index.html";
  } else {
    localStorage.clear();
    window.location.href = "index.html";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (!window.SmartBizStorage) return;

  if (!window.SmartBizStorage.requireAuth()) return;

  window.SmartBizStorage.bindShellUI();
});

window.signOut = signOut;
