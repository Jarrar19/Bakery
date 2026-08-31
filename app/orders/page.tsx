"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  RefreshCw,
  QrCode,
  X,
  Printer,
  Sparkles,
  Flame,
  PackageCheck,
  CheckCheck,
  FileText,
} from "lucide-react";
import Image from "next/image";

type OrderItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
};

type OrderDataStructure = {
  lineItems?: OrderItem[];
  specialNotes?: string;
  customerPhone?: string;
  depositAmount?: number;
  balanceDue?: number;
  paymentMethod?: string;
};

type Order = {
  id: string | number;
  date?: string;
  total: number | string;
  status: string;
  pickupTime: string;
  pickupDate?: string;
  items: string | OrderItem[] | OrderDataStructure;
  createdAt?: string;
  customer?: string;
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("my_bakery_orders");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
    }
    return [];
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedOrderPass, setSelectedOrderPass] = useState<Order | null>(null);

  const fetchAndSync = useCallback(async () => {
    if (typeof window === "undefined") return [];
    const saved = localStorage.getItem("my_bakery_orders");
    if (!saved) return [];

    let localOrders: Order[] = [];
    try {
      localOrders = JSON.parse(saved);
    } catch {
      localOrders = [];
    }

    const updatedOrders = await Promise.all(
      localOrders.map(async (order) => {
        if (typeof order.id === "number") {
          try {
            const res = await fetch(`/api/orders/${order.id}?t=${Date.now()}`, { cache: "no-store" });
            if (res.ok) {
              const serverOrder = await res.json();
              return { ...order, status: serverOrder.status };
            }
          } catch {
            // Keep local data on fetch failure
          }
        }
        return order;
      })
    );

    return updatedOrders;
  }, []);

  useEffect(() => {
    let isMounted = true;

    fetchAndSync().then((updated) => {
      if (isMounted && updated && updated.length > 0) {
        setOrders(updated);
        localStorage.setItem("my_bakery_orders", JSON.stringify(updated));
      }
    });

    return () => {
      isMounted = false;
    };
  }, [fetchAndSync]);

  const handleManualRefresh = async () => {
    setIsSyncing(true);
    const updated = await fetchAndSync();
    if (updated) {
      setOrders(updated);
      localStorage.setItem("my_bakery_orders", JSON.stringify(updated));
    }
    setIsSyncing(false);
  };

  // Helper to parse order payload
  const parseOrderContent = (
    rawItems: unknown
  ): { items: OrderItem[]; notes?: string; balance?: number } => {
    if (!rawItems) return { items: [] };
    if (Array.isArray(rawItems)) return { items: rawItems as OrderItem[] };

    if (typeof rawItems === "string") {
      try {
        const parsed = JSON.parse(rawItems);
        if (Array.isArray(parsed)) return { items: parsed };
        if (parsed && typeof parsed === "object") {
          return {
            items: (parsed as OrderDataStructure).lineItems || [],
            notes: (parsed as OrderDataStructure).specialNotes,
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
        balance: parsedObj.balanceDue,
      };
    }
    return { items: [] };
  };

  const getStageStep = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return 4;
      case "ready":
        return 3;
      case "preparing":
      case "baking":
        return 2;
      default:
        return 1;
    }
  };

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center text-center p-6">
        <div className="bg-white p-10 md:p-12 rounded-[2.5rem] shadow-sm border border-gray-100 max-w-md w-full">
          <div className="text-5xl mb-4">📦</div>
          <h1 className="text-3xl font-heading font-black text-gray-900 mb-3">No Past Orders</h1>
          <p className="text-gray-500 mb-8 text-sm leading-relaxed">
            You haven&apos;t placed any orders yet. Treat yourself to our daily handmade pastries!
          </p>
          <Link
            href="/"
            className="inline-block bg-primary text-white px-8 py-3.5 rounded-full font-bold shadow-md hover:bg-pink-600 transition cursor-pointer"
          >
            Start Ordering 🍩
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="p-2.5 bg-white rounded-full shadow-sm hover:scale-105 transition border border-gray-100 cursor-pointer"
            >
              <ArrowLeft size={18} />
            </Link>
            <div>
              <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">Live Order Tracker</span>
              <h1 className="text-3xl font-heading font-black text-gray-900">My Orders & Pickup Passes</h1>
            </div>
          </div>

          <button
            onClick={handleManualRefresh}
            className="text-xs sm:text-sm flex items-center gap-2 text-primary font-bold bg-pink-50 px-4 py-2.5 rounded-full hover:bg-pink-100 transition border border-pink-100 cursor-pointer"
          >
            <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} />
            {isSyncing ? "Syncing..." : "Refresh Status"}
          </button>
        </div>

        <div className="space-y-8">
          {orders.map((order) => {
            const { items: orderItems, notes, balance } = parseOrderContent(order.items);
            const stage = getStageStep(order.status);

            const displayDate = order.pickupTime || `${order.pickupDate || ""} ${order.pickupTime || ""}`;
            const displayDateString = order.createdAt
              ? new Date(order.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : order.date || "Recent Order";

            const calculatedRemaining =
              balance !== undefined ? balance : Number(order.total);

            return (
              <div
                key={order.id}
                className="bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-md transition"
              >
                {/* Header */}
                <div className="flex flex-wrap justify-between items-start mb-6 border-b border-gray-100 pb-4 gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-heading font-black text-xl text-gray-900">Order #{order.id}</span>
                      <span className="text-xs text-gray-400 font-medium">({displayDateString})</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Customer: <span className="font-bold text-gray-700">{order.customer || "Guest"}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setSelectedOrderPass(order)}
                      className="inline-flex items-center gap-1.5 bg-black text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-primary transition shadow-sm cursor-pointer"
                    >
                      <QrCode size={14} /> View Pickup Pass
                    </button>
                  </div>
                </div>

                {/* 4-Stage Visual Progress Timeline */}
                <div className="my-6 px-2">
                  <div className="relative flex items-center justify-between">
                    {/* Line connecting stages */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1.5 bg-gray-100 rounded-full z-0">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-700"
                        style={{
                          width:
                            stage === 4 ? "100%" : stage === 3 ? "66%" : stage === 2 ? "33%" : "0%",
                        }}
                      />
                    </div>

                    {/* Stage 1: Received */}
                    <div className="relative z-10 flex flex-col items-center">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-sm transition ${
                          stage >= 1 ? "bg-primary text-white" : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        <Sparkles size={16} />
                      </div>
                      <span className="text-[11px] font-bold text-gray-700 mt-2">Received</span>
                    </div>

                    {/* Stage 2: Baking */}
                    <div className="relative z-10 flex flex-col items-center">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-sm transition ${
                          stage >= 2 ? "bg-primary text-white animate-pulse" : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        <Flame size={16} />
                      </div>
                      <span className="text-[11px] font-bold text-gray-700 mt-2">Baking</span>
                    </div>

                    {/* Stage 3: Ready */}
                    <div className="relative z-10 flex flex-col items-center">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-sm transition ${
                          stage >= 3 ? "bg-blue-600 text-white ring-4 ring-blue-100" : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        <PackageCheck size={16} />
                      </div>
                      <span className="text-[11px] font-bold text-blue-700 mt-2">Ready for Pickup</span>
                    </div>

                    {/* Stage 4: Picked Up */}
                    <div className="relative z-10 flex flex-col items-center">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-sm transition ${
                          stage === 4 ? "bg-green-600 text-white ring-4 ring-green-100" : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        <CheckCheck size={16} />
                      </div>
                      <span className="text-[11px] font-bold text-gray-700 mt-2">Collected</span>
                    </div>
                  </div>
                </div>

                {/* Pickup Window and Notes */}
                <div className="grid sm:grid-cols-2 gap-3 mb-6">
                  <div className="bg-pink-50/60 p-3.5 rounded-2xl flex items-center gap-3 text-pink-900 text-xs border border-pink-100/60">
                    <Clock size={16} className="text-primary shrink-0" />
                    <div>
                      <span className="font-bold block">Scheduled Pickup</span>
                      <span>{displayDate}</span>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-3.5 rounded-2xl flex items-center justify-between text-xs border border-gray-100">
                    <div>
                      <span className="text-gray-400 font-bold block">50% Deposit Paid</span>
                      <span className="font-bold text-green-600">${Number(order.total).toFixed(2)}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-400 font-bold block">Remaining at Counter</span>
                      <span className="font-bold text-pink-600">${Number(calculatedRemaining).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {notes && (
                  <div className="bg-amber-50/70 border border-amber-200/60 p-3 rounded-xl mb-4 text-xs text-amber-900 flex items-start gap-2">
                    <FileText size={14} className="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Custom Cake Lettering / Instructions: </span>
                      <span className="italic">&ldquo;{notes}&rdquo;</span>
                    </div>
                  </div>
                )}

                {/* Items List */}
                <div className="space-y-2">
                  {orderItems.map((item: OrderItem, index: number) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50/60 p-2.5 rounded-xl border border-gray-100"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 bg-white rounded-lg relative overflow-hidden flex-shrink-0 border border-gray-100">
                          <Image
                            src={item.image || "/donut-pink.png"}
                            alt={item.name || "Pastry"}
                            fill
                            className="object-contain p-0.5"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-gray-900 truncate">{item.name}</p>
                          <p className="text-[10px] text-gray-400">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-gray-800">
                        ${(Number(item.price || 0) * (item.quantity || 1)).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DIGITAL PICKUP PASS MODAL */}
      {selectedOrderPass && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedOrderPass(null)}
        >
          <div
            className="bg-white rounded-[2.5rem] p-6 md:p-8 max-w-sm w-full shadow-2xl border border-gray-100 relative text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedOrderPass(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
            >
              <X size={20} />
            </button>

            <span className="inline-block bg-pink-100 text-pink-700 text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              Store Pickup Pass
            </span>

            <h2 className="text-2xl font-heading font-black text-gray-900">
              Order #{selectedOrderPass.id}
            </h2>
            <p className="text-xs text-gray-500 mb-6">
              Present this pass at the SweetSpot pickup window
            </p>

            {/* Generated Visual QR Code Card */}
            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-200 inline-block mb-6 shadow-inner">
              <div className="w-44 h-44 bg-white p-2 rounded-2xl mx-auto flex items-center justify-center border border-gray-200 shadow-sm relative">
                {/* Clean SVG QR Pattern Representation */}
                <svg viewBox="0 0 100 100" className="w-full h-full text-gray-900" fill="currentColor">
                  {/* Position squares */}
                  <rect x="5" y="5" width="26" height="26" rx="4" />
                  <rect x="9" y="9" width="18" height="18" fill="white" />
                  <rect x="13" y="13" width="10" height="10" />

                  <rect x="69" y="5" width="26" height="26" rx="4" />
                  <rect x="73" y="9" width="18" height="18" fill="white" />
                  <rect x="77" y="13" width="10" height="10" />

                  <rect x="5" y="69" width="26" height="26" rx="4" />
                  <rect x="9" y="73" width="18" height="18" fill="white" />
                  <rect x="13" y="77" width="10" height="10" />

                  {/* Data grids & bakery center logo */}
                  <rect x="36" y="8" width="6" height="6" />
                  <rect x="46" y="14" width="6" height="6" />
                  <rect x="56" y="8" width="6" height="6" />
                  <rect x="36" y="24" width="6" height="6" />
                  <rect x="48" y="24" width="8" height="8" />

                  <rect x="8" y="38" width="8" height="8" />
                  <rect x="22" y="44" width="6" height="6" />
                  <rect x="36" y="38" width="6" height="6" />
                  <rect x="46" y="46" width="8" height="8" />
                  <rect x="60" y="38" width="6" height="6" />
                  <rect x="72" y="44" width="8" height="8" />
                  <rect x="86" y="38" width="6" height="6" />

                  <rect x="38" y="60" width="8" height="8" />
                  <rect x="52" y="60" width="6" height="6" />
                  <rect x="64" y="68" width="6" height="6" />
                  <rect x="76" y="60" width="8" height="8" />
                  <rect x="86" y="74" width="6" height="6" />

                  <rect x="38" y="74" width="6" height="6" />
                  <rect x="48" y="84" width="8" height="8" />
                  <rect x="60" y="78" width="6" height="6" />
                  <rect x="74" y="84" width="8" height="8" />
                </svg>
              </div>
              <p className="text-[10px] font-mono font-bold text-gray-400 mt-2 tracking-widest uppercase">
                ID: SP-{selectedOrderPass.id}-PASS
              </p>
            </div>

            {/* Pass Summary Details */}
            <div className="bg-[#FAFAFA] p-4 rounded-2xl text-left text-xs space-y-2 border border-gray-100 mb-6">
              <div className="flex justify-between text-gray-500">
                <span>Customer</span>
                <span className="font-bold text-gray-800">{selectedOrderPass.customer || "Guest"}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Pickup Slot</span>
                <span className="font-bold text-gray-800">{selectedOrderPass.pickupTime}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>50% Deposit Paid</span>
                <span className="font-bold text-green-600">${Number(selectedOrderPass.total).toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-gray-200 text-pink-600 font-bold">
                <span>Balance Due at Counter</span>
                <span>${Number(selectedOrderPass.total).toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full bg-black text-white py-3 rounded-full font-bold text-xs hover:bg-gray-800 transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Printer size={14} /> Print Receipt / Pass
            </button>
          </div>
        </div>
      )}
    </div>
  );
}