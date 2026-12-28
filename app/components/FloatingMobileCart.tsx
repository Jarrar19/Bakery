"use client";

import { usePathname } from "next/navigation";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/app/context/CartContext";

export default function FloatingMobileCart() {
  const { items, cartCount, isCartOpen, setIsCartOpen } = useCart();
  const pathname = usePathname();

  if (
    cartCount === 0 ||
    isCartOpen ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/add-product")
  ) {
    return null;
  }

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  return (
    <div className="md:hidden fixed bottom-4 inset-x-4 z-30 pointer-events-none">
      <button
        type="button"
        onClick={() => setIsCartOpen(true)}
        aria-label={`View bag with ${cartCount} ${cartCount === 1 ? "item" : "items"}, subtotal $${subtotal.toFixed(2)}`}
        className="pointer-events-auto w-full min-h-14 bg-[#231712] text-[#F6F1E8] px-5 py-3 shadow-2xl border border-[#3A2A22] flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
      >
        <span className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em]">
          <ShoppingBag size={16} className="text-[#C89B54]" aria-hidden="true" />
          <span>
            {cartCount} {cartCount === 1 ? "item" : "items"}
          </span>
        </span>
        <span className="flex items-center gap-3 text-sm font-semibold">
          <span>${subtotal.toFixed(2)}</span>
          <span className="inline-flex items-center gap-1 text-[#C89B54] text-[11px] uppercase tracking-[0.16em]">
            View <ArrowRight size={14} aria-hidden="true" />
          </span>
        </span>
      </button>
    </div>
  );
}
