/**
 * SmartBiz POS - Client-Side Storage Layer
 * Central localStorage manager for session, products, and sales logs.
 */

const STORAGE_KEYS = {
  ROLE: "sb_role",
  SHOP: "sb_shop",
  EMAIL: "user_email",
  PRODUCTS: "sb_products",
  SALES: "sb_sales",
  INVOICE_SEQ: "sb_invoice_seq",
};

const DEFAULT_PRODUCTS = [
  {
    id: "prod-001",
    name: "Premium Basmati Rice (5kg)",
    barcode: "8801234567890",
    buyingCost: 45.0,
    sellingPrice: 62.5,
    stock: 120,
    category: "Grocery",
  },
  {
    id: "prod-002",
    name: "Refined Sugar (1kg)",
    barcode: "8801234567891",
    buyingCost: 1.2,
    sellingPrice: 1.85,
    stock: 4,
    category: "Grocery",
  },
  {
    id: "prod-003",
    name: "Sunflower Cooking Oil (1L)",
    barcode: "8801234567892",
    buyingCost: 8.5,
    sellingPrice: 12.99,
    stock: 56,
    category: "Grocery",
  },
  {
    id: "prod-004",
    name: "Fresh Milk (1L)",
    barcode: "8801234567893",
    buyingCost: 2.1,
    sellingPrice: 3.25,
    stock: 32,
    category: "Dairy",
  },
  {
    id: "prod-005",
    name: "Whole Wheat Bread",
    barcode: "8801234567894",
    buyingCost: 1.5,
    sellingPrice: 2.4,
    stock: 18,
    category: "Bakery",
  },
];

const DEFAULT_SALES = [
  {
    invoice: "INV-2026-1846",
    customer: "Walk-in Customer",
    items: 2,
    total: 18.4,
    payment: "bKash",
    status: "Completed",
    time: "2 hours ago",
    createdAt: "2026-06-09T10:00:00.000Z",
  },
  {
    invoice: "INV-2026-1847",
    customer: "Karim General Store",
    items: 28,
    total: 2340.0,
    payment: "Cash",
    status: "Completed",
    time: "1 hour ago",
    createdAt: "2026-06-09T11:00:00.000Z",
  },
  {
    invoice: "INV-2026-1848",
    customer: "Walk-in Customer",
    items: 3,
    total: 45.75,
    payment: "Card",
    status: "Completed",
    time: "42 minutes ago",
    createdAt: "2026-06-09T11:18:00.000Z",
  },
  {
    invoice: "INV-2026-1849",
    customer: "Rahim Traders",
    items: 12,
    total: 890.0,
    payment: "bKash",
    status: "Completed",
    time: "18 minutes ago",
    createdAt: "2026-06-09T11:42:00.000Z",
  },
  {
    invoice: "INV-2026-1850",
    customer: "Walk-in Customer",
    items: 5,
    total: 142.5,
    payment: "Cash",
    status: "Completed",
    time: "2 minutes ago",
    createdAt: "2026-06-09T12:00:00.000Z",
  },
];

function getSession() {
  return {
    role: localStorage.getItem(STORAGE_KEYS.ROLE) || "",
    shop: localStorage.getItem(STORAGE_KEYS.SHOP) || "",
    email: localStorage.getItem(STORAGE_KEYS.EMAIL) || "",
  };
}

function setSession({ role, shop, email }) {
  localStorage.setItem(STORAGE_KEYS.ROLE, role);
  localStorage.setItem(STORAGE_KEYS.SHOP, shop);
  localStorage.setItem(STORAGE_KEYS.EMAIL, email);
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.ROLE);
  localStorage.removeItem(STORAGE_KEYS.SHOP);
  localStorage.removeItem(STORAGE_KEYS.EMAIL);
  localStorage.removeItem("sb_token");
  localStorage.removeItem("sb_shop_name");
  localStorage.removeItem("sb_user_email");
}

function isAuthenticated() {
  return Boolean(localStorage.getItem("sb_token"));
}

function requireAuth() {
  if (!isAuthenticated()) {
    window.location.href = "index.html";
    return false;
  }
  return true;
}

function getRole() {
  return localStorage.getItem(STORAGE_KEYS.ROLE) || "owner";
}

function isStaff() {
  return getRole() === "staff";
}

function initProductsIfNeeded() {
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SALES)) {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(DEFAULT_SALES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.INVOICE_SEQ)) {
    localStorage.setItem(STORAGE_KEYS.INVOICE_SEQ, "1851");
  }
}

function getProducts() {
  initProductsIfNeeded();
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

function getSales() {
  initProductsIfNeeded();
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.SALES));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveSales(sales) {
  localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
}

function addSale(sale) {
  const sales = getSales();
  sales.unshift(sale);
  saveSales(sales);
}

function nextInvoiceId() {
  const seq = parseInt(localStorage.getItem(STORAGE_KEYS.INVOICE_SEQ) || "1851", 10);
  localStorage.setItem(STORAGE_KEYS.INVOICE_SEQ, String(seq + 1));
  return `INV-2026-${seq}`;
}

function getLowStockCount(products, threshold = 5) {
  return products.filter((p) => Number(p.stock) < threshold).length;
}

function getInventoryProfit(products) {
  return products.reduce((sum, p) => {
    const cost = Number(p.buyingCost) || 0;
    const price = Number(p.sellingPrice) || 0;
    const stock = Number(p.stock) || 0;
    return sum + (price - cost) * stock;
  }, 0);
}

function getTotalRevenue(sales) {
  return sales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);
}

function applyRoleRestrictions() {
  if (!isStaff()) return;

  document.querySelectorAll("[data-owner-only]").forEach((el) => {
    el.classList.add("hidden");
  });
}

function bindShellUI() {
  const session = getSession();
  const shopEls = document.querySelectorAll("[data-shop-name]");
  const emailEls = document.querySelectorAll("[data-user-email]");
  const roleEls = document.querySelectorAll("[data-user-role]");
  const pageTitle = document.getElementById("pageShopTitle");
  const headerSubtitle = document.getElementById("headerSubtitle");

  shopEls.forEach((el) => {
    el.textContent = session.shop || "SmartBiz POS";
  });

  emailEls.forEach((el) => {
    el.textContent = session.email || "demo@smartbiz.com";
  });

  roleEls.forEach((el) => {
    el.textContent = session.role === "staff" ? "Staff Terminal" : "Owner Dashboard";
  });

  if (pageTitle) {
    const pageLabel = document.body.dataset.pageLabel;
    pageTitle.textContent = pageLabel
      ? `${session.shop || "SmartBiz POS"} · ${pageLabel}`
      : session.shop || "SmartBiz POS";
  }

  if (headerSubtitle) {
    headerSubtitle.textContent = `Managed by Hafizur Rahman · ${session.role === "staff" ? "Staff Access" : "Owner Access"}`;
  }

  applyRoleRestrictions();
}

window.SmartBizStorage = {
  STORAGE_KEYS,
  getSession,
  setSession,
  clearSession,
  isAuthenticated,
  requireAuth,
  getRole,
  isStaff,
  initProductsIfNeeded,
  getProducts,
  saveProducts,
  getSales,
  saveSales,
  addSale,
  nextInvoiceId,
  getLowStockCount,
  getInventoryProfit,
  getTotalRevenue,
  applyRoleRestrictions,
  bindShellUI,
};
