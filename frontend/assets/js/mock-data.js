/**
 * SmartBiz POS - Shared Mock Data (Frontend Prototype)
 * All app pages use this static data — no backend required.
 */

const MOCK_INVENTORY = [
  {
    id: "prod-001",
    name: "Premium Basmati Rice (5kg)",
    barcode: "8801234567890",
    buyingCost: 45.0,
    sellingPrice: 62.5,
    stock: 120,
  },
  {
    id: "prod-002",
    name: "Refined Sugar (1kg)",
    barcode: "8801234567891",
    buyingCost: 1.2,
    sellingPrice: 1.85,
    stock: 4,
  },
  {
    id: "prod-003",
    name: "Sunflower Cooking Oil (1L)",
    barcode: "8801234567892",
    buyingCost: 8.5,
    sellingPrice: 12.99,
    stock: 56,
  },
];

const MOCK_POS_CATALOG = [
  { id: "pos-001", name: "Basmati Rice", price: 62.5, stock: 120, category: "Grocery" },
  { id: "pos-002", name: "Refined Sugar", price: 1.85, stock: 84, category: "Grocery" },
  { id: "pos-003", name: "Sunflower Oil", price: 12.99, stock: 56, category: "Grocery" },
  { id: "pos-004", name: "Fresh Milk (1L)", price: 3.25, stock: 32, category: "Dairy" },
  { id: "pos-005", name: "Whole Wheat Bread", price: 2.4, stock: 18, category: "Bakery" },
  { id: "pos-006", name: "Mineral Water", price: 0.75, stock: 200, category: "Beverage" },
  { id: "pos-007", name: "Chicken Eggs (12pc)", price: 4.5, stock: 40, category: "Dairy" },
  { id: "pos-008", name: "Instant Noodles", price: 1.1, stock: 95, category: "Grocery" },
];

const MOCK_RECENT_SALES = [
  {
    invoice: "INV-2026-1850",
    customer: "Walk-in Customer",
    items: 5,
    total: 142.5,
    payment: "Cash",
    status: "Completed",
    time: "2 minutes ago",
  },
  {
    invoice: "INV-2026-1849",
    customer: "Rahim Traders",
    items: 12,
    total: 890.0,
    payment: "bKash",
    status: "Completed",
    time: "18 minutes ago",
  },
  {
    invoice: "INV-2026-1848",
    customer: "Walk-in Customer",
    items: 3,
    total: 45.75,
    payment: "Card",
    status: "Completed",
    time: "42 minutes ago",
  },
  {
    invoice: "INV-2026-1847",
    customer: "Karim General Store",
    items: 28,
    total: 2340.0,
    payment: "Cash",
    status: "Completed",
    time: "1 hour ago",
  },
  {
    invoice: "INV-2026-1846",
    customer: "Walk-in Customer",
    items: 2,
    total: 18.4,
    payment: "bKash",
    status: "Completed",
    time: "2 hours ago",
  },
];

const MOCK_ANALYTICS = {
  monthlyProfit: [
    { month: "Jan", value: 62, amount: 8200 },
    { month: "Feb", value: 71, amount: 9400 },
    { month: "Mar", value: 68, amount: 9100 },
    { month: "Apr", value: 84, amount: 11200 },
    { month: "May", value: 79, amount: 10500 },
    { month: "Jun", value: 92, amount: 12400 },
  ],
  topSelling: [
    { name: "Basmati Rice", sold: 420, revenue: 26250 },
    { name: "Sunflower Oil", sold: 310, revenue: 4026.9 },
    { name: "Refined Sugar", sold: 890, revenue: 1646.5 },
    { name: "Fresh Milk", sold: 560, revenue: 1820 },
    { name: "Instant Noodles", sold: 720, revenue: 792 },
  ],
  suppliers: [
    { name: "Agro Foods Ltd.", status: "Active", fulfillment: 96 },
    { name: "Fresh Dairy Co.", status: "Active", fulfillment: 88 },
    { name: "Global Grocery Import", status: "Delayed", fulfillment: 62 },
    { name: "City Wholesale Hub", status: "Active", fulfillment: 91 },
  ],
};

const MOCK_DASHBOARD_METRICS = {
  totalRevenue: 45200,
  activeProducts: 142,
  lowStockItems: 3,
  totalInvoices: 1850,
};

window.MOCK_INVENTORY = MOCK_INVENTORY;
window.MOCK_POS_CATALOG = MOCK_POS_CATALOG;
window.MOCK_RECENT_SALES = MOCK_RECENT_SALES;
window.MOCK_ANALYTICS = MOCK_ANALYTICS;
window.MOCK_DASHBOARD_METRICS = MOCK_DASHBOARD_METRICS;
