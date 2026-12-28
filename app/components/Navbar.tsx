"use client";

import Link from "next/link";
import { ShoppingBag, Package } from "lucide-react";
import { useCart } from "@/app/context/CartContext"; // Import Context

export default function Navbar() {
  // We don't need props anymore! We use the global state.
  const { cartCount, setIsCartOpen } = useCart();

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">

        {/* Logo */}
        <Link href="/" className="flex-shrink-0">
          <span className="text-3xl font-heading font-black text-primary tracking-tighter hover:scale-105 transition-transform cursor-pointer inline-block">
            SweetSpot.
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 gap-6 items-center font-bold text-gray-500">
          <Link href="/" className="hover:text-primary transition text-sm">Menu</Link>
          <Link href="/about" className="hover:text-primary transition text-sm">About</Link>
          <Link href="/locations" className="hover:text-primary transition text-sm">Locations</Link>
          <Link href="/orders" className="hover:text-primary transition text-black text-sm">My Orders 📦</Link>
          {/* Use full navigation so Next.js never prefetches /admin on public pages */}
          <a
            href="/admin"
            className="text-xs bg-gray-100 hover:bg-pink-50 text-gray-700 hover:text-pink-600 px-3 py-1.5 rounded-full border border-gray-200 hover:border-pink-200 transition flex items-center gap-1 font-extrabold"
          >
            Admin ⚙️
          </a>
        </div>

        {/* Right Side: Cart & Mobile Links */}
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="/admin"
            className="md:hidden text-[11px] font-bold bg-gray-100 text-gray-700 px-2.5 py-1.5 rounded-full border border-gray-200 hover:bg-pink-50 transition"
          >
            Admin ⚙️
          </a>
          <Link href="/orders" className="md:hidden p-2 text-gray-600 hover:text-primary transition">
            <Package size={22} />
          </Link>

          {/* Cart Button */}
          <button
            suppressHydrationWarning={true}
            onClick={() => setIsCartOpen(true)}
            className="relative flex-shrink-0 flex items-center gap-2 bg-white px-5 py-2.5 rounded-full shadow-sm hover:shadow-md transition-all border border-gray-100 group cursor-pointer"
          >
            <ShoppingBag size={20} className="text-primary group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline font-bold text-gray-700">Cart</span>

            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full shadow-md animate-in zoom-in">
                {cartCount}
              </span>
            )}
          </button>
        </div>

      </div>
    </nav>
  );
}