"use strict";

const copy = {
  skip: ["Skip to content", "মূল অংশে যান"], workspace: ["Workspace", "কর্মক্ষেত্র"],
  store: ["Greenway Grocery", "গ্রিনওয়ে গ্রোসারি"], location: ["Dhaka · Main counter", "ঢাকা · প্রধান কাউন্টার"],
  preview: ["Design preview", "ডিজাইন প্রিভিউ"], previewRole: ["Preview role", "প্রিভিউ ভূমিকা"],
  owner: ["Owner", "মালিক"], cashier: ["Cashier", "ক্যাশিয়ার"],
  ownerName: ["Sadia Rahman", "সাদিয়া রহমান"], cashierName: ["Rafi Hasan", "রাফি হাসান"],
  dark: ["Use dark theme", "গাঢ় থিম চালু করুন"], light: ["Use light theme", "হালকা থিম চালু করুন"],
  dashboard: ["Overview", "সারসংক্ষেপ"], pos: ["Point of sale", "বিক্রয় কাউন্টার"],
  products: ["Products", "পণ্য"], inventory: ["Inventory", "স্টক"], receipts: ["Receipts", "রসিদ"],
  settings: ["Settings", "সেটিংস"], signIn: ["Sign in", "সাইন ইন"],
  subtitle: ["Sell products and accept cash at the counter.", "কাউন্টারে পণ্য বিক্রি করুন ও নগদ নিন।"],
  search: ["Search by product, SKU or barcode", "পণ্য, SKU বা বারকোড দিয়ে খুঁজুন"],
  category: ["Product categories", "পণ্যের বিভাগ"], all: ["All items", "সব পণ্য"],
  dairy: ["Dairy & eggs", "দুধ ও ডিম"], bakery: ["Bakery", "বেকারি"], produce: ["Produce", "ফল"],
  pantry: ["Pantry", "মুদি পণ্য"], drinks: ["Drinks", "পানীয়"],
  productCount: ["{0} products", "{0}টি পণ্য"], addNamed: ["Add {0}", "{0} যোগ করুন"],
  unavailable: ["Out of stock", "স্টক নেই"], stockLimit: ["Only {0} available", "মাত্র {0}টি আছে"],
  noMatches: ["No matching products", "মেলানো পণ্য নেই"], trySearch: ["Try a different name, SKU or barcode.", "অন্য নাম, SKU বা বারকোড দিয়ে খুঁজুন।"],
  currentSale: ["Current sale", "চলতি বিক্রি"], itemCount: ["{0} items", "{0}টি আইটেম"],
  clear: ["Clear all", "সব মুছুন"], emptyCart: ["Your cart is empty", "কার্ট খালি"],
  addToCart: ["Choose a product to add it to the sale.", "বিক্রিতে যোগ করতে একটি পণ্য বেছে নিন।"],
  decrease: ["Decrease {0} quantity", "{0}-এর পরিমাণ কমান"], increase: ["Increase {0} quantity", "{0}-এর পরিমাণ বাড়ান"],
  perUnit: ["{0} each", "প্রতি ইউনিট {0}"], added: ["{0} added to cart", "{0} কার্টে যোগ হয়েছে"],
  cartCleared: ["Cart cleared", "কার্ট খালি হয়েছে"], removed: ["{0} removed from cart", "{0} কার্ট থেকে সরানো হয়েছে"],
  quantityUpdated: ["{0} quantity is now {1}", "{0}-এর পরিমাণ এখন {1}"],
  subtotal: ["Subtotal", "সাবটোটাল"], vat: ["VAT", "ভ্যাট"], total: ["Total", "মোট"],
  cashPayment: ["Take cash payment", "নগদ নিন"], viewOrder: ["View order", "অর্ডার দেখুন"],
  vatRequired: ["The Owner must set VAT before checkout.", "বিক্রির আগে মালিককে ভ্যাট সেট করতে হবে।"],
  vatRate: ["VAT rate", "ভ্যাটের হার"], vatMode: ["VAT mode", "ভ্যাটের ধরন"],
  unconfigured: ["Choose VAT mode", "ভ্যাটের ধরন বেছে নিন"], enabled: ["Add VAT to prices", "মূল্যের সঙ্গে ভ্যাট যোগ করুন"],
  disabled: ["VAT disabled", "ভ্যাট বন্ধ"], vatSettings: ["Shop VAT", "দোকানের ভ্যাট"],
  cashReceived: ["Cash received", "নেওয়া নগদ"], exactAmount: ["Use exact amount", "সমান নগদ নিন"],
  change: ["Change", "ফেরত"], amountDue: ["Amount due", "দিতে হবে"], complete: ["Complete sale", "বিক্রি সম্পন্ন করুন"],
  invalidCash: ["Enter at least the total amount.", "অন্তত মোট টাকার সমান নগদ লিখুন।"],
  completeHeading: ["Sample sale complete", "নমুনা বিক্রি সম্পন্ন"], print: ["Print receipt", "রসিদ প্রিন্ট"],
  newSale: ["New sale", "নতুন বিক্রি"], sampleReceipt: ["Sample receipt", "নমুনা রসিদ"], invoice: ["Invoice", "ইনভয়েস"],
  close: ["Close", "বন্ধ করুন"], cancel: ["Cancel", "বাতিল"], save: ["Save", "সংরক্ষণ"],
  salesTotal: ["Sales total", "মোট বিক্রি"], invoiceCount: ["Invoices", "ইনভয়েস"], lowStock: ["Low stock", "কম স্টক"],
  lowStockEmpty: ["No low-stock alerts", "কম স্টকের সতর্কতা নেই"],
  period: ["Sales period", "বিক্রির সময়কাল"], today: ["Today", "আজ"], yesterday: ["Yesterday", "গতকাল"], allSales: ["All preview sales", "সব নমুনা বিক্রি"],
  product: ["Product", "পণ্য"], sku: ["SKU", "SKU"], barcode: ["Barcode", "বারকোড"], cost: ["Unit cost", "একক খরচ"],
  price: ["Sale price", "বিক্রয়মূল্য"], unit: ["Pack size", "প্যাকের মাপ"], available: ["Available", "স্টকে আছে"],
  threshold: ["Low-stock threshold", "কম স্টকের সীমা"], status: ["Status", "অবস্থা"], active: ["Active", "সক্রিয়"], archived: ["Archived", "আর্কাইভ করা"],
  addProduct: ["Add product", "পণ্য যোগ করুন"], edit: ["Edit", "সম্পাদনা"], archive: ["Archive", "আর্কাইভ করুন"], restore: ["Restore", "ফিরিয়ে আনুন"],
  adjust: ["Adjust stock", "স্টক সমন্বয়"], adjustment: ["Quantity change", "পরিমাণের পরিবর্তন"],
  reason: ["Reason", "কারণ"], stockUpdated: ["Stock updated in preview", "প্রিভিউতে স্টক আপডেট হয়েছে"],
  stockHistory: ["Stock movements", "স্টক পরিবর্তন"], noStockHistory: ["No stock movements yet", "স্টক পরিবর্তনের রেকর্ড নেই"],
  invalidStock: ["Use a whole, nonzero quantity and keep stock at zero or above.", "শূন্য ছাড়া পূর্ণসংখ্যা লিখুন এবং স্টক শূন্যের নিচে নামাবেন না।"],
  duplicateCode: ["This SKU or barcode already exists.", "এই SKU বা বারকোড আগে থেকেই আছে।"],
  productSaved: ["Product saved in preview", "প্রিভিউতে পণ্য সংরক্ষণ হয়েছে"],
  noReceipts: ["No receipts yet", "এখনো কোনো রসিদ নেই"], viewReceipt: ["View receipt", "রসিদ দেখুন"],
  time: ["Time", "সময়"], actions: ["Actions", "অ্যাকশন"], staff: ["Cashier invitations", "ক্যাশিয়ার আমন্ত্রণ"],
  email: ["Email address", "ইমেইল ঠিকানা"], password: ["Password", "পাসওয়ার্ড"],
  invite: ["Preview invitation", "আমন্ত্রণের প্রিভিউ"], invitationCreated: ["Sample invitation created", "নমুনা আমন্ত্রণ তৈরি হয়েছে"],
  revoke: ["Revoke", "বাতিল করুন"], revokeStatus: ["Sample invitation revoked", "নমুনা আমন্ত্রণ বাতিল হয়েছে"],
  saved: ["Preview settings saved", "প্রিভিউ সেটিংস সংরক্ষণ হয়েছে"],
  createAccount: ["Create account", "অ্যাকাউন্ট তৈরি"], forgot: ["Reset password", "পাসওয়ার্ড রিসেট"], verify: ["Verify email", "ইমেইল যাচাই"],
  google: ["Continue with Google", "Google দিয়ে এগিয়ে যান"], authNote: ["Use the sample fields to preview account screens.", "অ্যাকাউন্টের স্ক্রিন দেখতে নমুনা তথ্য ব্যবহার করুন।"],
  requestReset: ["Preview reset link", "রিসেট লিংকের প্রিভিউ"], resetSent: ["Sample reset confirmation displayed.", "নমুনা রিসেট নিশ্চিতকরণ দেখানো হয়েছে।"],
  verifyPrompt: ["Open the verification link in your email.", "ইমেইলে পাওয়া যাচাইয়ের লিংক খুলুন।"],
  verifyButton: ["Preview verified account", "যাচাই করা অ্যাকাউন্টের প্রিভিউ"],
  checkoutReason: ["Sample cash sale", "নমুনা নগদ বিক্রি"], displayDate: ["Date and time (Dhaka)", "তারিখ ও সময় (ঢাকা)"],
};

