"use client";

import { useCart } from "@/app/context/CartContext";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  ShieldCheck,
  ShoppingBag,
  Store,
  FileText,
  AlertCircle,
  Wallet,
  Package,
  Lock,
} from "lucide-react";
import Image from "next/image";
import OrderQrCode from "@/app/components/OrderQrCode";

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"counter" | "pickup">("counter");

  // Error State for Pickup & Submission
  const [timeError, setTimeError] = useState("");
  const [checkoutError, setCheckoutError] = useState("");

  // Store the final details here so they don't disappear when cart clears
  const [successData, setSuccessData] = useState<{
    orderId: number | string;
    pickupToken?: string;
    customer: string;
    date: string;
    time: string;
    deposit: number;
    balance: number;
    notes?: string;
  } | null>(null);

  const today = new Date().toISOString().split("T")[0];

  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const payNowTotal = subtotal * 0.5;
  const payLaterTotal = subtotal - payNowTotal;

  const validatePickupTime = (time: string) => {
    setPickupTime(time);
    if (!time) {
      setTimeError("");
      return;
    }
    const [hourStr, minStr] = time.split(":");
    const hour = parseInt(hourStr, 10);
    const min = parseInt(minStr, 10);
    const totalMinutes = hour * 60 + min;

    if (totalMinutes < 480 || totalMinutes > 1110) {
      setTimeError("Pickup hours are between 8:00 AM and 6:30 PM.");
    } else {
      setTimeError("");
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError("");

    if (timeError) {
      setCheckoutError("Please select a pickup time within our operating hours (8:00 AM – 6:30 PM).");
      return;
    }

    setIsSubmitting(true);

    const customerFullName = `${firstName} ${lastName}`.trim() || "Guest Customer";
    const formattedPickup = `${pickupDate} at ${pickupTime}`;

    const orderData = {
      customerName: customerFullName,
      customerEmail: email.trim(),
      pickupTime: formattedPickup,
      items: {
        lineItems: items.map((item) => ({ id: item.id, quantity: item.quantity })),
        customerPhone: phone,
        specialNotes: specialNotes.trim(),
        paymentMethod: paymentMethod,
      },
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const savedOrder = await response.json();
        const serverDeposit = Number(savedOrder.total);

        try {
          const existingOrders = JSON.parse(localStorage.getItem("my_bakery_orders") || "[]");
          localStorage.setItem("my_bakery_orders", JSON.stringify([savedOrder, ...existingOrders]));
        } catch (err) {
          console.error("Failed to save local order", err);
        }

        setSuccessData({
          orderId: savedOrder.id,
          pickupToken: savedOrder.pickupToken,
          customer: customerFullName,
          date: pickupDate,
          time: pickupTime,
          deposit: serverDeposit,
          balance: Math.max(0, subtotal - serverDeposit),
          notes: specialNotes.trim(),
        });

        clearCart();
        setIsSuccess(true);
      } else {
        const errData = await response.json().catch(() => ({}));
        setCheckoutError(errData.error || "Failed to place order. Please try again.");
      }
    } catch (error) {
      console.error(error);
      setCheckoutError("Network error while placing order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess && successData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F1E8] text-center px-5 py-16">
        <div className="bg-[#FFFDF9] p-8 md:p-12 max-w-lg w-full border border-[#DFD3C3]">
          <div className="w-14 h-14 bg-[#4B5A45]/10 text-[#4B5A45] border border-[#4B5A45]/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-7 h-7" aria-hidden="true" />
          </div>

          <p className="text-[11px] font-semibold text-[#9A4A28] uppercase tracking-[0.26em]">
            Order Confirmed
          </p>
          <h1 className="font-heading text-3xl md:text-4xl font-medium text-[#231712] mt-2 mb-2">
            Order #{successData.orderId} Reserved
          </h1>
          <p className="text-[#635147] mb-6 text-sm">
            Thank you, <span className="font-semibold text-[#231712]">{successData.customer}</span>. Our bakehouse has received your pre-order.
          </p>

          <div className="bg-[#F6F1E8] p-5 border border-[#DFD3C3] inline-block mb-6">
            <OrderQrCode
              size={140}
              value={JSON.stringify({
                orderId: successData.orderId,
                token: successData.pickupToken || null,
                pickupTime: `${successData.date} at ${successData.time}`,
              })}
              alt={`Pickup QR code for Order #${successData.orderId}`}
            />
            <p className="text-[10px] font-mono font-semibold text-[#635147] mt-2.5 tracking-widest uppercase">
              PASS: SP-{successData.orderId}-
              {(successData.pickupToken || "PASS").slice(0, 8).toUpperCase()}
            </p>
          </div>

          <div className="bg-[#F6F1E8] p-5 text-left space-y-3 mb-7 border border-[#DFD3C3] text-sm">
            <div className="flex justify-between items-center text-[#635147]">
              <span className="flex items-center gap-1.5">
                <Clock size={15} className="text-[#9A4A28]" aria-hidden="true" /> Scheduled Pickup
              </span>
              <span className="font-semibold text-[#231712]">
                {successData.date} at {successData.time}
              </span>
            </div>
            <div className="flex justify-between items-center text-[#635147]">
              <span>50% Advance Deposit</span>
              <span className="font-semibold text-[#4B5A45]">${successData.deposit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-[#DFD3C3] font-semibold text-[#231712]">
              <span>Balance Due at Pickup</span>
              <span className="text-[#9A4A28]">${successData.balance.toFixed(2)}</span>
            </div>

            {successData.notes && (
              <div className="pt-3 border-t border-[#DFD3C3] text-xs text-[#635147]">
                <span className="font-semibold uppercase tracking-[0.16em] text-[#231712] block mb-1">
                  Special Instructions
                </span>
                <p className="italic bg-[#FFFDF9] p-2.5 border border-[#EDE4D6]">
                  &ldquo;{successData.notes}&rdquo;
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/orders"
              className="flex-1 min-h-12 bg-[#231712] hover:bg-[#9A4A28] text-[#F6F1E8] px-6 text-xs font-semibold uppercase tracking-[0.18em] transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
            >
              <Package size={15} aria-hidden="true" /> Track Order
            </Link>
            <Link
              href="/"
              className="flex-1 min-h-12 border border-[#DFD3C3] bg-[#FFFDF9] text-[#231712] hover:border-[#231712] px-6 text-xs font-semibold uppercase tracking-[0.18em] transition-colors inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
            >
              Back to Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F1E8] p-6">
        <div className="text-center bg-[#FFFDF9] p-10 md:p-12 border border-[#DFD3C3] max-w-md w-full">
          <div className="w-14 h-14 border border-[#DFD3C3] bg-[#F6F1E8] text-[#9A4A28] flex items-center justify-center mx-auto mb-5">
            <ShoppingBag size={24} aria-hidden="true" />
          </div>
          <h1 className="font-heading text-3xl font-medium text-[#231712] mb-2">
            Your bag is empty
          </h1>
          <p className="text-[#635147] text-sm mb-7">
            Select your favorite pastries from today&apos;s bake to proceed with checkout.
          </p>
          <Link
            href="/"
            className="min-h-12 px-8 bg-[#231712] text-[#F6F1E8] hover:bg-[#9A4A28] text-xs font-semibold uppercase tracking-[0.2em] inline-flex items-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
          >
            Explore Bakehouse Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F1E8] px-5 md:px-10 py-12 md:py-16">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-start">
        {/* LEFT: FORM */}
        <div className="lg:col-span-7">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#635147] mb-8 hover:text-[#231712] transition-colors"
          >
            <ArrowLeft size={15} aria-hidden="true" /> Back to Menu
          </Link>

          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A4A28] mb-2">
            Timed Counter Pickup
          </p>
          <h1 className="font-heading text-3xl md:text-5xl font-medium text-[#231712] mb-3 tracking-tight">
            Pre-Order Checkout
          </h1>
          <p className="text-[#635147] text-sm mb-8">
            Reserve today&apos;s baked goods with a 50% deposit. Prices and availability are verified directly on the server.
          </p>

          <form
            onSubmit={handleCheckout}
            className="space-y-8 bg-[#FFFDF9] p-7 md:p-10 border border-[#DFD3C3]"
          >
            {/* 1. Customer Details */}
            <div className="space-y-4">
              <h2 className="font-heading text-xl font-medium text-[#231712]">
                1. Contact Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
                    First Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Jane"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] placeholder:text-[#635147]/70 focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
                    Last Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Doe"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] placeholder:text-[#635147]/70 focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="jane.doe@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] placeholder:text-[#635147]/70 focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
                    Phone (optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="(555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] placeholder:text-[#635147]/70 focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* 2. Pickup Slot */}
            <div className="space-y-4 pt-6 border-t border-[#EDE4D6]">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="font-heading text-xl font-medium text-[#231712] flex items-center gap-2">
                  <Clock size={18} className="text-[#9A4A28]" aria-hidden="true" /> 2. Pickup Slot
                </h2>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A4A28] bg-[#F6F1E8] border border-[#DFD3C3] px-2.5 py-1">
                  8:00 AM – 6:30 PM
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
                    Pickup Date
                  </label>
                  <input
                    required
                    type="date"
                    min={today}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm font-semibold text-[#231712] focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
                    Pickup Time
                  </label>
                  <input
                    required
                    type="time"
                    min="08:00"
                    max="18:30"
                    value={pickupTime}
                    onChange={(e) => validatePickupTime(e.target.value)}
                    className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm font-semibold text-[#231712] focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
                  />
                </div>
              </div>

              {timeError && (
                <p className="text-xs text-red-700 flex items-center gap-1.5 font-medium bg-red-50 border border-red-200 p-3">
                  <AlertCircle size={15} aria-hidden="true" /> {timeError}
                </p>
              )}
            </div>

            {/* 3. Notes */}
            <div className="space-y-2 pt-6 border-t border-[#EDE4D6]">
              <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] flex items-center gap-1.5">
                <FileText size={14} className="text-[#9A4A28]" aria-hidden="true" /> 3. Special Instructions / Cake Lettering (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g., Happy Birthday message or nut-free separate box."
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] placeholder:text-[#635147]/70 focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
              />
            </div>

            {/* 4. Payment Option */}
            <div className="space-y-4 pt-6 border-t border-[#EDE4D6]">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="font-heading text-xl font-medium text-[#231712] flex items-center gap-2">
                  <ShieldCheck size={18} className="text-[#9A4A28]" aria-hidden="true" /> 4. Deposit & Payment Option
                </h2>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#635147] border border-[#DFD3C3] bg-[#F6F1E8] px-2.5 py-1">
                  Stripe online checkout coming soon
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("counter")}
                  className={`p-4 border flex items-center gap-3 text-left text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] ${
                    paymentMethod === "counter"
                      ? "border-[#9A4A28] bg-[#F6F1E8] text-[#231712]"
                      : "border-[#DFD3C3] bg-[#FFFDF9] text-[#635147] hover:border-[#231712]"
                  }`}
                >
                  <Store size={18} className="shrink-0 text-[#9A4A28]" aria-hidden="true" />
                  <div>
                    <div>Pay 50% Deposit at Counter</div>
                    <div className="text-[11px] font-normal text-[#635147] mt-0.5">
                      Confirm in-store before baking
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("pickup")}
                  className={`p-4 border flex items-center gap-3 text-left text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] ${
                    paymentMethod === "pickup"
                      ? "border-[#9A4A28] bg-[#F6F1E8] text-[#231712]"
                      : "border-[#DFD3C3] bg-[#FFFDF9] text-[#635147] hover:border-[#231712]"
                  }`}
                >
                  <Wallet size={18} className="shrink-0 text-[#9A4A28]" aria-hidden="true" />
                  <div>
                    <div>Reserve & Pay on Pickup</div>
                    <div className="text-[11px] font-normal text-[#635147] mt-0.5">
                      Card or cash at pickup window
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {checkoutError && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                <span>{checkoutError}</span>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-14 bg-[#231712] hover:bg-[#9A4A28] text-[#F6F1E8] text-xs font-semibold uppercase tracking-[0.22em] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2"
              >
                <ShieldCheck size={17} aria-hidden="true" />
                {isSubmitting
                  ? "Confirming Pre-Order..."
                  : `Confirm Pre-Order (50% Deposit: $${payNowTotal.toFixed(2)})`}
              </button>
              <p className="text-center text-xs text-[#635147] mt-3 flex items-center justify-center gap-1.5">
                <Lock size={13} aria-hidden="true" />
                <span>Server-verified pricing & stock · Remaining ${payLaterTotal.toFixed(2)} due on pickup</span>
              </p>
            </div>
          </form>
        </div>

        {/* RIGHT: ORDER SUMMARY */}
        <div className="lg:col-span-5 bg-[#FFFDF9] p-6 md:p-8 border border-[#DFD3C3] sticky top-28">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#EDE4D6]">
            <h2 className="font-heading text-2xl font-medium text-[#231712]">
              Order Summary
            </h2>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#635147]">
              {items.length} {items.length === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="space-y-4 mb-6 max-h-[320px] overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between items-center border-b border-[#EDE4D6] pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-20 bg-[#EDE4D6] relative overflow-hidden shrink-0">
                    <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div>
                    <p className="font-heading text-base font-medium text-[#231712] leading-tight">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#635147] mt-1">
                      ${Number(item.price).toFixed(2)} × {item.quantity}
                    </p>
                  </div>
                </div>
                <p className="font-semibold text-sm text-[#231712]">
                  ${(Number(item.price) * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-[#F6F1E8] p-5 space-y-2.5 border border-[#DFD3C3] text-sm">
            <div className="flex justify-between text-[#635147]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#231712]">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#9A4A28] font-semibold text-xs">
              <span>50% Advance Deposit</span>
              <span>${payNowTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#635147] text-xs">
              <span>Balance at Pickup Window</span>
              <span>${payLaterTotal.toFixed(2)}</span>
            </div>
            <div className="border-t border-[#DFD3C3] pt-3 mt-1 flex justify-between items-baseline text-[#231712]">
              <span className="font-heading text-lg">Due Now</span>
              <span className="font-semibold text-2xl">${payNowTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
