"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Package, Settings, Menu, X } from "lucide-react";
import { useCart } from "@/app/context/CartContext";

export default function Navbar() {
  const { cartCount, setIsCartOpen } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <nav aria-label="Main navigation" className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        {/* Logo */}
        <Link
          href="/"
          onClick={() => setIsMobileMenuOpen(false)}
          className="flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-lg"
        >
          <span className="text-3xl font-heading font-black text-primary tracking-tighter hover:scale-105 transition-transform cursor-pointer inline-block">
            SweetSpot.
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 gap-6 items-center font-bold text-gray-600">
          <Link href="/" className="hover:text-primary transition text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded">
            Menu
          </Link>
          <Link href="/about" className="hover:text-primary transition text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded">
            About
          </Link>
          <Link href="/locations" className="hover:text-primary transition text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded">
            Locations
          </Link>
          <Link
            href="/orders"
            className="hover:text-primary transition text-gray-900 text-sm inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded"
          >
            <Package size={16} aria-hidden="true" /> My Orders
          </Link>
          {/* Use full navigation so Next.js never prefetches /admin on public pages */}
          <a
            href="/admin"
            className="text-xs bg-gray-100 hover:bg-pink-50 text-gray-700 hover:text-pink-600 px-3 py-1.5 rounded-full border border-gray-200 hover:border-pink-200 transition flex items-center gap-1 font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Settings size={14} aria-hidden="true" /> Admin
          </a>
        </div>

        {/* Right Side: Cart & Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Cart Button */}
          <button
            type="button"
            suppressHydrationWarning={true}
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
            className="relative flex-shrink-0 flex items-center gap-2 bg-white min-h-11 px-4 sm:px-5 py-2.5 rounded-full shadow-sm hover:shadow-md transition-all border border-gray-100 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <ShoppingBag size={20} className="text-primary group-hover:scale-110 transition-transform" aria-hidden="true" />
            <span className="hidden sm:inline font-bold text-gray-700">Cart</span>

            {cartCount > 0 && (
              <span aria-hidden="true" className="absolute -top-2 -right-2 bg-primary text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full shadow-md animate-in zoom-in">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:border-gray-400 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {isMobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {isMobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden border-t border-gray-100 bg-white px-6 py-4 space-y-2 shadow-lg animate-in fade-in duration-150"
        >
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center min-h-11 px-4 rounded-xl font-bold text-gray-800 hover:bg-pink-50 hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Menu
          </Link>
          <Link
            href="/about"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center min-h-11 px-4 rounded-xl font-bold text-gray-800 hover:bg-pink-50 hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            About
          </Link>
          <Link
            href="/locations"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center min-h-11 px-4 rounded-xl font-bold text-gray-800 hover:bg-pink-50 hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Locations
          </Link>
          <Link
            href="/orders"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 min-h-11 px-4 rounded-xl font-bold text-gray-800 hover:bg-pink-50 hover:text-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Package size={18} aria-hidden="true" /> My Orders
          </Link>
          <a
            href="/admin"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 min-h-11 px-4 rounded-xl font-bold text-gray-700 bg-gray-50 hover:bg-pink-50 hover:text-pink-700 border border-gray-200 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Settings size={18} aria-hidden="true" /> Admin Portal
          </a>
        </div>
      )}
    </nav>
  );
}
