/**
 * SmartBiz POS - Dashboard (API-backed metrics & recent sales)
 */

const API_BASE = "http://localhost:5000";

document.addEventListener("DOMContentLoaded", async () => {
  if (!window.SmartBizStorage?.requireAuth()) return;

  SmartBizStorage.bindShellUI();

  try {
    const products = await fetchProducts();
    updateDashboardMetrics(products);
    renderRecentSales();
  } catch (error) {
    console.error("[Dashboard] Init failed:", error);
    showDashboardError(error.message);
  }
});

function getAuthHeaders() {
  const token = localStorage.getItem("sb_token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

function normalizeProduct(product) {
  return {
    id: product.id,
    name: product.name,
    barcode: product.barcode || "",
    buyingCost: Number(product.buying_cost ?? product.buyingCost ?? 0),
    sellingPrice: Number(product.price ?? product.sellingPrice ?? 0),
    stock: Number(product.stock ?? 0),
    lowStockTrigger: Number(product.low_stock_trigger ?? product.lowStockTrigger ?? 5),
  };
}

async function fetchProducts() {
  const response = await fetch(`${API_BASE}/api/products`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Failed to fetch products (${response.status})`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data.map(normalizeProduct) : [];
}

function updateDashboardMetrics(products) {
  const sales = SmartBizStorage.getSales();

  const totalProductsEl = document.getElementById("metric-active-products");
  const lowStockEl = document.getElementById("metric-low-stock");
  const revenueEl = document.getElementById("metric-revenue");
  const invoicesEl = document.getElementById("metric-invoices");
  const profitEl = document.getElementById("metric-profit");

  const lowStockCount = products.filter((p) => p.stock < p.lowStockTrigger).length;

  if (totalProductsEl) {
    totalProductsEl.textContent = products.length.toLocaleString();
  }

  if (lowStockEl) {
    lowStockEl.textContent = lowStockCount.toLocaleString();
  }

  if (revenueEl) {
    const revenue = SmartBizStorage.getTotalRevenue(sales);
    revenueEl.textContent = `$${revenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }

  if (invoicesEl) {
    invoicesEl.textContent = sales.length.toLocaleString();
  }

  if (profitEl && !SmartBizStorage.isStaff()) {
    const profit = products.reduce((sum, p) => {
      return sum + (p.sellingPrice - p.buyingCost) * p.stock;
    }, 0);
    profitEl.textContent = `$${profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  SmartBizStorage.applyRoleRestrictions();
}

function renderRecentSales() {
  const tbody = document.getElementById("recentSalesBody");
  if (!tbody) return;

  const sales = SmartBizStorage.getSales().slice(0, 8);

  if (sales.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="px-6 py-12 text-center text-slate-500">
          No sales recorded yet. Complete a checkout in POS Terminal.
        </td>
      </tr>
    `;
    return;
  }

  const paymentColors = {
    Cash: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    Card: "bg-violet-500/10 text-violet-400 border-violet-500/20",
    bKash: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  };

  tbody.innerHTML = sales
    .map((sale) => {
      const badgeClass =
        paymentColors[sale.payment] || "bg-slate-500/10 text-slate-400 border-slate-500/20";

      return `
        <tr class="hover:bg-slate-900/30 transition-colors border-b border-slate-800/40">
          <td class="px-6 py-4 font-mono text-xs text-violet-400">${escapeHtml(sale.invoice)}</td>
          <td class="px-6 py-4 font-medium text-slate-100">${escapeHtml(sale.customer)}</td>
          <td class="px-6 py-4 text-center text-slate-300">${sale.items}</td>
          <td class="px-6 py-4 text-right font-mono text-slate-100">$${Number(sale.total).toFixed(2)}</td>
          <td class="px-6 py-4 text-center">
            <span class="px-2.5 py-1 rounded-full text-xs font-bold border ${badgeClass}">${escapeHtml(sale.payment)}</span>
          </td>
          <td class="px-6 py-4 text-center">
            <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">${escapeHtml(sale.status)}</span>
          </td>
          <td class="px-6 py-4 text-right text-slate-500 text-xs">${escapeHtml(sale.time)}</td>
        </tr>
      `;
    })
    .join("");
}

function showDashboardError(message) {
  const tbody = document.getElementById("recentSalesBody");
  if (tbody) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="px-6 py-12 text-center text-rose-400 font-semibold">
          ${escapeHtml(message)}. Ensure the backend is running on port 5000.
        </td>
      </tr>
    `;
  }
}

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
