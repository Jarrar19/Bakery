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

  // Today in YYYY-MM-DD format for min date
  const today = new Date().toISOString().split("T")[0];

  // Math Logic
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

    // 08:00 (480) to 18:30 (1110)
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

    // Send line item IDs + quantities; server computes authoritative prices & checks stock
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

        // Save to local storage for "My Orders" history (including pickupToken for status sync)
        try {
          const existingOrders = JSON.parse(localStorage.getItem("my_bakery_orders") || "[]");
          localStorage.setItem("my_bakery_orders", JSON.stringify([savedOrder, ...existingOrders]));
        } catch (err) {
          console.error("Failed to save local order", err);
        }

        // Save confirmation data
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDFBF7] text-center p-6 py-16">
        <div className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl max-w-lg w-full border border-gray-100 animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <CheckCircle className="w-10 h-10" />
          </div>

          <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">Order Confirmed</span>
          <h1 className="text-3xl font-heading font-black text-gray-900 mt-1 mb-2">
            Order #{successData.orderId} Placed!
          </h1>
          <p className="text-gray-500 mb-5 text-sm">
            Thank you, <span className="font-bold text-gray-800">{successData.customer}</span>! We are preparing your fresh pastries.
          </p>

          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 inline-block mb-5">
            <OrderQrCode
              size={132}
              value={JSON.stringify({
                orderId: successData.orderId,
                token: successData.pickupToken || null,
                pickupTime: `${successData.date} at ${successData.time}`,
              })}
              alt={`Pickup QR code for Order #${successData.orderId}`}
            />
            <p className="text-[10px] font-mono font-bold text-gray-400 mt-2 tracking-widest uppercase">
              PASS: SP-{successData.orderId}-
              {(successData.pickupToken || "PASS").slice(0, 8).toUpperCase()}
            </p>
          </div>

          <div className="bg-gray-50 p-5 rounded-2xl text-left space-y-3 mb-6 border border-gray-100 text-sm">
            <div className="flex justify-between items-center text-gray-600">
              <span className="flex items-center gap-1.5 font-medium">
                <Clock size={16} className="text-primary" /> Scheduled Pickup
              </span>
              <span className="font-bold text-gray-900">
                {successData.date} at {successData.time}
              </span>
            </div>
            <div className="flex justify-between items-center text-gray-600">
              <span>50% Deposit Paid</span>
              <span className="font-bold text-green-600">${successData.deposit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-200 font-bold text-pink-600">
              <span>Balance Due at Store Pickup</span>
              <span>${successData.balance.toFixed(2)}</span>
            </div>

            {successData.notes && (
              <div className="pt-2 border-t border-gray-200 text-xs text-gray-500">
                <span className="font-bold text-gray-700 block mb-0.5">Special Instructions:</span>
                <p className="italic bg-white p-2 rounded-lg border border-gray-100">&ldquo;{successData.notes}&rdquo;</p>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/orders"
              className="flex-1 bg-primary text-white py-3.5 px-6 rounded-full font-bold shadow-md hover:bg-pink-600 transition inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <Package size={16} aria-hidden="true" /> Track Order & View Pass
            </Link>
            <Link
              href="/"
              className="flex-1 bg-gray-100 text-gray-700 py-3.5 px-6 rounded-full font-bold hover:bg-gray-200 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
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
      <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] p-6">
        <div className="text-center bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 max-w-md w-full">
          <div className="w-14 h-14 rounded-2xl bg-pink-50 text-primary flex items-center justify-center mx-auto mb-4">
            <ShoppingBag size={28} aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-gray-900 mb-2">Your cart is empty</h1>
          <p className="text-gray-600 text-sm mb-6">Select your favorite treats to proceed with checkout.</p>
          <Link
            href="/"
            className="inline-block bg-primary text-white px-8 py-3 rounded-full font-bold hover:bg-pink-600 transition shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            Explore Bakery Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] p-6 md:p-12">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-start">
        {/* LEFT: FORM (7 cols) */}
        <div className="lg:col-span-7">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 mb-6 hover:text-black transition bg-white px-4 py-2 rounded-full border border-gray-100 shadow-sm cursor-pointer"
          >
            <ArrowLeft size={16} /> Back to Menu
          </Link>

          <h1 className="text-3xl md:text-4xl font-heading font-black text-gray-900 mb-2">
            Secure Pre-order Checkout
          </h1>
          <p className="text-gray-500 text-sm mb-8">
            Reserve your baked goods with a 50% deposit. Pay the balance upon collection.
          </p>

          <form onSubmit={handleCheckout} className="space-y-6 bg-white p-8 md:p-10 rounded-[2.5rem] shadow-sm border border-gray-100">
            {/* 1. Customer Details */}
            <div className="space-y-4">
              <h3 className="font-heading font-bold text-lg text-gray-900">1. Customer Contact Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    First Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Jane"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Last Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Doe"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="jane.doe@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Phone (for pickup SMS)
                  </label>
                  <input
                    type="tel"
                    placeholder="(555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition"
                  />
                </div>
              </div>
            </div>

            {/* 2. Pickup Scheduler */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between items-center">
                <h3 className="font-heading font-bold text-lg text-gray-900 flex items-center gap-2">
                  <Clock size={18} className="text-primary" /> 2. Choose Pickup Slot
                </h3>
                <span className="text-[11px] font-bold text-pink-600 bg-pink-50 px-2.5 py-1 rounded-full">
                  8:00 AM – 6:30 PM
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Pickup Date
                  </label>
                  <input
                    required
                    type="date"
                    min={today}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 font-bold text-gray-800 focus:bg-white focus:border-pink-500 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Pickup Time
                  </label>
                  <input
                    required
                    type="time"
                    min="08:00"
                    max="18:30"
                    value={pickupTime}
                    onChange={(e) => validatePickupTime(e.target.value)}
                    className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 font-bold text-gray-800 focus:bg-white focus:border-pink-500 focus:outline-none transition"
                  />
                </div>
              </div>

              {timeError && (
                <p className="text-xs text-red-600 flex items-center gap-1 font-medium bg-red-50 p-2.5 rounded-xl">
                  <AlertCircle size={14} /> {timeError}
                </p>
              )}
            </div>

            {/* 3. Special Instructions & Cake Lettering */}
            <div className="space-y-2 pt-4 border-t border-gray-100">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                <FileText size={14} className="text-primary" /> 3. Special Instructions / Cake Lettering (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g., Happy 25th Birthday Sarah! / Please pack nut-free items separately."
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition text-sm"
              />
            </div>

            {/* 4. Payment Method Selection */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-heading font-bold text-lg text-gray-900 flex items-center gap-2">
                  <ShieldCheck size={18} className="text-primary" /> 4. Deposit & Payment Option
                </h3>
                <span className="text-[11px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                  Online card checkout coming soon
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("counter")}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 text-left text-xs font-bold transition cursor-pointer ${
                    paymentMethod === "counter"
                      ? "border-pink-500 bg-pink-50 text-pink-700 shadow-sm"
                      : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300"
                  }`}
                >
                  <Store size={18} className="shrink-0" />
                  <div>
                    <div>Pay 50% Deposit at Counter</div>
                    <div className="text-[10px] font-normal opacity-80">Confirm in-store before baking</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("pickup")}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 text-left text-xs font-bold transition cursor-pointer ${
                    paymentMethod === "pickup"
                      ? "border-pink-500 bg-pink-50 text-pink-700 shadow-sm"
                      : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300"
                  }`}
                >
                  <Wallet size={18} className="shrink-0" />
                  <div>
                    <div>Reserve & Pay on Pickup</div>
                    <div className="text-[10px] font-normal opacity-80">Card or cash at pickup window</div>
                  </div>
                </button>
              </div>
            </div>

            {checkoutError && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-100 text-red-700 text-xs font-medium flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{checkoutError}</span>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary text-white py-4 rounded-full font-bold text-lg hover:bg-pink-600 transition-all shadow-xl shadow-pink-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck size={20} />
                {isSubmitting ? "Confirming Pre-order..." : `Confirm Pre-order (50% Deposit: $${payNowTotal.toFixed(2)})`}
              </button>
              <p className="text-center text-xs text-gray-500 mt-3 flex items-center justify-center gap-1.5">
                <Lock size={13} aria-hidden="true" />
                <span>Server-verified pricing & stock • Remaining ${payLaterTotal.toFixed(2)} due on pickup</span>
              </p>
            </div>
          </form>
        </div>

        {/* RIGHT: ORDER SUMMARY (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border border-gray-100 sticky top-24">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
            <h2 className="text-xl font-bold font-heading text-gray-900 flex items-center gap-2">
              <ShoppingBag size={20} className="text-primary" /> Order Summary
            </h2>
            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              {items.length} items
            </span>
          </div>

          <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between items-center border-b border-gray-50 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-gray-50 rounded-xl relative overflow-hidden flex-shrink-0 border border-gray-100">
                    <Image src={item.image} alt={item.name} fill sizes="56px" className="object-contain p-1" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-sm leading-tight">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      ${Number(item.price).toFixed(2)} × {item.quantity}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-gray-900">${(Number(item.price) * item.quantity).toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* MATH BREAKDOWN */}
          <div className="bg-[#FAFAFA] p-5 rounded-2xl space-y-2.5 border border-gray-100 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Pastry Subtotal</span>
              <span className="font-bold text-gray-800">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-pink-600 font-bold bg-pink-50/70 p-2.5 rounded-xl text-xs">
              <span>Pay 50% Now (Advance Deposit)</span>
              <span>${payNowTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500 text-xs px-1">
              <span>Pay at Pickup Window</span>
              <span className="font-medium">${payLaterTotal.toFixed(2)}</span>
            </div>
            <div className="border-t border-gray-200/80 pt-3 mt-1">
              <div className="flex justify-between items-baseline text-2xl font-bold text-gray-900">
                <span className="text-base font-semibold text-gray-700">Due Today</span>
                <span className="text-primary font-black">${payNowTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}