const catalog = [
  { id: 1, name: "Whole Milk", bn: "খাঁটি দুধ", category: "dairy", unit: "1 L", bnUnit: "১ লিটার", sku: "MIL-001", barcode: "100001", price: 9500, cost: 7900, stock: 28, threshold: 6, photo: "milk", color: "#e8edf1" },
  { id: 2, name: "Sliced Bread", bn: "স্লাইস পাউরুটি", category: "bakery", unit: "400 g", bnUnit: "৪০০ গ্রাম", sku: "BRD-001", barcode: "100002", price: 6500, cost: 5000, stock: 16, threshold: 4, photo: "bread", color: "#f2e9db" },
  { id: 3, name: "Banana Bunch", bn: "কলা", category: "produce", unit: "6 pcs", bnUnit: "৬টি", sku: "BAN-001", barcode: "100003", price: 8000, cost: 6200, stock: 14, threshold: 4, photo: "bananas", color: "#f4efd8" },
  { id: 4, name: "Basmati Rice", bn: "বাসমতি চাল", category: "pantry", unit: "1 kg", bnUnit: "১ কেজি", sku: "RCE-001", barcode: "100004", price: 19000, cost: 15800, stock: 26, threshold: 5, photo: "rice", color: "#ede9e3" },
  { id: 5, name: "Orange Juice", bn: "কমলার জুস", category: "drinks", unit: "500 ml", bnUnit: "৫০০ মি.লি.", sku: "JCE-001", barcode: "100005", price: 12000, cost: 9500, stock: 4, threshold: 5, photo: "juice", color: "#f8ebde" },
  { id: 6, name: "Brown Eggs", bn: "বাদামি ডিম", category: "dairy", unit: "6 pcs", bnUnit: "৬টি", sku: "EGG-001", barcode: "100006", price: 9000, cost: 7400, stock: 12, threshold: 4, photo: "eggs", color: "#eee8df" },
  { id: 7, name: "Sparkling Water", bn: "স্পার্কলিং পানি", category: "drinks", unit: "330 ml", bnUnit: "৩৩০ মি.লি.", sku: "WTR-001", barcode: "100007", price: 5500, cost: 4200, stock: 21, threshold: 4, photo: "water", color: "#e6efe8" },
  { id: 8, name: "Roasted Coffee", bn: "ভাজা কফি", category: "pantry", unit: "250 g", bnUnit: "২৫০ গ্রাম", sku: "COF-001", barcode: "100008", price: 38500, cost: 29500, stock: 8, threshold: 3, photo: "coffee", color: "#ede6de" },
];

