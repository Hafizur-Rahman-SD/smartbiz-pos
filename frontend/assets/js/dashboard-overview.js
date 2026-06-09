/**
 * SmartBiz POS - Dashboard Overview (Mock Data)
 */
document.addEventListener("DOMContentLoaded", () => {
  renderRecentSales();
});

function renderRecentSales() {
  const tbody = document.getElementById("recentSalesBody");
  if (!tbody || !window.MOCK_RECENT_SALES) return;

  tbody.innerHTML = MOCK_RECENT_SALES.map((sale) => {
    const paymentColors = {
      Cash: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      Card: "bg-violet-500/10 text-violet-400 border-violet-500/20",
      bKash: "bg-pink-500/10 text-pink-400 border-pink-500/20",
    };
    const badgeClass = paymentColors[sale.payment] || "bg-slate-500/10 text-slate-400 border-slate-500/20";

    return `
      <tr class="hover:bg-slate-900/30 transition-colors border-b border-slate-800/40">
        <td class="px-6 py-4 font-mono text-xs text-violet-400">${sale.invoice}</td>
        <td class="px-6 py-4 font-medium text-slate-100">${sale.customer}</td>
        <td class="px-6 py-4 text-center text-slate-300">${sale.items}</td>
        <td class="px-6 py-4 text-right font-mono text-slate-100">$${sale.total.toFixed(2)}</td>
        <td class="px-6 py-4 text-center">
          <span class="px-2.5 py-1 rounded-full text-xs font-bold border ${badgeClass}">${sale.payment}</span>
        </td>
        <td class="px-6 py-4 text-center">
          <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">${sale.status}</span>
        </td>
        <td class="px-6 py-4 text-right text-slate-500 text-xs">${sale.time}</td>
      </tr>
    `;
  }).join("");
}
