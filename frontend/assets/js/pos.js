/**
 * SmartBiz POS - Billing Terminal (API checkout + PDF receipt)
 */

const API_BASE = "http://localhost:5000";
const VAT_RATE = 0.15;

let posProducts = [];
let posCart = [];

document.addEventListener("DOMContentLoaded", async () => {
  if (!window.SmartBizStorage?.requireAuth()) return;

  SmartBizStorage.bindShellUI();
  bindPosEvents();

  try {
    await loadProducts();
    updateCartUI();
  } catch (error) {
    console.error("[POS] Load failed:", error);
    const grid = document.getElementById("productGrid");
    if (grid) {
      grid.innerHTML = `
        <div class="col-span-2 text-center py-12 text-rose-400 text-sm">
          ${escapeHtml(error.message)}. Ensure the backend is running on port 5000.
        </div>
      `;
    }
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
    category: product.category || "General",
  };
}

async function loadProducts() {
  const response = await fetch(`${API_BASE}/api/products`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Failed to fetch products (${response.status})`);
  }

  const data = await response.json();
  posProducts = Array.isArray(data) ? data.map(normalizeProduct) : [];
  renderProductGrid(posProducts);
}

function bindPosEvents() {
  document.getElementById("posSearch")?.addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase().trim();
    const filtered = query
      ? posProducts.filter((p) => p.name.toLowerCase().includes(query))
      : posProducts;
    renderProductGrid(filtered);
  });

  document.getElementById("btnCheckout")?.addEventListener("click", completeCheckout);
  document.getElementById("btnClearCart")?.addEventListener("click", clearCart);
}

function renderProductGrid(products) {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="col-span-2 text-center py-12 text-slate-500 text-sm">
        No products in inventory. Add products from the Inventory page.
      </div>
    `;
    return;
  }

  grid.innerHTML = products
    .map((product) => {
      const lowStock = product.stock < 10;
      const stockClass = lowStock
        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
        : "bg-slate-800 text-slate-400 border-slate-700";

      return `
        <button type="button" data-add="${escapeHtml(product.id)}" class="group text-left bg-slate-900/50 border border-slate-800 hover:border-violet-500/40 rounded-2xl p-5 transition-all hover:shadow-lg hover:shadow-violet-500/5 active:scale-[0.98]">
          <div class="flex items-start justify-between gap-2">
            <h4 class="font-bold text-slate-100 group-hover:text-violet-300 transition-colors">${escapeHtml(product.name)}</h4>
            <span class="text-[10px] uppercase tracking-wider text-slate-500 shrink-0">${escapeHtml(product.category)}</span>
          </div>
          <p class="text-2xl font-extrabold text-white mt-3">$${product.sellingPrice.toFixed(2)}</p>
          <span class="inline-block mt-3 px-2.5 py-1 rounded-full text-xs font-bold border ${stockClass}">${product.stock} in stock</span>
        </button>
      `;
    })
    .join("");

  grid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.dataset.add));
  });
}

function addToCart(productId) {
  const product = posProducts.find((p) => p.id === productId);
  if (!product) return;

  if (product.stock <= 0) {
    alert(`${product.name} is out of stock.`);
    return;
  }

  const existing = posCart.find((item) => item.id === productId);
  if (existing) {
    if (existing.qty >= product.stock) {
      alert(`Only ${product.stock} units of ${product.name} available.`);
      return;
    }
    existing.qty += 1;
  } else {
    posCart.push({
      id: product.id,
      name: product.name,
      price: product.sellingPrice,
      qty: 1,
    });
  }

  updateCartUI();
}

function removeFromCart(productId) {
  posCart = posCart.filter((item) => item.id !== productId);
  updateCartUI();
}

function changeQty(productId, delta) {
  const item = posCart.find((i) => i.id === productId);
  const product = posProducts.find((p) => p.id === productId);
  if (!item || !product) return;

  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }
  if (item.qty > product.stock) {
    item.qty = product.stock;
    alert(`Maximum available stock: ${product.stock}`);
  }
  updateCartUI();
}

function clearCart() {
  posCart = [];
  updateCartUI();
}

function getCartTotals() {
  const subtotal = posCart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;
  return { subtotal, vat, total };
}

