"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Trash2,
  PlusCircle,
  RefreshCw,
  Clock,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Edit3,
  X,
  Save,
  FileText,
  ArrowLeft,
  Search,
  Printer,
  ChefHat,
  Sparkles,
  Phone,
  CheckCircle2,
  LogOut,
  Crown,
  Package,
  Cookie,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

type AdminProduct = {
  id: number;
  name: string;
  price: number | string;
  category: string;
  image: string;
  description?: string | null;
  inStock: boolean;
  popular?: boolean;
};

type OrderLineItem = {
  id?: number;
  name: string;
  quantity: number;
  price?: number;
  image?: string;
};

type OrderDataStructure = {
  lineItems?: OrderLineItem[];
  specialNotes?: string;
  customerPhone?: string;
  depositAmount?: number;
  balanceDue?: number;
  paymentMethod?: string;
};

type AdminOrder = {
  id: number;
  customer?: string;
  total: number | string;
  status: string;
  pickupTime: string;
  items: string | OrderLineItem[] | OrderDataStructure;
  createdAt?: string;
};

const PRESET_IMAGES = [
  { label: "Berry Donut", path: "/images/donut-berry.jpg" },
  { label: "Choco Glaze", path: "/images/donut-choco.jpg" },
  { label: "Vanilla Slice", path: "/images/cake-vanilla.jpg" },
  { label: "Lemon Drizzle", path: "/images/cake-lemon.jpg" },
  { label: "Croissant", path: "/images/croissant.jpg" },
  { label: "Cocoa Cupcake", path: "/images/cupcake-red.jpg" },
];

