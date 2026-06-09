/**
 * SmartBiz POS - Inventory CRUD (Express API + Supabase)
 */

const API_BASE = "http://localhost:5000";
let inventoryProducts = [];

document.addEventListener("DOMContentLoaded", async () => {
  if (!window.SmartBizStorage?.requireAuth()) return;

  SmartBizStorage.bindShellUI();
  bindInventoryEvents();

  try {
    await loadProducts();
  } catch (error) {
    console.error("[Inventory] Load failed:", error);
    showTableError(error.message);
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
    category: product.category || "General",
    description: product.description || "",
  };
}

function toApiPayload(product) {
  return {
    name: product.name,
    barcode: product.barcode || null,
    buying_cost: product.buyingCost,
    price: product.sellingPrice,
    stock: product.stock,
    low_stock_trigger: product.lowStockTrigger ?? 5,
    description: product.description || "",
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
  inventoryProducts = Array.isArray(data) ? data.map(normalizeProduct) : [];
  renderInventoryTable(inventoryProducts);
}

function bindInventoryEvents() {
  document.getElementById("searchBar")?.addEventListener("input", filterInventory);
  document.getElementById("productForm")?.addEventListener("submit", saveInventoryProduct);
  document.getElementById("productModal")?.addEventListener("click", (e) => {
    if (e.target.id === "productModal") closeProductModal();
  });
}

function renderInventoryTable(list) {
  const tbody = document.getElementById("productTableBody");
  if (!tbody) return;

  if (list.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="px-6 py-12 text-center text-slate-500">
          No products found. Click "Add New Product" to build your catalog.
        </td>
      </tr>
    `;
    SmartBizStorage.applyRoleRestrictions();
    return;
  }

  tbody.innerHTML = list
    .map((product) => {
      const isLow = product.stock < product.lowStockTrigger;
      const stockClass = isLow
        ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

      return `
        <tr class="hover:bg-slate-900/30 transition-colors border-b border-slate-800/40">
          <td class="px-6 py-4 font-semibold text-slate-100">${escapeHtml(product.name)}</td>
          <td class="px-6 py-4 text-slate-400 font-mono text-xs">${escapeHtml(product.barcode || "N/A")}</td>
          <td class="px-6 py-4 text-right text-slate-300 font-mono" data-owner-only>$${product.buyingCost.toFixed(2)}</td>
          <td class="px-6 py-4 text-right text-slate-100 font-mono">$${product.sellingPrice.toFixed(2)}</td>
          <td class="px-6 py-4 text-center">
            <span class="px-3 py-1 rounded-full text-xs font-bold border ${stockClass}">${product.stock}</span>
          </td>
          <td class="px-6 py-4 text-center">
            <div class="flex items-center justify-center gap-3">
              <button type="button" data-edit="${escapeHtml(product.id)}" class="text-xs font-bold text-violet-400 hover:text-violet-300 px-2.5 py-1 rounded-lg hover:bg-violet-500/10 transition-colors">Edit</button>
              <button type="button" data-delete="${escapeHtml(product.id)}" data-owner-only class="text-xs font-bold text-rose-400 hover:text-rose-300 px-2.5 py-1 rounded-lg hover:bg-rose-500/10 transition-colors">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const product = inventoryProducts.find((p) => p.id === btn.dataset.edit);
      if (product) openProductModal("edit", product);
    });
  });

  tbody.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => deleteInventoryProduct(btn.dataset.delete));
  });

  SmartBizStorage.applyRoleRestrictions();
}

function filterInventory() {
  const query = document.getElementById("searchBar").value.toLowerCase().trim();
  if (!query) {
    renderInventoryTable(inventoryProducts);
    return;
  }

  const filtered = inventoryProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(query) ||
      (p.barcode && p.barcode.toLowerCase().includes(query))
  );
  renderInventoryTable(filtered);
}