function updateCartUI() {
  const cartList = document.getElementById("cartList");
  const subtotalEl = document.getElementById("cartSubtotal");
  const vatEl = document.getElementById("cartVat");
  const totalEl = document.getElementById("cartTotal");
  const itemCountEl = document.getElementById("cartItemCount");

  if (!cartList) return;

  if (posCart.length === 0) {
    cartList.innerHTML = `
      <div class="flex flex-col items-center justify-center py-12 text-slate-500 text-sm">
        <svg class="h-10 w-10 text-slate-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        Cart is empty. Click a product to add.
      </div>
    `;
  } else {
    cartList.innerHTML = posCart
      .map(
        (item) => `
      <div class="flex items-center gap-3 py-3 border-b border-slate-800/60">
        <div class="flex-1 min-w-0">
          <p class="font-semibold text-slate-100 text-sm truncate">${escapeHtml(item.name)}</p>
          <p class="text-xs text-slate-500">$${item.price.toFixed(2)} each</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" data-qty-minus="${escapeHtml(item.id)}" class="h-7 w-7 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors">−</button>
          <span class="w-6 text-center text-sm font-bold">${item.qty}</span>
          <button type="button" data-qty-plus="${escapeHtml(item.id)}" class="h-7 w-7 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition-colors">+</button>
        </div>
        <p class="w-16 text-right font-mono text-sm text-slate-100">$${(item.price * item.qty).toFixed(2)}</p>
        <button type="button" data-remove="${escapeHtml(item.id)}" class="text-rose-400 hover:text-rose-300 text-xs font-bold">✕</button>
      </div>
    `
      )
      .join("");

    cartList.querySelectorAll("[data-qty-minus]").forEach((btn) => {
      btn.addEventListener("click", () => changeQty(btn.dataset.qtyMinus, -1));
    });
    cartList.querySelectorAll("[data-qty-plus]").forEach((btn) => {
      btn.addEventListener("click", () => changeQty(btn.dataset.qtyPlus, 1));
    });
    cartList.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", () => removeFromCart(btn.dataset.remove));
    });
  }

  const { subtotal, vat, total } = getCartTotals();
  const itemCount = posCart.reduce((sum, item) => sum + item.qty, 0);

  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (vatEl) vatEl.textContent = `$${vat.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
  if (itemCountEl) itemCountEl.textContent = `${itemCount} item${itemCount !== 1 ? "s" : ""}`;
}

async function completeCheckout() {
  if (posCart.length === 0) {
    alert("Your cart is empty. Add products before checkout.");
    return;
  }

  const payment = document.getElementById("paymentMethod").value;
  const session = SmartBizStorage.getSession();
  const { subtotal, vat, total } = getCartTotals();
  const checkoutBtn = document.getElementById("btnCheckout");
  const now = new Date();
  const cartSnapshot = [...posCart];

  checkoutBtn.disabled = true;
  checkoutBtn.textContent = "Processing...";

  try {
    const response = await fetch(`${API_BASE}/api/sales/checkout`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        total_amount: total,
        payment_method: payment,
        items: posCart.map((item) => ({
          product_id: item.id,
          quantity: item.qty,
        })),
      }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `Checkout failed (${response.status})`);
    }

    const result = await response.json();
    const sale = result.sale || {};
    const invoiceId = sale.id
      ? `INV-${String(sale.id).slice(0, 8).toUpperCase()}`
      : `INV-${Date.now()}`;

    SmartBizStorage.addSale({
      invoice: invoiceId,
      customer: "Walk-in Customer",
      items: cartSnapshot.reduce((sum, item) => sum + item.qty, 0),
      total,
      payment,
      status: "Completed",
      time: "Just now",
      createdAt: now.toISOString(),
      lineItems: cartSnapshot.map((item) => ({
        name: item.name,
        qty: item.qty,
        price: item.price,
        lineTotal: item.price * item.qty,
      })),
    });

    generateReceiptPdf({
      shopName: session.shop || localStorage.getItem("sb_shop") || "SmartBiz Store",
      invoiceId,
      date: now,
      payment,
      items: cartSnapshot,
      subtotal,
      vat,
      total,
    });

    clearCart();
    await loadProducts();
  } catch (error) {
    console.error("[POS] Checkout failed:", error);
    alert(error.message || "Checkout failed. Please try again.");
  } finally {
    checkoutBtn.disabled = false;
    checkoutBtn.textContent = "Complete Checkout & Print Receipt";
  }
}

function generateReceiptPdf({ shopName, invoiceId, date, payment, items, subtotal, vat, total }) {
  if (!window.jspdf) {
    alert("PDF library failed to load. Please refresh the page.");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: [80, 200] });

  let y = 10;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(shopName, 40, y, { align: "center" });
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("SmartBiz POS — Retail Receipt", 40, y, { align: "center" });
  y += 5;
  doc.text(`Invoice: ${invoiceId}`, 40, y, { align: "center" });
  y += 4;
  doc.text(`Date: ${date.toLocaleString()}`, 40, y, { align: "center" });
  y += 4;
  doc.text(`Payment: ${payment}`, 40, y, { align: "center" });
  y += 6;

  doc.setDrawColor(180);
  doc.line(5, y, 75, y);
  y += 4;

  const tableBody = items.map((item) => [
    item.name,
    String(item.qty),
    `$${item.price.toFixed(2)}`,
    `$${(item.price * item.qty).toFixed(2)}`,
  ]);

  doc.autoTable({
    startY: y,
    head: [["Item", "Qty", "Price", "Total"]],
    body: tableBody,
    theme: "plain",
    styles: { fontSize: 7, cellPadding: 1.5 },
    headStyles: { fontStyle: "bold", fillColor: [30, 41, 59] },
    margin: { left: 5, right: 5 },
    tableWidth: 70,
  });

  y = doc.lastAutoTable.finalY + 6;

  doc.setFontSize(8);
  doc.text(`Subtotal: $${subtotal.toFixed(2)}`, 5, y);
  y += 4;
  doc.text(`VAT (15%): $${vat.toFixed(2)}`, 5, y);
  y += 4;
  doc.setFont("helvetica", "bold");
  doc.text(`Grand Total: $${total.toFixed(2)}`, 5, y);
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text("Thank you for shopping with Hafizur Rahman", 40, y, { align: "center" });
  y += 4;
  doc.text("Powered by SmartBiz POS", 40, y, { align: "center" });

  doc.save(`${invoiceId}-receipt.pdf`);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
