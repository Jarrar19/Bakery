"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import Magnet from "./Magnet";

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
    <nav
      aria-label="Main navigation"
      className="sticky top-0 z-50 w-full bg-[#F6F1E8]/95 backdrop-blur-md border-b border-[#DFD3C3]"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-10 h-20 flex justify-between items-center">
        {/* Wordmark */}
        <Link
          href="/"
          onClick={() => setIsMobileMenuOpen(false)}
          className="flex flex-col leading-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F1E8]"
        >
          <span className="font-heading text-2xl md:text-[1.7rem] font-semibold tracking-tight text-[#231712] group-hover:text-[#9A4A28] transition-colors">
            SweetSpot
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#635147] mt-1">
            Bakehouse
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-9 text-[12px] font-medium uppercase tracking-[0.16em] text-[#635147]">
          <Link
            href="/#menu"
            className="hover:text-[#231712] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F1E8]"
          >
            Menu
          </Link>
          <Link
            href="/about"
            className="hover:text-[#231712] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F1E8]"
          >
            Our Story
          </Link>
          <Link
            href="/locations"
            className="hover:text-[#231712] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F1E8]"
          >
            Locations
          </Link>
          <Link
            href="/orders"
            className="hover:text-[#231712] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F1E8]"
          >
            Orders
          </Link>
          {/* Full navigation prevents Next.js from prefetching /admin on public pages */}
          <a
            href="/admin"
            className="hover:text-[#9A4A28] transition-colors border-l border-[#DFD3C3] pl-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F1E8]"
          >
            Staff
          </a>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          <Magnet strength={0.14}>
            <button
              type="button"
              suppressHydrationWarning={true}
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open bag, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
              className="min-h-11 px-4 md:px-5 bg-[#231712] hover:bg-[#9A4A28] text-[#F6F1E8] text-xs font-medium uppercase tracking-[0.14em] flex items-center gap-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F1E8]"
            >
              <ShoppingBag size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 bg-[#F6F1E8] text-[#231712] text-[11px] font-bold">
                {cartCount}
              </span>
            </button>
          </Magnet>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden w-11 h-11 border border-[#DFD3C3] bg-[#FFFDF9] flex items-center justify-center text-[#231712] hover:border-[#231712] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
          >
            {isMobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden border-t border-[#DFD3C3] bg-[#FFFDF9] px-5 py-4 space-y-1"
        >
          {[
            { href: "/#menu", label: "Menu" },
            { href: "/about", label: "Our Story" },
            { href: "/locations", label: "Locations" },
            { href: "/orders", label: "Track Orders" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center min-h-11 px-2 border-b border-[#EDE4D6] text-xs font-semibold uppercase tracking-[0.16em] text-[#231712] hover:text-[#9A4A28] transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <a
            href="/admin"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center min-h-11 px-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#635147] hover:text-[#9A4A28] transition-colors"
          >
            Staff Portal
          </a>
        </div>
      )}
    </nav>
  );
}
