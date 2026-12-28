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
  { label: "Pink Donut", path: "/donut-pink.png" },
  { label: "Choco Glaze", path: "/donut-choco.png" },
  { label: "Vanilla Cake", path: "/cake-vanilla.png" },
  { label: "Lemon Cake", path: "/cake-lemon.png" },
  { label: "Almond Croissant", path: "/croissant.png" },
  { label: "Red Velvet Cupcake", path: "/cupcake-red.png" },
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
    image: "/donut-pink.png",
    description: "Handmade daily in small batches with premium organic ingredients.",
    popular: false,
  });

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []);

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
  const deleteOrder = async (orderId: number) => {
    if (!confirm(`Are you sure you want to delete Order #${orderId}?`)) return;
    setActionLoadingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
      } else {
        alert("Failed to delete order");
      }
    } catch (e) {
      console.error("Delete order error:", e);
    } finally {
      setActionLoadingId(null);
    }
  };

  // 3. Delete Product
  const deleteProduct = async (id: number) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;

    setProducts((prev) => prev.filter((p) => p.id !== id));

    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (!res.ok) {
        fetchProducts();
      }
    } catch (error) {
      console.error("Delete failed:", error);
      fetchProducts();
    }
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
      } else {
        alert("Failed to update item.");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving item.");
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
          image: "/donut-pink.png",
          description: "Handmade daily in small batches with premium organic ingredients.",
          popular: false,
        });
      } else {
        alert("Failed to create product. Please verify price.");
      }
    } catch (err) {
      console.error(err);
      alert("Error creating product.");
    } finally {
      setIsSavingNewProduct(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] p-6 md:p-12 font-sans text-gray-900">
      <div className="max-w-6xl mx-auto">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-pink-600 uppercase tracking-widest bg-pink-50 px-3 py-1 rounded-full border border-pink-100 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Kitchen Command Center
              </span>
              <span className="text-xs text-gray-400 font-bold">•</span>
              <span className="text-xs text-gray-500 font-medium">Logged in as Administrator</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-heading font-black text-gray-900 flex items-center gap-2">
              Store & Kitchen Management 👑
            </h1>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              href="/"
              className="flex items-center gap-1.5 bg-white text-gray-700 px-4 py-2 rounded-full border border-gray-200 text-xs font-bold shadow-sm hover:border-black transition cursor-pointer"
            >
              <ArrowLeft size={14} /> Back to Storefront
            </Link>
            <button
              onClick={() => {
                fetchOrders();
                fetchProducts();
              }}
              className="flex items-center gap-1.5 bg-white text-gray-700 px-4 py-2 rounded-full border border-gray-200 text-xs font-bold shadow-sm hover:border-black transition cursor-pointer"
            >
              <RefreshCw size={14} /> Refresh Data
            </button>
            <button
              onClick={async () => {
                await fetch("/api/admin/logout", { method: "POST" });
                router.push("/admin/login");
                router.refresh();
              }}
              className="flex items-center gap-1.5 bg-gray-900 text-white px-4 py-2 rounded-full text-xs font-bold shadow-sm hover:bg-red-600 transition cursor-pointer"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>

        {/* Analytics & Metrics Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Total Orders</span>
              <ShoppingBag size={18} className="text-primary" />
            </div>
            <p className="text-2xl font-heading font-black text-gray-900">
              {stats.totalOrdersCount}
            </p>
            <span className="text-[10px] text-gray-400 font-medium">Recorded in system</span>
          </div>

          <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Total Gross Sales</span>
              <DollarSign size={18} className="text-green-600" />
            </div>
            <p className="text-2xl font-heading font-black text-gray-900">
              ${stats.totalGrossRevenue.toFixed(2)}
            </p>
            <span className="text-[10px] text-green-600 font-bold">100% estimated revenue</span>
          </div>

          <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Deposits Paid (50%)</span>
              <TrendingUp size={18} className="text-primary" />
            </div>
            <p className="text-2xl font-heading font-black text-pink-600">
              ${stats.depositsCollected.toFixed(2)}
            </p>
            <span className="text-[10px] text-pink-600 font-bold">Collected online</span>
          </div>

          <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Pending Pickups</span>
              <Clock size={18} className="text-amber-500" />
            </div>
            <p className="text-2xl font-heading font-black text-amber-600">
              {stats.pendingPickups}
            </p>
            <span className="text-[10px] text-amber-600 font-bold">Active in kitchen</span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-2 sm:gap-3 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-5 py-2.5 rounded-full font-bold transition text-xs sm:text-sm cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === "orders"
                ? "bg-black text-white shadow-md scale-105"
                : "bg-white text-gray-600 border border-gray-200 hover:border-gray-400"
            }`}
          >
            📦 Kitchen Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("prep")}
            className={`px-5 py-2.5 rounded-full font-bold transition text-xs sm:text-sm cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === "prep"
                ? "bg-black text-white shadow-md scale-105"
                : "bg-white text-gray-600 border border-gray-200 hover:border-gray-400"
            }`}
          >
            <ChefHat size={16} /> Baker&apos;s Prep List ({kitchenPrepList.length} items)
          </button>
          <button
            onClick={() => setActiveTab("menu")}
            className={`px-5 py-2.5 rounded-full font-bold transition text-xs sm:text-sm cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === "menu"
                ? "bg-black text-white shadow-md scale-105"
                : "bg-white text-gray-600 border border-gray-200 hover:border-gray-400"
            }`}
          >
            🍩 Menu & Stock Manager ({products.length})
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
                  placeholder="Search customer, #ID, slot..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs focus:outline-none focus:border-pink-500 focus:bg-white transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 p-1 text-gray-400 hover:text-gray-600 rounded-full cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* Orders List */}
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl border border-dashed border-gray-200 text-center text-gray-400">
                  <p className="text-3xl mb-2">📦</p>
                  <p className="text-base font-bold text-gray-700">No orders matching filter</p>
                  <p className="text-xs text-gray-400 mt-1">Try resetting the filter or search query</p>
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
                              onClick={() => updateStatus(order.id, "Ready")}
                              disabled={isActionBusy}
                              className="text-xs font-bold px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition cursor-pointer"
                            >
                              Mark Ready 📦
                            </button>
                          )}
                          {order.status === "Ready" && (
                            <button
                              onClick={() => updateStatus(order.id, "Completed")}
                              disabled={isActionBusy}
                              className="text-xs font-bold px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white shadow-sm transition cursor-pointer flex items-center justify-center gap-1"
                            >
                              <CheckCircle2 size={14} /> Collected!
                            </button>
                          )}
                          {order.status === "Completed" && (
                            <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-gray-100 text-gray-500 text-center">
                              Order Completed ✅
                            </span>
                          )}

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => window.print()}
                              className="flex-1 text-[11px] font-bold p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                              title="Print Kitchen Ticket"
                            >
                              <Printer size={12} /> Slip
                            </button>
                            <button
                              onClick={() => deleteOrder(order.id)}
                              disabled={isActionBusy}
                              className="text-[11px] font-bold p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition cursor-pointer"
                              title="Delete / Cancel Order"
                            >
                              <Trash2 size={13} />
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
              <div className="text-center py-12 text-gray-400">
                <p className="text-3xl mb-2">✨</p>
                <p className="text-base font-bold text-gray-700">All prep complete!</p>
                <p className="text-xs text-gray-400 mt-1">No pending pastries in the kitchen queue right now.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {kitchenPrepList.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#FDFBF7] border border-gray-100 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 bg-white rounded-xl relative overflow-hidden flex-shrink-0 border border-gray-200">
                        <Image
                          src={item.image || "/donut-pink.png"}
                          alt={item.name}
                          fill
                          className="object-contain p-1"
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
                    <div className="w-16 h-16 bg-gray-50 rounded-xl relative overflow-hidden flex-shrink-0 border border-gray-100">
                      <Image
                        src={p.image || "/donut-pink.png"}
                        alt={p.name}
                        fill
                        className="object-contain p-1"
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
                      onClick={() => setEditingProduct(p)}
                      className="p-2 text-gray-500 hover:text-black hover:bg-gray-100 rounded-full transition cursor-pointer"
                      title="Edit Item Details"
                    >
                      <Edit3 size={16} />
                    </button>

                    {/* Stock Status Toggle */}
                    <button
                      onClick={() => toggleStock(p)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer shadow-xs ${
                        p.inStock
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-red-100 text-red-700 hover:bg-red-200"
                      }`}
                    >
                      {p.inStock ? "IN STOCK" : "SOLD OUT"}
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition cursor-pointer"
                      title="Delete item"
                    >
                      <Trash2 size={16} />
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
            className="bg-white rounded-[2.5rem] p-6 md:p-8 max-w-md w-full shadow-2xl border border-gray-100 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setEditingProduct(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-heading font-black text-gray-900 mb-1">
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
            className="bg-white rounded-[2.5rem] p-6 md:p-8 max-w-lg w-full shadow-2xl border border-gray-100 relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsAddingProduct(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
            >
              <X size={20} />
            </button>

            <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">
              Live Menu Manager
            </span>
            <h2 className="text-2xl font-heading font-black text-gray-900 mb-1">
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
                      <div className="relative w-8 h-8">
                        <Image src={preset.path} alt={preset.label} fill className="object-contain" />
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
                  <PlusCircle size={16} /> {isSavingNewProduct ? "Saving..." : "Add to Menu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}