const categories = ["all", "dairy", "bakery", "produce", "pantry", "drinks"];
const ownerRoutes = new Set(["dashboard", "products", "inventory", "settings"]);
const authRoutes = new Set(["sign-in", "register", "reset", "verify"]);
const navRoutes = [["dashboard", "grid"], ["pos", "bag"], ["products", "box"], ["inventory", "stock"], ["receipts", "receipt"], ["settings", "settings"]];
const state = {
  lang: "en", theme: "light", role: "owner", route: "pos", category: "all", query: "",
  cart: new Map([[1, 1], [2, 2]]), receipts: [], movements: [], invitations: [],
  vatMode: "enabled", vatRate: 5, period: "today", dialog: null, dialogReturn: null,
};

const workspace = document.querySelector("#workspace");
const dialog = document.querySelector("#dialog");
const dialogContent = document.querySelector("#dialog-content");
const announcer = document.querySelector("#announcement");
const printContent = document.querySelector("#print-content");

function t(key, ...values) {
  return copy[key][state.lang === "bn" ? 1 : 0].replace(/\{(\d+)\}/g, (_, index) => values[index]);
}

function safe(value) {
  return String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function locale() { return state.lang === "bn" ? "bn-BD" : "en-BD"; }
function money(cents) { return new Intl.NumberFormat(locale(), { style: "currency", currency: "BDT", currencyDisplay: "narrowSymbol" }).format(cents / 100); }
function number(value) { return new Intl.NumberFormat(locale()).format(value); }
function time(value) { return new Intl.DateTimeFormat(locale(), { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" }).format(value); }
function calendarDay(value) { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", dateStyle: "short" }).format(value); }
function name(product) { return state.lang === "bn" ? product.bn : product.name; }
function unit(product) { return state.lang === "bn" ? product.bnUnit : product.unit; }
function productById(id) { return catalog.find(product => product.id === Number(id)); }
function icon(type) { return `<span class="icon icon-${type}" aria-hidden="true"></span>`; }
function announce(message) { announcer.textContent = message; }

function photo(product, className) {
  if (!product.photo) return `<span class="${className}" aria-hidden="true"></span>`;
  return `<img class="${className}" src="images/${product.photo}.jpg" alt="" style="--image-bg:${product.color}">`;
}

function heading(key, subtitle = "", action = "") {
  return `<div class="page-heading"><div><h1 tabindex="-1">${t(key)}</h1>${subtitle ? `<p class="subtitle">${subtitle}</p>` : ""}</div>${action}</div>`;
}

function empty(key, detail = "") {
  return `<div class="empty"><strong>${t(key)}</strong>${detail ? `<span>${t(detail)}</span>` : ""}</div>`;
}

function renderHeader() {
  const textById = {
    "skip-link": "skip", "store-name": "store", "store-location": "location", "preview-label": "preview",
    "role-legend": "previewRole", "owner-label": "owner", "cashier-label": "cashier",
    "profile-name": state.role === "owner" ? "ownerName" : "cashierName", "profile-role": state.role,
  };
  for (const [id, key] of Object.entries(textById)) document.getElementById(id).textContent = t(key);
  document.querySelector(".avatar").textContent = state.role === "owner" ? "SR" : "RH";
  document.querySelector(`#role-${state.role}`).checked = true;
  const navigation = document.querySelector("#navigation");
  navigation.setAttribute("aria-label", t("workspace"));
  navigation.innerHTML = `<div class="nav-items">${navRoutes.filter(([route]) => state.role === "owner" || !ownerRoutes.has(route)).map(([route, mark]) =>
    `<a class="nav-link" href="#${route}"${route === state.route ? ' aria-current="page"' : ""}>${icon(mark)}${t(route)}</a>`).join("")}</div>`;
  const language = document.querySelector("#language-button");
  language.textContent = state.lang === "en" ? "বাং" : "EN";
  language.lang = state.lang === "en" ? "bn" : "en";
  language.setAttribute("aria-label", state.lang === "en" ? "Switch to Bangla" : "ইংরেজিতে দেখুন");
  const theme = document.querySelector("#theme-button");
  theme.setAttribute("aria-label", t(state.theme === "light" ? "dark" : "light"));
  theme.setAttribute("aria-pressed", String(state.theme === "dark"));
  theme.innerHTML = state.theme === "light" ? icon("moon") : '<span aria-hidden="true">☀</span>';
  document.documentElement.lang = state.lang;
  document.documentElement.dataset.theme = state.theme;
}

function matches(product, query) {
  return [product.name, product.bn, product.sku, product.barcode].some(value => value.toLowerCase().includes(query));
}

function visibleProducts() {
  const query = state.query.trim().toLowerCase();
  return catalog.filter(product => !product.archived && (state.category === "all" || product.category === state.category) && matches(product, query));
}

function updateCatalog() {
  const products = visibleProducts();
  document.querySelector("#catalog-count").textContent = t("productCount", number(products.length));
  const grid = document.querySelector("#product-grid");
  grid.classList.toggle("product-grid", products.length > 0);
  grid.innerHTML = products.length ? products.map(product => `
    <button type="button" class="product" data-action="add" data-id="${product.id}" aria-label="${safe(t("addNamed", name(product)))}" ${product.stock === 0 ? "disabled" : ""}>
      ${photo(product, "product-image")}
      <span class="product-content">
        <strong class="product-name">${safe(name(product))}</strong>
        <span class="product-unit">${product.stock ? safe(unit(product)) : t("unavailable")}</span>
        <span class="product-footer"><strong class="product-price">${money(product.price)}</strong><span class="add-mark" aria-hidden="true">+</span></span>
      </span>
    </button>`).join("") : empty("noMatches", "trySearch");
}

function cartLines() {
  return Array.from(state.cart, ([id, quantity]) => {
    const product = productById(id);
    const subtotal = product.price * quantity;
    const vat = state.vatMode === "enabled" ? Math.floor((subtotal * Math.round(state.vatRate * 10000) + 500000) / 1000000) : 0;
    return { product, quantity, subtotal, vat };
  });
}

function orderAmounts(lines) {
  let subtotal = 0;
  let vat = 0;
  for (const line of lines) {
    subtotal += line.subtotal;
    vat += line.vat;
  }
  return { subtotal, vat, total: subtotal + vat };
}

function totalsMarkup(amounts, vatLabel = t("vat")) {
  return `<dl class="totals">
    <div><dt>${t("subtotal")}</dt><dd>${money(amounts.subtotal)}</dd></div>
    <div><dt>${vatLabel}</dt><dd>${money(amounts.vat)}</dd></div>
    <div class="total"><dt>${t("total")}</dt><dd>${money(amounts.total)}</dd></div>
  </dl>`;
}

function renderCart(preserveFocus = false) {
  const focusedAction = document.activeElement?.dataset.action;
  const focusedId = document.activeElement?.dataset.id;
  const lines = cartLines();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const amounts = orderAmounts(lines);
  const vatLabel = state.vatMode === "enabled" ? `${t("vat")} (${number(state.vatRate)}%)` : t("vat");
  const panel = document.querySelector("#cart");
  panel.innerHTML = `<div class="cart-head"><div><h2 id="cart-title">${t("currentSale")}</h2><small class="item-count">${t("itemCount", number(count))}</small></div>
    <button type="button" class="text-button clear-cart" data-action="clear" ${count ? "" : "disabled"}>${t("clear")}</button></div>
    <div class="cart-lines">${lines.length ? lines.map(({ product, quantity, subtotal }) => `
      <div class="cart-line">${photo(product, "mini-image")}<div>
        <strong class="line-name">${safe(name(product))}</strong><small class="line-unit">${t("perUnit", money(product.price))}</small>
        <div class="quantity"><button type="button" data-action="minus" data-id="${product.id}" aria-label="${safe(t("decrease", name(product)))}">−</button>
        <span>${number(quantity)}</span><button type="button" data-action="plus" data-id="${product.id}" aria-label="${safe(t("increase", name(product)))}" ${quantity >= product.stock ? "disabled" : ""}>+</button></div>
      </div><strong class="line-price">${money(subtotal)}</strong></div>`).join("") : empty("emptyCart", "addToCart")}</div>
    <div class="cart-bottom">${totalsMarkup(amounts, vatLabel)}${state.vatMode ? "" : `<p class="notice">${t("vatRequired")}</p>`}
      <button type="button" class="primary-button pay-button" data-action="pay" ${count && state.vatMode ? "" : "disabled"}><span>${t("cashPayment")}</span><span aria-hidden="true">→</span></button>
    </div>`;
  if (preserveFocus && ["minus", "plus", "clear"].includes(focusedAction)) {
    const replacement = Array.from(panel.querySelectorAll("button")).find(button => button.dataset.action === focusedAction && button.dataset.id === focusedId);
    const previousLine = panel.querySelector('[data-action="minus"]');
    if (replacement && !replacement.disabled) replacement.focus();
    else if (previousLine) previousLine.focus();
    else document.querySelector("#search").focus();
  }
}

function renderPOS() {
  workspace.innerHTML = `${heading("pos", t("subtitle"), `<button type="button" class="text-button head-link" data-action="jump-cart">${t("viewOrder")} ↓</button>`)}
    <div class="pos-layout"><section aria-labelledby="products-title">
      <label class="search-box" for="search">${icon("search")}<span class="sr-only">${t("search")}</span>
        <input id="search" type="search" placeholder="${t("search")}" value="${safe(state.query)}" autocomplete="off"><kbd aria-hidden="true">/</kbd>
      </label>
      <div class="categories" role="group" aria-label="${t("category")}">${categories.map(category => `<button type="button" class="category" data-action="category" data-category="${category}" aria-pressed="${state.category === category}">${t(category)}</button>`).join("")}</div>
      <div class="catalog-heading"><h2 id="products-title">${t("products")}</h2><span class="catalog-count" id="catalog-count" aria-live="polite"></span></div>
      <div id="product-grid"></div>
    </section><aside id="cart" class="cart" aria-labelledby="cart-title" tabindex="-1"></aside></div>`;
  updateCatalog();
  renderCart();
}

function dataTable(title, columns, rows, emptyKey, showTitle = true) {
  return `<section class="panel" aria-label="${t(title)}">${showTitle ? `<div class="panel-heading"><h2>${t(title)}</h2></div>` : ""}
    ${rows.length ? `<div class="table-scroll" tabindex="0" role="region" aria-label="${t(title)}"><table><thead><tr>${columns.map(column => `<th scope="col">${t(column)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>` : `<div class="padded-empty">${empty(emptyKey)}</div>`}</section>`;
}

function lowStock() { return catalog.filter(product => !product.archived && product.stock <= product.threshold); }

function renderDashboard() {
  const now = Date.now();
  const date = calendarDay(state.period === "yesterday" ? now - 86400000 : now);
  const receipts = state.receipts.filter(receipt => state.period === "allSales" || calendarDay(receipt.created) === date);
  const salesTotal = receipts.reduce((sum, receipt) => sum + receipt.amounts.total, 0);
  const low = lowStock();
  const period = `<label class="field"><span>${t("period")}</span><select id="period">${["today", "yesterday", "allSales"].map(key => `<option ${key === state.period ? "selected" : ""} value="${key}">${t(key)}</option>`).join("")}</select></label>`;
  workspace.innerHTML = `${heading("dashboard", "", period)}<div class="metrics">
    <section class="panel metric"><small>${t("salesTotal")}</small><strong>${money(salesTotal)}</strong></section>
    <section class="panel metric"><small>${t("invoiceCount")}</small><strong>${number(receipts.length)}</strong></section>
    <section class="panel metric"><small>${t("lowStock")}</small><strong>${number(low.length)}</strong></section>
  </div>${dataTable("lowStock", ["product", "sku", "available", "threshold"], low.map(product => `<tr><td>${safe(name(product))}</td><td>${safe(product.sku)}</td><td><span class="status-low">${number(product.stock)}</span></td><td>${number(product.threshold)}</td></tr>`), "lowStockEmpty")}`;
}

function renderProducts() {
  const rows = catalog.map(product => `<tr><td><strong>${safe(name(product))}</strong></td><td>${safe(product.sku)}</td><td>${money(product.price)}</td><td>${money(product.cost)}</td>
    <td>${t(product.archived ? "archived" : "active")}</td><td><button class="text-button" type="button" data-action="edit-product" data-id="${product.id}">${t("edit")}</button> <button class="text-button" type="button" data-action="archive" data-id="${product.id}">${t(product.archived ? "restore" : "archive")}</button></td></tr>`);
  workspace.innerHTML = `${heading("products", "", `<button class="primary-button" type="button" data-action="new-product">+ ${t("addProduct")}</button>`)}${dataTable("products", ["product", "sku", "price", "cost", "status", "actions"], rows, "noMatches", false)}`;
}

function renderInventory() {
  const rows = catalog.filter(product => !product.archived).map(product => `<tr><td><strong>${safe(name(product))}</strong></td><td>${safe(product.sku)}</td>
    <td>${product.stock <= product.threshold ? `<span class="status-low">${number(product.stock)}</span>` : number(product.stock)}</td><td>${number(product.threshold)}</td>
    <td><button class="text-button" type="button" data-action="adjust" data-id="${product.id}">${t("adjust")}</button></td></tr>`);
  const history = state.movements.slice().reverse().map(movement => `<tr><td>${safe(name(movement.product))}</td><td>${movement.quantity > 0 ? "+" : ""}${number(movement.quantity)}</td><td>${movement.reasonKey ? t(movement.reasonKey) : safe(movement.reason)}</td><td>${time(movement.created)}</td></tr>`);
  workspace.innerHTML = `${heading("inventory")}<div class="stack">${dataTable("inventory", ["product", "sku", "available", "threshold", "actions"], rows, "noMatches", false)}
    ${dataTable("stockHistory", ["product", "adjustment", "reason", "time"], history, "noStockHistory")}</div>`;
}

function renderReceipts() {
  const receipts = state.receipts.filter(receipt => state.role === "owner" || receipt.role === state.role);
  const rows = receipts.slice().reverse().map(receipt => `<tr><td><strong>${receipt.invoice}</strong></td><td>${time(receipt.created)}</td><td>${money(receipt.amounts.total)}</td>
    <td><button type="button" class="text-button" data-action="receipt" data-id="${receipt.id}">${t("viewReceipt")}</button></td></tr>`);
  workspace.innerHTML = `${heading("receipts")}${dataTable("receipts", ["invoice", "time", "total", "actions"], rows, "noReceipts", false)}`;
}

function field(key, fieldName, attributes, value = "") {
  return `<label class="field"><span>${t(key)}</span><input name="${fieldName}" ${attributes} value="${safe(value)}"></label>`;
}

function renderSettings() {
  const staff = state.invitations.map(invite => `<div class="receipt-line"><span>${safe(invite.email)}</span><button class="text-button" type="button" data-action="revoke" data-id="${invite.id}">${t("revoke")}</button></div>`).join("");
  workspace.innerHTML = `${heading("settings")}<div class="settings-grid">
    <form class="panel settings-card stack" id="vat-form"><h2>${t("vatSettings")}</h2>
      <label class="field"><span>${t("vatMode")}</span><select name="mode"><option value="">${t("unconfigured")}</option>${["enabled", "disabled"].map(key => `<option value="${key}" ${state.vatMode === key ? "selected" : ""}>${t(key)}</option>`).join("")}</select></label>
      ${field("vatRate", "rate", `type="number" min="0" max="100" step="0.0001" ${state.vatMode === "enabled" ? "required" : "disabled"}`, state.vatMode === "enabled" ? state.vatRate : "")}
      <button class="primary-button" type="submit">${t("save")}</button>
    </form><section class="panel settings-card stack"><h2>${t("staff")}</h2>
      <form class="stack" id="invite-form">${field("email", "email", 'type="email" autocomplete="off" required', "cashier@example.test")}<button type="submit" class="secondary-button">${t("invite")}</button></form>${staff}
    </section></div>`;
}

function renderAuth() {
  const route = state.route;
  const title = { "sign-in": "signIn", register: "createAccount", reset: "forgot", verify: "verify" }[route];
  workspace.innerHTML = `<div class="auth-preview">${heading(title, t("authNote"))}<section class="panel auth-card stack">
    ${route === "verify" ? `<p>${t("verifyPrompt")}</p><button type="button" class="primary-button" data-action="auth-preview">${t("verifyButton")}</button>` :
    `<form class="stack" id="auth-form" novalidate>${field("email", "email", 'type="email" autocomplete="off"', "owner@example.test")}
      ${route === "reset" ? "" : field("password", "password", 'type="password" autocomplete="off" placeholder="••••••••"')}
      <button type="submit" class="primary-button">${t(route === "reset" ? "requestReset" : title)}</button>
      <p class="field-status" id="auth-feedback" role="status" hidden></p></form>`}
    ${route === "sign-in" ? `<button type="button" class="secondary-button" data-action="auth-preview">${t("google")}</button>` : ""}
    <div class="auth-links">${route === "sign-in" ? `<a href="#register">${t("createAccount")}</a><a href="#reset">${t("forgot")}</a>` : `<a href="#sign-in">${t("signIn")}</a>`}</div></section></div>`;
}

function render(focusHeading = false) {
  renderHeader();
  const renderers = { pos: renderPOS, dashboard: renderDashboard, products: renderProducts, inventory: renderInventory, receipts: renderReceipts, settings: renderSettings };
  (renderers[state.route] || renderAuth)();
  if (focusHeading) workspace.querySelector("h1").focus({ preventScroll: true });
}

function readRoute(focusHeading = false) {
  const requested = location.hash.slice(1);
  const known = authRoutes.has(requested) || navRoutes.some(([route]) => route === requested);
  state.route = !known || (state.role === "cashier" && ownerRoutes.has(requested)) ? "pos" : requested;
  if (requested && state.route !== requested) history.replaceState(null, "", `#${state.route}`);
  if (dialog.open) dialog.close();
  render(focusHeading);
}

function changeQuantity(id, delta) {
  const product = productById(id);
  if (!product || product.archived) return;
  const current = state.cart.get(product.id) || 0;
  const next = current + delta;
  if (next > product.stock) {
    announce(t("stockLimit", number(product.stock)));
    return;
  }
  if (next <= 0) state.cart.delete(product.id);
  else state.cart.set(product.id, next);
  renderCart(true);
  announce(t(next <= 0 ? "removed" : delta > 0 ? "added" : "quantityUpdated", name(product), number(next)));
}

function openDialog(kind, title, body, id) {
  if (!dialog.open) state.dialogReturn = document.activeElement;
  state.dialog = { kind, id };
  dialogContent.innerHTML = `<div class="dialog-inner stack"><div class="dialog-head"><h2 id="dialog-title" tabindex="-1">${t(title)}</h2>
    <button type="button" class="icon-button dialog-close" data-action="close" aria-label="${t("close")}">×</button></div>${body}</div>`;
  if (!dialog.open) dialog.showModal();
  (dialog.querySelector("[autofocus]") || dialog.querySelector("#dialog-title")).focus();
}

function showPayment() {
  if (!state.cart.size || !state.vatMode) return;
  const amounts = orderAmounts(cartLines());
  openDialog("payment", "cashPayment", `<form class="stack" id="payment-form" novalidate>
    <div class="amount-due"><span>${t("amountDue")}</span><strong>${money(amounts.total)}</strong></div>
    ${field("cashReceived", "cash", 'type="number" min="0" step="0.01" inputmode="decimal" autofocus')}
    <button type="button" class="text-button" data-action="exact">${t("exactAmount")}</button>
    <div class="change-due"><span>${t("change")}</span><strong id="change-amount">${money(0)}</strong></div>
    <p class="field-error" id="payment-error" role="status" hidden>${t("invalidCash")}</p>
    <button type="submit" id="complete-sale" class="primary-button" disabled>${t("complete")}</button>
  </form>`);
}

function cashValue() {
  const input = dialog.querySelector('[name="cash"]');
  if (!input.value || !input.validity.valid) return -1;
  const value = Math.round(Number(input.value) * 100);
  return Number.isSafeInteger(value) ? value : -1;
}

function updatePayment() {
  const total = orderAmounts(cartLines()).total;
  const cash = cashValue();
  const valid = cash >= total;
  dialog.querySelector("#complete-sale").disabled = !valid;
  dialog.querySelector("#change-amount").textContent = money(valid ? cash - total : 0);
  dialog.querySelector("#payment-error").hidden = valid || !dialog.querySelector('[name="cash"]').value;
}

function receiptMarkup(receipt) {
  return `<article class="receipt-paper" aria-label="${t("sampleReceipt")}"><header><strong>${t("store")}</strong><br>${t("sampleReceipt")}<br>${t("invoice")} ${receipt.invoice}<br>${time(receipt.created)}</header>
    <div class="receipt-lines">${receipt.lines.map(line => `<div class="receipt-line"><span>${safe(name(line.product))} × ${number(line.quantity)}</span><span>${money(line.subtotal)}</span></div>`).join("")}</div>
    ${totalsMarkup(receipt.amounts)}<dl class="totals"><div><dt>${t("cashReceived")}</dt><dd>${money(receipt.cash)}</dd></div><div><dt>${t("change")}</dt><dd>${money(receipt.cash - receipt.amounts.total)}</dd></div></dl></article>`;
}

function showReceipt(id, completed = false) {
  const receipt = state.receipts.find(item => item.id === Number(id));
  if (!receipt || (state.role === "cashier" && receipt.role !== state.role)) return;
  openDialog("receipt", completed ? "completeHeading" : "viewReceipt", `${receiptMarkup(receipt)}<div class="dialog-actions">
    <button type="button" class="secondary-button" data-action="print" data-id="${receipt.id}">${t("print")}</button>
    <button type="button" class="primary-button" data-action="close">${t(completed ? "newSale" : "close")}</button></div>`, receipt.id);
}

function completePayment() {
  const lines = cartLines();
  const amounts = orderAmounts(lines);
  const cash = cashValue();
  if (!lines.length || cash < amounts.total || lines.some(line => line.product.stock < line.quantity)) return;
  const id = state.receipts.length + 1;
  const created = Date.now();
  const receipt = { id, invoice: `SAMPLE-${String(id).padStart(3, "0")}`, created, role: state.role, amounts, cash,
    lines: lines.map(line => ({ ...line, product: { ...line.product } })) };
  for (const line of lines) {
    line.product.stock -= line.quantity;
    state.movements.push({ product: line.product, quantity: -line.quantity, created, reasonKey: "checkoutReason" });
  }
  state.receipts.push(receipt);
  state.cart.clear();
  updateCatalog();
  renderCart();
  showReceipt(id, true);
}

function showProductForm(product) {
  openDialog("product", product ? "edit" : "addProduct", `<form id="product-form" class="stack">
    ${field("product", "name", 'required maxlength="70" autofocus', product?.name)}
    <label class="field"><span>${t("category")}</span><select name="category">${categories.slice(1).map(key => `<option value="${key}" ${product?.category === key ? "selected" : ""}>${t(key)}</option>`).join("")}</select></label>
    <div class="form-layout">${field("sku", "sku", 'required maxlength="24"', product?.sku)}${field("barcode", "barcode", 'maxlength="24"', product?.barcode)}
    ${field("price", "price", 'type="number" required min="0" max="999999" step="0.01"', (product?.price || 0) / 100)}
    ${field("cost", "cost", 'type="number" required min="0" max="999999" step="0.01"', (product?.cost || 0) / 100)}
    ${field("unit", "unit", 'required maxlength="24"', product?.unit)}${field("threshold", "threshold", 'type="number" required min="0" max="1000000" step="1"', product?.threshold || 0)}</div>
    <p class="field-error" id="product-error" role="status" hidden></p><button class="primary-button" type="submit">${t("save")}</button></form>`, product?.id);
}

function saveProduct(form) {
  const values = Object.fromEntries(new FormData(form));
  const existing = productById(state.dialog.id);
  const sku = values.sku.trim();
  const barcode = values.barcode.trim();
  if (catalog.some(product => product !== existing && (product.sku === sku || (barcode && product.barcode === barcode)))) {
    const error = dialog.querySelector("#product-error");
    error.textContent = t("duplicateCode");
    error.hidden = false;
    return;
  }
  const displayName = values.name.trim();
  const packSize = values.unit.trim();
  const update = { name: displayName, bn: existing?.name === displayName ? existing.bn : displayName,
    category: values.category, sku, barcode, unit: packSize, bnUnit: existing?.unit === packSize ? existing.bnUnit : packSize,
    price: Math.round(Number(values.price) * 100), cost: Math.round(Number(values.cost) * 100), threshold: Number(values.threshold) };
  if (!displayName || !packSize || !sku) return;
  if (existing) Object.assign(existing, update);
  else catalog.push({ ...update, id: catalog.length + 1, stock: 0 });
  dialog.close();
  render(true);
  announce(t("productSaved"));
}

function showAdjustment(product) {
  openDialog("adjustment", "adjust", `<form id="adjustment-form" class="stack"><p><strong>${safe(name(product))}</strong> · ${number(product.stock)} ${t("available")}</p>
    ${field("adjustment", "quantity", 'type="number" step="1" required autofocus')}${field("reason", "reason", 'required maxlength="100"')}
    <p class="field-error" id="stock-error" role="status" hidden>${t("invalidStock")}</p><button class="primary-button" type="submit">${t("save")}</button></form>`, product.id);
}

function saveAdjustment(form) {
  const values = Object.fromEntries(new FormData(form));
  const product = productById(state.dialog.id);
  const quantity = Number(values.quantity);
  if (!Number.isSafeInteger(quantity) || quantity === 0 || product.stock + quantity < 0 || product.stock + quantity > 1000000 || !values.reason.trim()) {
    dialog.querySelector("#stock-error").hidden = false;
    return;
  }
  product.stock += quantity;
  if ((state.cart.get(product.id) || 0) > product.stock) {
    if (product.stock) state.cart.set(product.id, product.stock);
    else state.cart.delete(product.id);
  }
  state.movements.push({ product, quantity, created: Date.now(), reason: values.reason.trim() });
  dialog.close();
  render(true);
  announce(t("stockUpdated"));
}

function printReceipt(id) {
  const receipt = state.receipts.find(item => item.id === Number(id));
  if (!receipt || (state.role === "cashier" && receipt.role !== state.role)) return;
  printContent.innerHTML = receiptMarkup(receipt);
  printContent.hidden = false;
  window.print();
  printContent.hidden = true;
}

document.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button || button.disabled) return;
  const { action, id } = button.dataset;
  switch (action) {
    case "add": case "plus": changeQuantity(id, 1); break;
    case "minus": changeQuantity(id, -1); break;
    case "clear": state.cart.clear(); renderCart(true); announce(t("cartCleared")); break;
    case "category":
      state.category = button.dataset.category;
      for (const category of document.querySelectorAll("[data-category]")) category.setAttribute("aria-pressed", String(category === button));
      updateCatalog();
      break;
    case "jump-cart": document.querySelector("#cart").focus(); document.querySelector("#cart").scrollIntoView(); break;
    case "pay": showPayment(); break;
    case "exact":
      dialog.querySelector('[name="cash"]').value = (orderAmounts(cartLines()).total / 100).toFixed(2);
      updatePayment();
      dialog.querySelector("#complete-sale").focus();
      break;
    case "close": dialog.close(); break;
    case "receipt": showReceipt(id); break;
    case "print": printReceipt(id); break;
    case "new-product": if (state.role === "owner") showProductForm(); break;
    case "edit-product": if (state.role === "owner") showProductForm(productById(id)); break;
    case "adjust": if (state.role === "owner") showAdjustment(productById(id)); break;
    case "archive":
      if (state.role === "owner") {
        const product = productById(id);
        product.archived = !product.archived;
        if (product.archived) state.cart.delete(product.id);
        render(true);
      }
      break;
    case "revoke":
      state.invitations = state.invitations.filter(invite => invite.id !== Number(id));
      render(true);
      announce(t("revokeStatus"));
      break;
    case "auth-preview": location.hash = state.role === "owner" ? "dashboard" : "pos"; break;
    case "language": state.lang = state.lang === "en" ? "bn" : "en"; render(); break;
    case "theme": state.theme = state.theme === "light" ? "dark" : "light"; renderHeader(); break;
  }
});

document.addEventListener("input", event => {
  if (event.target.id === "search") {
    state.query = event.target.value;
    updateCatalog();
  }
  if (event.target.name === "cash" && state.dialog?.kind === "payment") updatePayment();
});

document.addEventListener("change", event => {
  if (event.target.name === "role") {
    state.role = event.target.value;
    readRoute();
  }
  if (event.target.id === "period") { state.period = event.target.value; renderDashboard(); document.querySelector("#period").focus(); }
  if (event.target.form?.id === "vat-form" && event.target.name === "mode") {
    const input = event.target.form.elements.rate;
    input.disabled = event.target.value !== "enabled";
    input.required = !input.disabled;
    if (input.disabled) input.value = "";
  }
});

document.addEventListener("submit", event => {
  event.preventDefault();
  switch (event.target.id) {
    case "payment-form": if (state.dialog?.kind === "payment") completePayment(); break;
    case "product-form": saveProduct(event.target); break;
    case "adjustment-form": saveAdjustment(event.target); break;
    case "vat-form":
      state.vatMode = event.target.elements.mode.value;
      state.vatRate = state.vatMode === "enabled" ? Number(event.target.elements.rate.value) : 0;
      render(true);
      announce(t("saved"));
      break;
    case "invite-form":
      state.invitations.push({ id: Date.now(), email: event.target.elements.email.value });
      render(true);
      announce(t("invitationCreated"));
      break;
    case "auth-form":
      if (state.route === "reset") {
        const message = document.querySelector("#auth-feedback");
        message.textContent = t("resetSent");
        message.hidden = false;
      } else {
        location.hash = state.route === "register" ? "verify" : (state.role === "owner" ? "dashboard" : "pos");
      }
      break;
  }
});

document.addEventListener("keydown", event => {
  if (state.route !== "pos" || dialog.open) return;
  if (event.key === "/" && !event.target.closest("input, select, textarea, [contenteditable]")) {
    event.preventDefault();
    document.querySelector("#search").focus();
  }
  if (event.key === "Enter" && event.target.id === "search") {
    const code = state.query.trim().toLowerCase();
    if (!code) return;
    const exact = catalog.find(product => !product.archived && [product.barcode, product.sku.toLowerCase()].includes(code));
    if (exact) {
      event.preventDefault();
      changeQuantity(exact.id, 1);
      state.query = "";
      event.target.value = "";
      updateCatalog();
    }
  }
});

dialog.addEventListener("close", () => {
  if (dialog.open) return;
  state.dialog = null;
  const previous = state.dialogReturn;
  if (previous?.isConnected && !previous.disabled) previous.focus();
  else if (state.route === "pos") document.querySelector("#search")?.focus();
});

document.querySelector("#skip-link").addEventListener("click", event => {
  event.preventDefault();
  workspace.focus();
});

window.addEventListener("hashchange", () => readRoute(true));
readRoute();
