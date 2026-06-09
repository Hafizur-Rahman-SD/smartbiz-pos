/**
 * SmartBiz POS - Analytics & CSV Exporter
 */
document.addEventListener("DOMContentLoaded", () => {
  if (!window.SmartBizStorage?.requireAuth()) return;

  SmartBizStorage.initProductsIfNeeded();
  SmartBizStorage.bindShellUI();

  renderAnalytics();
  document.getElementById("btnExportCsv")?.addEventListener("click", exportReportCsv);
});

function renderAnalytics() {
  const products = SmartBizStorage.getProducts();
  const sales = SmartBizStorage.getSales();

  renderMonthlyProfit(buildMonthlyProfit(sales));
  renderTopSelling(buildTopSelling(products, sales));
  renderSuppliers(buildSupplierStatus());

  updateSummaryStats(products, sales);
  SmartBizStorage.applyRoleRestrictions();
}

function buildMonthlyProfit(sales) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const totals = months.map((month, index) => {
    const monthSales = sales.filter((sale) => {
      const d = new Date(sale.createdAt || Date.now());
      return d.getMonth() === index;
    });
    const amount = monthSales.reduce((sum, s) => sum + Number(s.total), 0);
    return { month, amount };
  });

  const max = Math.max(...totals.map((t) => t.amount), 1);
  return totals.map((t) => ({
    ...t,
    value: Math.round((t.amount / max) * 100),
  }));
}

function buildTopSelling(products, sales) {
  const soldMap = {};

  sales.forEach((sale) => {
    (sale.lineItems || []).forEach((item) => {
      if (!soldMap[item.name]) {
        soldMap[item.name] = { name: item.name, sold: 0, revenue: 0 };
      }
      soldMap[item.name].sold += item.qty;
      soldMap[item.name].revenue += item.lineTotal || item.qty * item.price;
    });
  });

  if (Object.keys(soldMap).length === 0) {
    return products.slice(0, 5).map((p) => ({
      name: p.name,
      sold: Math.max(1, Math.floor(p.stock / 10)),
      revenue: Number(p.sellingPrice) * Math.max(1, Math.floor(p.stock / 10)),
    }));
  }

  return Object.values(soldMap)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 5);
}

function buildSupplierStatus() {
  return [
    { name: "Agro Foods Ltd.", status: "Active", fulfillment: 96 },
    { name: "Fresh Dairy Co.", status: "Active", fulfillment: 88 },
    { name: "Global Grocery Import", status: "Delayed", fulfillment: 62 },
    { name: "City Wholesale Hub", status: "Active", fulfillment: 91 },
  ];
}

function updateSummaryStats(products, sales) {
  const avgDaily = document.getElementById("statAvgDaily");
  const profitMargin = document.getElementById("statProfitMargin");
  const returnRate = document.getElementById("statReturnRate");

  const revenue = SmartBizStorage.getTotalRevenue(sales);
  const profit = SmartBizStorage.getInventoryProfit(products);
  const margin = revenue > 0 ? (profit / revenue) * 100 : 24.8;

  if (avgDaily) avgDaily.textContent = `$${Math.round(revenue / 30).toLocaleString()}`;
  if (profitMargin) profitMargin.textContent = `${margin.toFixed(1)}%`;
  if (returnRate) returnRate.textContent = "1.2%";
}

function renderMonthlyProfit(data) {
  const container = document.getElementById("monthlyProfitChart");
  if (!container) return;

  container.innerHTML = data
    .map(
      (row) => `
    <div class="space-y-2">
      <div class="flex items-center justify-between text-sm">
        <span class="font-semibold text-slate-300">${row.month}</span>
        <span class="font-mono text-emerald-400">$${row.amount.toLocaleString()}</span>
      </div>
      <div class="h-3 bg-slate-800 rounded-full overflow-hidden">
        <div class="h-full bg-gradient-to-r from-violet-600 to-indigo-500 rounded-full transition-all duration-700" style="width: ${row.value}%"></div>
      </div>
    </div>
  `
    )
    .join("");
}

function renderTopSelling(data) {
  const container = document.getElementById("topSellingChart");
  if (!container) return;

  const maxSold = Math.max(...data.map((d) => d.sold), 1);

  container.innerHTML = data
    .map((row, index) => {
      const width = Math.round((row.sold / maxSold) * 100);
      const medals = ["🥇", "🥈", "🥉", "4.", "5."];
      return `
      <div class="flex items-center gap-4 py-3 border-b border-slate-800/50 last:border-0">
        <span class="w-6 text-center text-sm">${medals[index]}</span>
        <div class="flex-1 min-w-0">
          <div class="flex justify-between text-sm mb-1.5">
            <span class="font-semibold text-slate-200 truncate">${row.name}</span>
            <span class="text-slate-500 shrink-0 ml-2">${row.sold} sold</span>
          </div>
          <div class="h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-fuchsia-500 to-violet-500 rounded-full" style="width: ${width}%"></div>
          </div>
        </div>
        <span class="font-mono text-xs text-emerald-400 w-20 text-right">$${Number(row.revenue).toLocaleString()}</span>
      </div>
    `;
    })
    .join("");
}

function renderSuppliers(data) {
  const container = document.getElementById("supplierChart");
  if (!container) return;

  container.innerHTML = data
    .map((row) => {
      const statusClass =
        row.status === "Active"
          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
          : "bg-amber-500/10 text-amber-400 border-amber-500/20";
      const barColor =
        row.fulfillment >= 90
          ? "from-emerald-500 to-teal-400"
          : row.fulfillment >= 75
          ? "from-violet-500 to-indigo-400"
          : "from-amber-500 to-orange-400";

      return `
      <div class="bg-slate-900/40 border border-slate-800 rounded-xl p-5">
        <div class="flex items-center justify-between gap-3 mb-3">
          <h4 class="font-semibold text-slate-100 text-sm">${row.name}</h4>
          <span class="px-2.5 py-1 rounded-full text-xs font-bold border ${statusClass}">${row.status}</span>
        </div>
        <div class="flex items-center justify-between text-xs text-slate-500 mb-2">
          <span>Fulfillment Rate</span>
          <span class="font-bold text-slate-300">${row.fulfillment}%</span>
        </div>
        <div class="h-2.5 bg-slate-800 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r ${barColor} rounded-full" style="width: ${row.fulfillment}%"></div>
        </div>
      </div>
    `;
    })
    .join("");
}

function exportReportCsv() {
  const products = SmartBizStorage.getProducts();

  let csv = "Name,Barcode,Stock,Price\n";
  products.forEach((product) => {
    const name = `"${String(product.name).replace(/"/g, '""')}"`;
    const barcode = `"${String(product.barcode || "").replace(/"/g, '""')}"`;
    csv += `${name},${barcode},${product.stock},${Number(product.sellingPrice).toFixed(2)}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const shop = SmartBizStorage.getSession().shop || "smartbiz";
  const safeShop = shop.replace(/[^a-z0-9]/gi, "_").toLowerCase();

  link.href = url;
  link.download = `${safeShop}-inventory-report.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
