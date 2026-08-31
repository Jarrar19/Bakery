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
          <h1 className="text-3xl font-heading font-black text-primary tracking-tighter hover:scale-105 transition-transform cursor-pointer">
            SweetSpot.
          </h1>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 gap-8 font-bold text-gray-500">
          <Link href="/" className="hover:text-primary transition">Menu</Link>
          <Link href="/about" className="hover:text-primary transition">About</Link>
          <Link href="/locations" className="hover:text-primary transition">Locations</Link>
          <Link href="/orders" className="hover:text-primary transition text-black">My Orders 📦</Link>
        </div>

        {/* Right Side: Cart & Mobile Links */}
        <div className="flex items-center gap-3">
          
          <Link href="/orders" className="md:hidden p-2 text-gray-600 hover:text-primary transition">
             <Package size={24} />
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