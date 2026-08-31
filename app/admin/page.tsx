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
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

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
};

type OrderDataStructure = {
  lineItems?: OrderLineItem[];
  specialNotes?: string;
  customerPhone?: string;
  depositAmount?: number;
  balanceDue?: number;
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

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<"orders" | "menu">("orders");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  // Edit Modal State
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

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
      console.error(e);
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
      console.error(e);
    }
  };

  // KPI Analytics Computations
  const stats = useMemo(() => {
    const totalOrdersCount = orders.length;
    const depositsCollected = orders.reduce(
      (sum, o) => sum + Number(o.total || 0),
      0
    );
    const totalGrossRevenue = depositsCollected * 2; // Since deposit is 50%
    const pendingPickups = orders.filter(
      (o) => o.status !== "Completed"
    ).length;

    return {
      totalOrdersCount,
      depositsCollected,
      totalGrossRevenue,
      pendingPickups,
    };
  }, [orders]);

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

  // 2. Delete Product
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

  // 3. Toggle Stock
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

  // 4. Save Edited Product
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

  // Helper to parse order payload
  const parseOrderContent = (
    rawItems: unknown
  ): { items: OrderLineItem[]; notes?: string; phone?: string } => {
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
      };
    }
    return { items: [] };
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">
              Store Command Center
            </span>
            <h1 className="text-3xl md:text-4xl font-heading font-black text-gray-900">
              Admin Dashboard 🔒
            </h1>
          </div>
          <button
            onClick={() => {
              fetchOrders();
              fetchProducts();
            }}
            className="flex items-center gap-2 bg-white text-gray-700 px-4 py-2 rounded-full border border-gray-200 text-sm font-bold shadow-sm hover:border-black transition cursor-pointer"
          >
            <RefreshCw size={14} /> Refresh Data
          </button>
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
              <span className="text-xs font-bold uppercase tracking-wider">Total Gross Value</span>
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
        <div className="flex gap-3 mb-8">
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-6 py-3 rounded-full font-bold transition text-sm cursor-pointer ${
              activeTab === "orders"
                ? "bg-black text-white shadow-md"
                : "bg-white text-gray-600 border border-gray-200 hover:border-gray-400"
            }`}
          >
            📦 Incoming Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("menu")}
            className={`px-6 py-3 rounded-full font-bold transition text-sm cursor-pointer ${
              activeTab === "menu"
                ? "bg-black text-white shadow-md"
                : "bg-white text-gray-600 border border-gray-200 hover:border-gray-400"
            }`}
          >
            🍩 Manage Menu Items ({products.length})
          </button>
        </div>

        {/* --- ORDERS TAB --- */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-gray-100 text-center text-gray-400">
                <p className="text-lg">No active orders yet.</p>
              </div>
            ) : (
              orders.map((order) => {
                const { items, notes, phone } = parseOrderContent(order.items);
                const isActionBusy = actionLoadingId === order.id;

                return (
                  <div
                    key={order.id}
                    className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:shadow-md transition"
                  >
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <span className="font-heading font-black text-xl text-gray-900">
                          Order #{order.id}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            order.status === "Completed"
                              ? "bg-green-100 text-green-800"
                              : order.status === "Ready"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <p className="text-gray-600 text-sm flex items-center gap-2">
                        <Clock size={14} className="text-primary" /> Pickup:{" "}
                        <span className="font-bold text-gray-900">{order.pickupTime}</span>
                      </p>

                      <p className="text-sm text-gray-500 font-medium">
                        Customer:{" "}
                        <span className="text-gray-800 font-semibold">
                          {order.customer || "Guest"}
                        </span>
                        {phone && <span className="text-gray-400 text-xs ml-2">({phone})</span>}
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

                      <div className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded-xl">
                        {Array.isArray(items) &&
                          items.map((i) => `${i.quantity}x ${i.name}`).join(" • ")}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end pt-4 md:pt-0 border-t md:border-t-0 border-gray-100 shrink-0">
                      <div className="text-left md:text-right mr-2">
                        <p className="text-2xl font-bold text-primary">
                          ${Number(order.total).toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-400 font-bold uppercase">50% Deposit Paid</p>
                      </div>

                      <div className="flex flex-col gap-2 shrink-0">
                        <button
                          onClick={() => updateStatus(order.id, "Ready")}
                          disabled={isActionBusy || order.status === "Ready"}
                          className={`text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer ${
                            order.status === "Ready"
                              ? "bg-blue-100 text-blue-400 cursor-not-allowed"
                              : "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                          }`}
                        >
                          Mark Ready
                        </button>
                        <button
                          onClick={() => updateStatus(order.id, "Completed")}
                          disabled={isActionBusy || order.status === "Completed"}
                          className={`text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer ${
                            order.status === "Completed"
                              ? "bg-green-100 text-green-400 cursor-not-allowed"
                              : "bg-green-600 hover:bg-green-700 text-white shadow-sm"
                          }`}
                        >
                          Complete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* --- MENU TAB --- */}
        {activeTab === "menu" && (
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-heading font-bold text-gray-900">
                  Current Menu Offerings
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Edit prices, toggle stock availability, or delete items
                </p>
              </div>
              <Link
                href="/add-product"
                className="flex items-center gap-2 bg-primary hover:bg-pink-600 text-white px-5 py-2.5 rounded-full font-bold text-sm shadow-md transition cursor-pointer"
              >
                <PlusCircle size={16} /> Add New Item
              </Link>
            </div>

            <div className="space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className={`flex justify-between items-center border p-4 rounded-2xl transition ${
                    p.inStock ? "border-gray-100 bg-white" : "border-red-100 bg-red-50/50"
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
                      className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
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
                      className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition cursor-pointer"
                      title="Delete item"
                    >
                      <Trash2 size={18} />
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
    </div>
  );
}