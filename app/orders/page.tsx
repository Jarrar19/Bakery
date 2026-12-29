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
  Package,
} from "lucide-react";
import Image from "next/image";
import OrderQrCode from "@/app/components/OrderQrCode";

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
  pickupToken?: string;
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
        if (typeof order.id === "number" && order.pickupToken) {
          try {
            const res = await fetch(
              `/api/orders/${order.id}?token=${encodeURIComponent(order.pickupToken)}&t=${Date.now()}`,
              { cache: "no-store" }
            );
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

  useEffect(() => {
    if (!selectedOrderPass) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedOrderPass(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedOrderPass]);

  const handleManualRefresh = async () => {
    setIsSyncing(true);
    const updated = await fetchAndSync();
    if (updated) {
      setOrders(updated);
      localStorage.setItem("my_bakery_orders", JSON.stringify(updated));
    }
    setIsSyncing(false);
  };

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
      <div className="min-h-screen bg-[#F6F1E8] flex flex-col items-center justify-center text-center p-6">
        <div className="bg-[#FFFDF9] p-10 md:p-12 border border-[#DFD3C3] max-w-md w-full">
          <div className="w-14 h-14 border border-[#DFD3C3] bg-[#F6F1E8] text-[#9A4A28] flex items-center justify-center mx-auto mb-5">
            <Package size={24} aria-hidden="true" />
          </div>
          <h1 className="font-heading text-3xl font-medium text-[#231712] mb-3">
            No Past Orders
          </h1>
          <p className="text-[#635147] mb-8 text-sm leading-relaxed">
            You have not placed any pre-orders yet. Reserve fresh pastries from today&apos;s bake.
          </p>
          <Link
            href="/"
            className="min-h-12 px-8 bg-[#231712] hover:bg-[#9A4A28] text-[#F6F1E8] text-xs font-semibold uppercase tracking-[0.2em] inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
          >
            Browse Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F1E8] px-5 md:px-10 py-12 md:py-16">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10 pb-6 border-b border-[#DFD3C3]">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#635147] hover:text-[#231712] mb-4 transition-colors"
            >
              <ArrowLeft size={14} aria-hidden="true" /> Back to Menu
            </Link>
            <p className="text-[11px] font-semibold text-[#9A4A28] uppercase tracking-[0.26em]">
              Live Order Tracker
            </p>
            <h1 className="font-heading text-3xl md:text-5xl font-medium text-[#231712] mt-1">
              Orders & Pickup Passes
            </h1>
          </div>

          <button
            type="button"
            onClick={handleManualRefresh}
            className="min-h-11 px-5 text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2 border border-[#DFD3C3] bg-[#FFFDF9] text-[#231712] hover:border-[#9A4A28] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
          >
            <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} aria-hidden="true" />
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
              <article
                key={order.id}
                className="bg-[#FFFDF9] p-6 md:p-8 border border-[#DFD3C3]"
              >
                <div className="flex flex-wrap justify-between items-start mb-6 border-b border-[#EDE4D6] pb-5 gap-4">
                  <div>
                    <div className="flex items-baseline gap-3 mb-1">
                      <span className="font-heading text-2xl font-medium text-[#231712]">
                        Order #{order.id}
                      </span>
                      <span className="text-xs text-[#635147]">{displayDateString}</span>
                    </div>
                    <p className="text-xs text-[#635147]">
                      Guest: <span className="font-semibold text-[#231712]">{order.customer || "Guest"}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedOrderPass(order)}
                    className="min-h-11 px-5 bg-[#231712] hover:bg-[#9A4A28] text-[#F6F1E8] text-[11px] font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
                  >
                    <QrCode size={15} aria-hidden="true" /> View Pickup Pass
                  </button>
                </div>

                {/* 4-Stage Progress Timeline */}
                <div className="my-8 px-2">
                  <div className="relative flex items-center justify-between">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-[#EDE4D6] z-0">
                      <div
                        className="h-full bg-[#9A4A28] transition-all duration-700"
                        style={{
                          width:
                            stage === 4 ? "100%" : stage === 3 ? "66%" : stage === 2 ? "33%" : "0%",
                        }}
                      />
                    </div>

                    {[
                      { step: 1, label: "Received", Icon: Sparkles },
                      { step: 2, label: "Baking", Icon: Flame },
                      { step: 3, label: "Ready", Icon: PackageCheck },
                      { step: 4, label: "Collected", Icon: CheckCheck },
                    ].map(({ step, label, Icon }) => {
                      const active = stage >= step;
                      return (
                        <div key={step} className="relative z-10 flex flex-col items-center">
                          <div
                            className={`w-10 h-10 flex items-center justify-center border transition-colors ${
                              active
                                ? step === 4
                                  ? "bg-[#4B5A45] border-[#4B5A45] text-[#FFFDF9]"
                                  : "bg-[#231712] border-[#231712] text-[#F6F1E8]"
                                : "bg-[#FFFDF9] border-[#DFD3C3] text-[#635147]"
                            }`}
                          >
                            <Icon size={16} aria-hidden="true" />
                          </div>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#231712] mt-2">
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 mb-6">
                  <div className="bg-[#F6F1E8] p-4 border border-[#DFD3C3] flex items-center gap-3 text-xs">
                    <Clock size={16} className="text-[#9A4A28] shrink-0" aria-hidden="true" />
                    <div>
                      <span className="uppercase tracking-[0.16em] text-[#635147] block">
                        Scheduled Pickup
                      </span>
                      <span className="font-semibold text-[#231712]">{displayDate}</span>
                    </div>
                  </div>

                  <div className="bg-[#F6F1E8] p-4 border border-[#DFD3C3] flex items-center justify-between text-xs">
                    <div>
                      <span className="uppercase tracking-[0.14em] text-[#635147] block">Deposit</span>
                      <span className="font-semibold text-[#4B5A45]">${Number(order.total).toFixed(2)}</span>
                    </div>
                    <div className="text-right">
                      <span className="uppercase tracking-[0.14em] text-[#635147] block">Balance Due</span>
                      <span className="font-semibold text-[#9A4A28]">
                        ${Number(calculatedRemaining).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {notes && (
                  <div className="bg-[#EDE4D6]/60 border border-[#DFD3C3] p-3.5 mb-5 text-xs text-[#231712] flex items-start gap-2">
                    <FileText size={14} className="text-[#9A4A28] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <span className="font-semibold uppercase tracking-[0.12em]">Instructions: </span>
                      <span className="italic">&ldquo;{notes}&rdquo;</span>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {orderItems.map((item: OrderItem, index: number) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-[#F6F1E8]/60 p-3 border border-[#EDE4D6]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-14 bg-[#EDE4D6] relative overflow-hidden shrink-0">
                          <Image
                            src={item.image || "/images/donut-berry.jpg"}
                            alt={item.name || "Pastry"}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-heading text-sm font-medium text-[#231712] truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#635147]">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-[#231712]">
                        ${(Number(item.price || 0) * (item.quantity || 1)).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* DIGITAL PICKUP PASS MODAL */}
      {selectedOrderPass && (
        <div
          className="fixed inset-0 bg-[#1A100C]/65 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedOrderPass(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pickup-pass-title"
            className="bg-[#FFFDF9] border border-[#DFD3C3] p-7 md:p-9 max-w-sm w-full shadow-2xl relative text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close pickup pass"
              onClick={() => setSelectedOrderPass(null)}
              className="absolute top-4 right-4 w-10 h-10 text-[#635147] hover:text-[#231712] hover:bg-[#EDE4D6] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
            >
              <X size={20} aria-hidden="true" />
            </button>

            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9A4A28] mb-2">
              Store Pickup Pass
            </p>
            <h2 id="pickup-pass-title" className="font-heading text-3xl font-medium text-[#231712]">
              Order #{selectedOrderPass.id}
            </h2>
            <p className="text-xs text-[#635147] mt-1 mb-6">
              Present this pass at the SweetSpot express counter
            </p>

            <div className="bg-[#F6F1E8] p-5 border border-[#DFD3C3] inline-block mb-6">
              <div className="w-44 h-44 bg-[#FFFDF9] p-2 flex items-center justify-center border border-[#EDE4D6]">
                <OrderQrCode
                  size={160}
                  value={JSON.stringify({
                    orderId: selectedOrderPass.id,
                    token: selectedOrderPass.pickupToken || null,
                    pickupTime: selectedOrderPass.pickupTime,
                  })}
                  alt={`Pickup QR code for Order #${selectedOrderPass.id}`}
                />
              </div>
              <p className="text-[10px] font-mono font-semibold text-[#635147] mt-2.5 tracking-widest uppercase">
                ID: SP-{selectedOrderPass.id}-
                {(selectedOrderPass.pickupToken || "PASS").slice(0, 8).toUpperCase()}
              </p>
            </div>

            <div className="bg-[#F6F1E8] p-4 text-left text-xs space-y-2 border border-[#DFD3C3] mb-6">
              <div className="flex justify-between text-[#635147]">
                <span>Guest</span>
                <span className="font-semibold text-[#231712]">{selectedOrderPass.customer || "Guest"}</span>
              </div>
              <div className="flex justify-between text-[#635147]">
                <span>Pickup Slot</span>
                <span className="font-semibold text-[#231712]">{selectedOrderPass.pickupTime}</span>
              </div>
              <div className="flex justify-between text-[#635147]">
                <span>50% Deposit</span>
                <span className="font-semibold text-[#4B5A45]">${Number(selectedOrderPass.total).toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#DFD3C3] text-[#9A4A28] font-semibold">
                <span>Balance Due at Counter</span>
                <span>${Number(selectedOrderPass.total).toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full min-h-12 bg-[#231712] hover:bg-[#9A4A28] text-[#F6F1E8] text-xs font-semibold uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer size={15} aria-hidden="true" /> Print Receipt / Pass
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