function openProductModal(mode = "add", product = null) {
  const modal = document.getElementById("productModal");
  const card = document.getElementById("productModalCard");
  const form = document.getElementById("productForm");
  const title = document.getElementById("modalTitle");
  const submitBtn = document.getElementById("btn-form-submit");
  const costFieldWrap = document.getElementById("form-cost-wrap");

  form.reset();
  document.getElementById("form-product-id").value = "";

  if (mode === "edit" && product) {
    title.textContent = "Edit Product";
    submitBtn.textContent = "Save Changes";
    document.getElementById("form-product-id").value = product.id;
    document.getElementById("form-name").value = product.name;
    document.getElementById("form-barcode").value = product.barcode || "";
    document.getElementById("form-cost").value = product.buyingCost;
    document.getElementById("form-price").value = product.sellingPrice;
    document.getElementById("form-stock").value = product.stock;
  } else {
    title.textContent = "Add New Product";
    submitBtn.textContent = "Create Product";
  }

  if (costFieldWrap) {
    if (SmartBizStorage.isStaff()) {
      costFieldWrap.classList.add("hidden");
      document.getElementById("form-cost").removeAttribute("required");
    } else {
      costFieldWrap.classList.remove("hidden");
      document.getElementById("form-cost").setAttribute("required", "required");
    }
  }

  modal.classList.remove("hidden");
  requestAnimationFrame(() => {
    card.classList.remove("scale-95", "opacity-0");
    card.classList.add("scale-100", "opacity-100");
  });
}

function closeProductModal() {
  const modal = document.getElementById("productModal");
  const card = document.getElementById("productModalCard");
  card.classList.remove("scale-100", "opacity-100");
  card.classList.add("scale-95", "opacity-0");
  setTimeout(() => modal.classList.add("hidden"), 200);
}

async function saveInventoryProduct(event) {
  event.preventDefault();

  const id = document.getElementById("form-product-id").value;
  const existing = id ? inventoryProducts.find((p) => p.id === id) : null;
  const submitBtn = document.getElementById("btn-form-submit");

  const product = {
    name: document.getElementById("form-name").value.trim(),
    barcode: document.getElementById("form-barcode").value.trim(),
    buyingCost: SmartBizStorage.isStaff()
      ? existing?.buyingCost || 0
      : parseFloat(document.getElementById("form-cost").value) || 0,
    sellingPrice: parseFloat(document.getElementById("form-price").value) || 0,
    stock: parseInt(document.getElementById("form-stock").value, 10) || 0,
    lowStockTrigger: existing?.lowStockTrigger ?? 5,
    description: existing?.description || "",
  };

  if (!product.name) {
    alert("Product name is required.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Saving...";

  try {
    const url = id ? `${API_BASE}/api/products/${id}` : `${API_BASE}/api/products`;
    const method = id ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify(toApiPayload(product)),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `Save failed (${response.status})`);
    }

    await loadProducts();
    closeProductModal();
  } catch (error) {
    console.error("[Inventory] Save failed:", error);
    alert(error.message || "Failed to save product.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = id ? "Save Changes" : "Create Product";
  }
}

async function deleteInventoryProduct(id) {
  if (SmartBizStorage.isStaff()) {
    alert("Staff accounts cannot delete products.");
    return;
  }

  const product = inventoryProducts.find((p) => p.id === id);
  if (!product) return;

  const confirmed = confirm(`Delete "${product.name}" from inventory?`);
  if (!confirmed) return;

  try {
    const response = await fetch(`${API_BASE}/api/products/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `Delete failed (${response.status})`);
    }

    await loadProducts();
  } catch (error) {
    console.error("[Inventory] Delete failed:", error);
    alert(error.message || "Failed to delete product.");
  }
}

function showTableError(message) {
  const tbody = document.getElementById("productTableBody");
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td colspan="6" class="px-6 py-12 text-center text-rose-400 font-semibold">
        ${escapeHtml(message)}. Ensure the backend is running on port 5000.
      </td>
    </tr>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

window.openProductModal = openProductModal;
window.closeProductModal = closeProductModal;
