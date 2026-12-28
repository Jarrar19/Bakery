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
        aria-label={`View cart with ${cartCount} ${cartCount === 1 ? "item" : "items"}, subtotal $${subtotal.toFixed(2)}`}
        className="pointer-events-auto w-full min-h-14 bg-gray-900/95 backdrop-blur-md text-white rounded-full px-5 py-3 shadow-2xl shadow-pink-900/25 border border-white/15 flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <span className="flex items-center gap-2.5 text-sm font-bold">
          <span className="relative flex items-center justify-center w-8 h-8 rounded-full bg-primary">
            <ShoppingBag size={16} aria-hidden="true" />
          </span>
          <span>
            {cartCount} {cartCount === 1 ? "item" : "items"}
          </span>
        </span>
        <span className="flex items-center gap-2 text-sm font-black">
          <span>${subtotal.toFixed(2)}</span>
          <span className="inline-flex items-center gap-1 text-pink-300 font-bold text-xs">
            View <ArrowRight size={14} aria-hidden="true" />
          </span>
        </span>
      </button>
    </div>
  );
}