export default function AdminPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"orders" | "prep" | "menu">("orders");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  // Search & Filter State
  const [orderFilter, setOrderFilter] = useState<"All" | "Preparing" | "Ready" | "Completed">("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Edit Modal State
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Add Product Modal State
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isSavingNewProduct, setIsSavingNewProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    category: "Donut",
    image: "/images/donut-berry.jpg",
    description: "Handmade daily in small batches with heritage flour and cultured butter.",
    popular: false,
  });

  // Toast & Confirm Dialog State
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []);

  useEffect(() => {
    if (!editingProduct && !isAddingProduct && !confirmState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setEditingProduct(null);
        setIsAddingProduct(false);
        setConfirmState(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingProduct, isAddingProduct, confirmState]);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders?t=" + Date.now(), { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      console.error("Failed to fetch orders:", e);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products?t=" + Date.now(), { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error("Failed to fetch products:", e);
    }
  };

  // KPI Analytics
  const stats = useMemo(() => {
    const totalOrdersCount = orders.length;
    const depositsCollected = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const totalGrossRevenue = depositsCollected * 2; // Since deposit is 50%
    const pendingPickups = orders.filter((o) => o.status !== "Completed").length;

    return {
      totalOrdersCount,
      depositsCollected,
      totalGrossRevenue,
      pendingPickups,
    };
  }, [orders]);

  // Helper to parse order payload
  const parseOrderContent = (
    rawItems: unknown
  ): { items: OrderLineItem[]; notes?: string; phone?: string; balance?: number } => {
    if (!rawItems) return { items: [] };
    if (Array.isArray(rawItems)) return { items: rawItems as OrderLineItem[] };

    if (typeof rawItems === "string") {
      try {
        const parsed = JSON.parse(rawItems);
        if (Array.isArray(parsed)) return { items: parsed };
        if (parsed && typeof parsed === "object") {
          return {
            items: (parsed as OrderDataStructure).lineItems || [],
            notes: (parsed as OrderDataStructure).specialNotes,
            phone: (parsed as OrderDataStructure).customerPhone,
            balance: (parsed as OrderDataStructure).balanceDue,
          };
        }
      } catch {
        return { items: [] };
      }
    } else if (typeof rawItems === "object") {
      const parsedObj = rawItems as OrderDataStructure;
      return {
        items: parsedObj.lineItems || [],
        notes: parsedObj.specialNotes,
        phone: parsedObj.customerPhone,
        balance: parsedObj.balanceDue,
      };
    }
    return { items: [] };
  };

  // Kitchen Prep List Computation
  const kitchenPrepList = useMemo(() => {
    const map: Record<string, { name: string; quantity: number; image?: string; orderIds: number[] }> = {};

    orders
      .filter((o) => o.status !== "Completed")
      .forEach((order) => {
        const { items } = parseOrderContent(order.items);
        items.forEach((item) => {
          if (!item.name) return;
          const key = item.name;
          if (!map[key]) {
            map[key] = {
              name: item.name,
              quantity: 0,
              image: item.image,
              orderIds: [],
            };
          }
          map[key].quantity += item.quantity || 1;
          if (!map[key].orderIds.includes(order.id)) {
            map[key].orderIds.push(order.id);
          }
        });
      });

    return Object.values(map).sort((a, b) => b.quantity - a.quantity);
  }, [orders]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderFilter !== "All" && o.status !== orderFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchCustomer = (o.customer || "").toLowerCase().includes(q);
        const matchId = String(o.id).includes(q);
        const matchPickup = (o.pickupTime || "").toLowerCase().includes(q);
        return matchCustomer || matchId || matchPickup;
      }
      return true;
    });
  }, [orders, orderFilter, searchQuery]);

  // --- ACTIONS ---

  // 1. Update Order Status
  const updateStatus = async (orderId: number, newStatus: string) => {
    setActionLoadingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
      }
    } catch (e) {
      console.error("Status update error", e);
    } finally {
      setActionLoadingId(null);
    }
  };

  // 2. Delete Order
  const deleteOrder = (orderId: number) => {
    setConfirmState({
      title: `Delete Order #${orderId}?`,
      message: "This will permanently remove the order from the kitchen queue.",
      confirmLabel: "Delete Order",
      onConfirm: async () => {
        setConfirmState(null);
        setActionLoadingId(orderId);
        try {
          const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
          if (res.ok) {
            setOrders((prev) => prev.filter((o) => o.id !== orderId));
            showToast("success", `Order #${orderId} deleted.`);
          } else {
            showToast("error", "Failed to delete order. Please try again.");
          }
        } catch (e) {
          console.error("Delete order error:", e);
          showToast("error", "Network error while deleting order.");
        } finally {
          setActionLoadingId(null);
        }
      },
    });
  };

  // 3. Delete Product
  const deleteProduct = (id: number) => {
    setConfirmState({
      title: "Delete Menu Item?",
      message: "This pastry will be permanently removed from your live menu.",
      confirmLabel: "Delete Item",
      onConfirm: async () => {
        setConfirmState(null);
        setProducts((prev) => prev.filter((p) => p.id !== id));

        try {
          const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
          if (res.ok) {
            showToast("success", "Menu item deleted.");
          } else {
            fetchProducts();
            showToast("error", "Failed to delete menu item.");
          }
        } catch (error) {
          console.error("Delete failed:", error);
          fetchProducts();
          showToast("error", "Network error while deleting menu item.");
        }
      },
    });
  };

  // 4. Toggle Stock Availability
  const toggleStock = async (product: AdminProduct) => {
    const newStatus = !product.inStock;
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, inStock: newStatus } : p))
    );

    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inStock: newStatus }),
      });
      if (!res.ok) {
        fetchProducts();
      }
    } catch (e) {
      console.error("Failed to toggle stock", e);
      fetchProducts();
    }
  };

  // 5. Save Edited Product
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    setIsSavingEdit(true);
    try {
      const res = await fetch(`/api/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingProduct.name,
          price: parseFloat(String(editingProduct.price)),
          category: editingProduct.category,
          description: editingProduct.description || "",
          image: editingProduct.image,
          popular: editingProduct.popular || false,
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        setProducts((prev) =>
          prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p))
        );
        setEditingProduct(null);
        showToast("success", `"${updated.name}" updated.`);
      } else {
        showToast("error", "Failed to update item. Please check values.");
      }
    } catch (err) {
      console.error(err);
      showToast("error", "Network error while saving item.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  // 6. Create New Product
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingNewProduct(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProduct,
          price: parseFloat(newProduct.price),
          inStock: true,
        }),
      });

      if (res.ok) {
        const created = await res.json();
        setProducts((prev) => [created, ...prev]);
        setIsAddingProduct(false);
        setNewProduct({
          name: "",
          price: "",
          category: "Donut",
          image: "/images/donut-berry.jpg",
          description: "Handmade daily in small batches with heritage flour and cultured butter.",
          popular: false,
        });
        showToast("success", `"${created.name}" added to the menu.`);
      } else {
        showToast("error", "Failed to create product. Please verify price.");
      }
    } catch (err) {
      console.error(err);
      showToast("error", "Network error while creating product.");
    } finally {
      setIsSavingNewProduct(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F1E8] px-5 md:px-10 py-10 md:py-14 font-sans text-[#231712]">
      <div className="max-w-6xl mx-auto">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-5 mb-10 pb-6 border-b border-[#DFD3C3]">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-semibold text-[#9A4A28] uppercase tracking-[0.26em] flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4B5A45]" aria-hidden="true" />
                Kitchen Command Center
              </span>
            </div>
            <h1 className="font-heading text-3xl md:text-5xl font-medium text-[#231712] flex items-center gap-3">
              Store & Kitchen Management <Crown size={26} className="text-[#C89B54]" aria-hidden="true" />
            </h1>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Link
              href="/"
              className="min-h-10 inline-flex items-center gap-1.5 bg-[#FFFDF9] text-[#231712] px-4 border border-[#DFD3C3] text-[11px] font-semibold uppercase tracking-[0.16em] hover:border-[#231712] transition-colors cursor-pointer"
            >
              <ArrowLeft size={13} aria-hidden="true" /> Storefront
            </Link>
            <button
              type="button"
              onClick={() => {
                fetchOrders();
                fetchProducts();
              }}
              className="min-h-10 inline-flex items-center gap-1.5 bg-[#FFFDF9] text-[#231712] px-4 border border-[#DFD3C3] text-[11px] font-semibold uppercase tracking-[0.16em] hover:border-[#231712] transition-colors cursor-pointer"
            >
              <RefreshCw size={13} aria-hidden="true" /> Refresh
            </button>
            <button
              type="button"
              onClick={async () => {
                await fetch("/api/admin/logout", { method: "POST" });
                router.push("/admin/login");
                router.refresh();
              }}
              className="min-h-10 inline-flex items-center gap-1.5 bg-[#231712] text-[#F6F1E8] px-4 text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-red-700 transition-colors cursor-pointer"
            >
              <LogOut size={13} aria-hidden="true" /> Sign Out
            </button>
          </div>
        </div>

        {/* Analytics & Metrics Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#DFD3C3] mb-10">
          <div className="bg-[#FFFDF9] p-6 border-r border-b border-[#DFD3C3]">
            <div className="flex items-center justify-between text-[#635147] mb-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">Total Orders</span>
              <ShoppingBag size={16} className="text-[#9A4A28]" aria-hidden="true" />
            </div>
            <p className="font-heading text-3xl font-medium text-[#231712]">
              {stats.totalOrdersCount}
            </p>
            <span className="text-[11px] text-[#635147]">Recorded in system</span>
          </div>

          <div className="bg-[#FFFDF9] p-6 border-r border-b border-[#DFD3C3]">
            <div className="flex items-center justify-between text-[#635147] mb-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">Gross Sales</span>
              <DollarSign size={16} className="text-[#4B5A45]" aria-hidden="true" />
            </div>
            <p className="font-heading text-3xl font-medium text-[#231712]">
              ${stats.totalGrossRevenue.toFixed(2)}
            </p>
            <span className="text-[11px] text-[#4B5A45] font-medium">100% estimated value</span>
          </div>

          <div className="bg-[#FFFDF9] p-6 border-r border-b border-[#DFD3C3]">
            <div className="flex items-center justify-between text-[#635147] mb-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">Deposits (50%)</span>
              <TrendingUp size={16} className="text-[#9A4A28]" aria-hidden="true" />
            </div>
            <p className="font-heading text-3xl font-medium text-[#9A4A28]">
              ${stats.depositsCollected.toFixed(2)}
            </p>
            <span className="text-[11px] text-[#635147]">Pre-order advances</span>
          </div>

          <div className="bg-[#FFFDF9] p-6 border-r border-b border-[#DFD3C3]">
            <div className="flex items-center justify-between text-[#635147] mb-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">Pending Pickups</span>
              <Clock size={16} className="text-[#C89B54]" aria-hidden="true" />
            </div>
            <p className="font-heading text-3xl font-medium text-[#231712]">
              {stats.pendingPickups}
            </p>
            <span className="text-[11px] text-[#635147]">Active in kitchen</span>
          </div>
        </div>

        {/* Underline Tab Switcher */}
        <div
          className="flex gap-6 sm:gap-8 mb-8 overflow-x-auto border-b border-[#DFD3C3]"
          role="tablist"
          aria-label="Admin sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "orders"}
            onClick={() => setActiveTab("orders")}
            className={`py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] whitespace-nowrap flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === "orders"
                ? "border-[#9A4A28] text-[#231712]"
                : "border-transparent text-[#635147] hover:text-[#231712]"
            }`}
          >
            <Package size={15} aria-hidden="true" /> Kitchen Orders ({orders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "prep"}
            onClick={() => setActiveTab("prep")}
            className={`py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] whitespace-nowrap flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === "prep"
                ? "border-[#9A4A28] text-[#231712]"
                : "border-transparent text-[#635147] hover:text-[#231712]"
            }`}
          >
            <ChefHat size={15} aria-hidden="true" /> Baker&apos;s Prep List ({kitchenPrepList.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "menu"}
            onClick={() => setActiveTab("menu")}
            className={`py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] whitespace-nowrap flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === "menu"
                ? "border-[#9A4A28] text-[#231712]"
                : "border-transparent text-[#635147] hover:text-[#231712]"
            }`}
          >
            <Cookie size={15} aria-hidden="true" /> Menu & Stock ({products.length})
          </button>
        </div>

        {/* --- TAB 1: ORDERS TAB --- */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            {/* Filter Bar & Search */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
              {/* Status Chips */}
              <div className="flex gap-1.5 flex-wrap">
                {(["All", "Preparing", "Ready", "Completed"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderFilter(st)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                      orderFilter === st
                        ? "bg-pink-600 text-white shadow-sm"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {st === "All" ? "All Orders" : st}
                  </button>
                ))}
              </div>

              {/* Search input */}
              <div className="relative flex items-center min-w-[240px]">
                <Search size={16} className="absolute left-3 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Search orders by customer, ID, or pickup slot"
                  placeholder="Search customer, #ID, slot..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-900 placeholder:text-gray-500 focus:border-pink-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear order search"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 p-1 text-gray-500 hover:text-gray-800 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Orders List */}
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl border border-dashed border-gray-200 text-center text-gray-500">
                  <div className="w-12 h-12 rounded-2xl bg-gray-50 text-gray-500 flex items-center justify-center mx-auto mb-3">
                    <Package size={24} aria-hidden="true" />
                  </div>
                  <p className="text-base font-bold text-gray-700">No orders matching filter</p>
                  <p className="text-xs text-gray-500 mt-1">Try resetting the filter or search query</p>
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const { items, notes, phone, balance } = parseOrderContent(order.items);
                  const isActionBusy = actionLoadingId === order.id;

                  return (
                    <div
                      key={order.id}
                      className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:shadow-md transition"
                    >
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-heading font-black text-xl text-gray-900">
                            Order #{order.id}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                              order.status === "Completed"
                                ? "bg-green-100 text-green-800"
                                : order.status === "Ready"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-amber-100 text-amber-800 animate-pulse"
                            }`}
                          >
                            {order.status}
                          </span>
                          {order.createdAt && (
                            <span className="text-[11px] text-gray-400">
                              Placed {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          )}
                        </div>

                        <p className="text-gray-600 text-xs flex items-center gap-2">
                          <Clock size={14} className="text-primary shrink-0" /> Pickup Slot:{" "}
                          <span className="font-bold text-gray-900">{order.pickupTime}</span>
                        </p>

                        <p className="text-xs text-gray-500 font-medium flex items-center gap-2">
                          <span>Customer:</span>
                          <span className="text-gray-900 font-bold">{order.customer || "Guest Customer"}</span>
                          {phone && (
                            <span className="inline-flex items-center gap-1 text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md text-[10px]">
                              <Phone size={10} /> {phone}
                            </span>
                          )}
                        </p>

                        {notes && (
                          <div className="bg-amber-50 border border-amber-200/80 p-2.5 rounded-xl text-xs text-amber-900 flex items-start gap-1.5">
                            <FileText size={14} className="text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold">Cake Lettering / Instruction: </span>
                              <span className="italic font-medium">&ldquo;{notes}&rdquo;</span>
                            </div>
                          </div>
                        )}

                        <div className="text-xs text-gray-600 bg-gray-50/80 p-2.5 rounded-xl border border-gray-100">
                          <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Items in this box:</span>
                          <div className="flex flex-wrap gap-2">
                            {Array.isArray(items) &&
                              items.map((i, idx) => (
                                <span
                                  key={idx}
                                  className="bg-white px-2 py-1 rounded-md text-xs font-semibold text-gray-800 border border-gray-200 shadow-2xs"
                                >
                                  {i.quantity}x {i.name}
                                </span>
                              ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end pt-4 md:pt-0 border-t md:border-t-0 border-gray-100 shrink-0">
                        <div className="text-left md:text-right mr-2">
                          <p className="text-2xl font-bold text-primary">
                            ${Number(order.total).toFixed(2)}
                          </p>
                          <span className="text-[10px] text-green-600 font-bold block">50% Advance Paid</span>
                          <span className="text-[10px] text-gray-400 font-medium block">
                            Collect ${Number(balance !== undefined ? balance : order.total).toFixed(2)} at pickup
                          </span>
                        </div>

                        <div className="flex flex-col gap-2 shrink-0">
                          {order.status !== "Ready" && order.status !== "Completed" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(order.id, "Ready")}
                              disabled={isActionBusy}
                              className="text-xs font-bold px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition cursor-pointer inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                            >
                              <Package size={14} aria-hidden="true" /> Mark Ready
                            </button>
                          )}
                          {order.status === "Ready" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(order.id, "Completed")}
                              disabled={isActionBusy}
                              className="text-xs font-bold px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white shadow-sm transition cursor-pointer flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2"
                            >
                              <CheckCircle2 size={14} aria-hidden="true" /> Collected!
                            </button>
                          )}
                          {order.status === "Completed" && (
                            <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-gray-100 text-gray-600 text-center inline-flex items-center justify-center gap-1">
                              <CheckCircle2 size={13} aria-hidden="true" /> Order Completed
                            </span>
                          )}

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => window.print()}
                              className="flex-1 text-[11px] font-bold p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition flex items-center justify-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                              title="Print Kitchen Ticket"
                              aria-label={`Print ticket for order #${order.id}`}
                            >
                              <Printer size={12} aria-hidden="true" /> Slip
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteOrder(order.id)}
                              disabled={isActionBusy}
                              className="text-[11px] font-bold p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                              title="Delete / Cancel Order"
                              aria-label={`Delete order #${order.id}`}
                            >
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* --- TAB 2: KITCHEN PREP LIST --- */}
        {activeTab === "prep" && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-2xl font-heading font-bold text-gray-900 flex items-center gap-2">
                  <ChefHat className="text-primary" /> Active Pastry Prep Sheet
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Aggregated quantities needed in the oven right now across all active, pending orders
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 bg-black hover:bg-gray-800 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-sm transition cursor-pointer"
              >
                <Printer size={14} /> Print Prep Sheet for Bakers
              </button>
            </div>

            {kitchenPrepList.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <div className="w-12 h-12 rounded-2xl bg-pink-50 text-primary flex items-center justify-center mx-auto mb-3">
                  <Sparkles size={24} aria-hidden="true" />
                </div>
                <p className="text-base font-bold text-gray-700">All prep complete!</p>
                <p className="text-xs text-gray-500 mt-1">No pending pastries in the kitchen queue right now.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {kitchenPrepList.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#FDFBF7] border border-gray-100 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 bg-[#EDE4D6] relative overflow-hidden flex-shrink-0 border border-[#DFD3C3]">
                        <Image
                          src={item.image || "/images/donut-berry.jpg"}
                          alt={item.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-gray-900 truncate">{item.name}</h4>
                        <p className="text-[10px] text-gray-400">
                          For Orders: #{item.orderIds.join(", #")}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-gray-400 block uppercase">To Bake</span>
                      <span className="text-2xl font-heading font-black text-primary">
                        {item.quantity}x
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- TAB 3: MENU & STOCK MANAGER --- */}
        {activeTab === "menu" && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-2xl font-heading font-bold text-gray-900">
                  Menu & Stock Catalog
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  1-Click toggle stock availability, edit pastry prices, or add new items to the live menu
                </p>
              </div>
              <button
                onClick={() => setIsAddingProduct(true)}
                className="flex items-center gap-2 bg-primary hover:bg-pink-600 text-white px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm shadow-md transition cursor-pointer"
              >
                <PlusCircle size={16} /> Add New Pastry
              </button>
            </div>

            <div className="space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className={`flex justify-between items-center border p-4 rounded-2xl transition ${
                    p.inStock ? "border-gray-100 bg-white" : "border-red-100 bg-red-50/40"
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 bg-[#EDE4D6] relative overflow-hidden flex-shrink-0 border border-[#DFD3C3]">
                      <Image
                        src={p.image || "/images/donut-berry.jpg"}
                        alt={p.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          {p.category}
                        </span>
                        {p.popular && (
                          <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded-md">
                            Popular
                          </span>
                        )}
                        {!p.inStock && (
                          <span className="text-[9px] font-bold text-red-600 bg-red-100 px-1.5 py-0.2 rounded-md">
                            Sold Out on Store
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-base text-gray-900 truncate">{p.name}</h3>
                      <p className="text-sm font-bold text-primary">
                        ${Number(p.price).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3">
                    {/* Quick Edit Button */}
                    <button
                      type="button"
                      onClick={() => setEditingProduct(p)}
                      className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-full transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      title="Edit Item Details"
                      aria-label={`Edit ${p.name}`}
                    >
                      <Edit3 size={16} aria-hidden="true" />
                    </button>

                    {/* Stock Status Toggle */}
                    <button
                      type="button"
                      onClick={() => toggleStock(p)}
                      aria-label={`Mark ${p.name} as ${p.inStock ? "sold out" : "in stock"}`}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                        p.inStock
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-red-100 text-red-700 hover:bg-red-200"
                      }`}
                    >
                      {p.inStock ? "IN STOCK" : "SOLD OUT"}
                    </button>

                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                      title="Delete item"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* QUICK EDIT MODAL */}
      {editingProduct && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setEditingProduct(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-item-modal-title"
            className="bg-white rounded-[2.5rem] p-6 md:p-8 max-w-md w-full shadow-2xl border border-gray-100 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close edit item modal"
              onClick={() => setEditingProduct(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X size={20} aria-hidden="true" />
            </button>

            <h2 id="edit-item-modal-title" className="text-xl font-heading font-black text-gray-900 mb-1">
              Edit Menu Item
            </h2>
            <p className="text-xs text-gray-400 mb-6">Modify price, name, or description</p>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Product Name
                </label>
                <input
                  required
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, name: e.target.value })
                  }
                  className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-sm font-bold text-gray-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                    Price ($)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price: e.target.value })
                    }
                    className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-sm font-bold text-gray-900 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                    Category
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, category: e.target.value })
                    }
                    className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-sm font-bold text-gray-900 focus:bg-white focus:outline-none"
                  >
                    <option value="Donut">Donut</option>
                    <option value="Cake">Cake</option>
                    <option value="Pastry">Pastry</option>
                    <option value="Tart">Tart</option>
                    <option value="Bakery">Bakery</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingProduct.description || ""}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-xs text-gray-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Image Path / URL
                </label>
                <input
                  type="text"
                  value={editingProduct.image}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, image: e.target.value })
                  }
                  className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-xs font-mono text-gray-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="popularCheckbox"
                  checked={editingProduct.popular || false}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, popular: e.target.checked })
                  }
                  className="w-4 h-4 text-primary rounded"
                />
                <label htmlFor="popularCheckbox" className="text-xs font-bold text-gray-700 cursor-pointer">
                  Feature as &quot;Popular / Best Seller&quot;
                </label>
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-full font-bold text-xs hover:bg-gray-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="flex-1 bg-primary text-white py-3 rounded-full font-bold text-xs hover:bg-pink-600 transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Save size={14} /> {isSavingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INLINE ADD PRODUCT MODAL */}
      {isAddingProduct && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsAddingProduct(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-product-modal-title"
            className="bg-white rounded-[2.5rem] p-6 md:p-8 max-w-lg w-full shadow-2xl border border-gray-100 relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close add pastry modal"
              onClick={() => setIsAddingProduct(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X size={20} aria-hidden="true" />
            </button>

            <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">
              Live Menu Manager
            </span>
            <h2 id="add-product-modal-title" className="text-2xl font-heading font-black text-gray-900 mb-1">
              Add New Pastry
            </h2>
            <p className="text-xs text-gray-400 mb-6">Instantly appears on your bakery storefront</p>

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Pastry Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Pistachio Glaze Donut"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-sm font-bold text-gray-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                    Price ($)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="4.50"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-sm font-bold text-gray-900 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                    Category
                  </label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-sm font-bold text-gray-900 focus:bg-white focus:outline-none"
                  >
                    <option value="Donut">Donut</option>
                    <option value="Cake">Cake</option>
                    <option value="Pastry">Pastry</option>
                    <option value="Tart">Tart</option>
                    <option value="Bakery">Bakery</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-xs text-gray-900 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Visual Presets */}
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-2">
                  Select Visual Graphic
                </label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      type="button"
                      key={preset.path}
                      onClick={() => setNewProduct({ ...newProduct, image: preset.path })}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition text-xs font-medium cursor-pointer ${
                        newProduct.image === preset.path
                          ? "border-pink-500 bg-pink-50 text-pink-700 shadow-sm"
                          : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      <div className="relative w-full aspect-square bg-[#EDE4D6] overflow-hidden">
                        <Image src={preset.path} alt={preset.label} fill sizes="96px" className="object-cover" />
                      </div>
                      <span className="truncate max-w-full text-[10px]">{preset.label}</span>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="/custom-image.png or URL"
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                  className="w-full p-2.5 border border-gray-200 rounded-xl bg-gray-50 text-xs text-gray-600 font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="newPopular"
                  checked={newProduct.popular}
                  onChange={(e) => setNewProduct({ ...newProduct, popular: e.target.checked })}
                  className="w-4 h-4 text-primary rounded"
                />
                <label htmlFor="newPopular" className="text-xs font-bold text-gray-700 cursor-pointer flex items-center gap-1">
                  <Sparkles size={12} className="text-amber-500" /> Mark as &quot;Popular Item&quot;
                </label>
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddingProduct(false)}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-full font-bold text-xs hover:bg-gray-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingNewProduct}
                  className="flex-1 bg-primary text-white py-3 rounded-full font-bold text-xs hover:bg-pink-600 transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                >
                  <PlusCircle size={16} aria-hidden="true" /> {isSavingNewProduct ? "Saving..." : "Add to Menu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION DIALOG */}
      {confirmState && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setConfirmState(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            className="bg-white rounded-[2rem] p-6 md:p-8 max-w-sm w-full shadow-2xl border border-gray-100 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={22} aria-hidden="true" />
            </div>
            <h2 id="confirm-dialog-title" className="text-xl font-heading font-black text-gray-900 mb-2">
              {confirmState.title}
            </h2>
            <p className="text-xs text-gray-600 mb-6">{confirmState.message}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="flex-1 min-h-11 bg-gray-100 text-gray-700 rounded-full font-bold text-xs hover:bg-gray-200 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmState.onConfirm}
                className="flex-1 min-h-11 bg-red-600 text-white rounded-full font-bold text-xs hover:bg-red-700 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold animate-in fade-in duration-200 ${
            toast.type === "success"
              ? "bg-white border-green-200 text-green-800"
              : "bg-white border-red-200 text-red-800"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={18} className="text-green-600 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle size={18} className="text-red-600 shrink-0" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="p-1 text-gray-500 hover:text-gray-800 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}