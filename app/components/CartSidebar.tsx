"use client";

import { useCallback, useEffect } from "react";
import { useCart } from "@/app/context/CartContext";
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight, Cookie } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function CartSidebar({
  isOpen: propIsOpen,
  onClose: propOnClose,
}: {
  isOpen?: boolean;
  onClose?: () => void;
}) {
  const { items, removeFromCart, updateQuantity, isCartOpen, setIsCartOpen } = useCart();

  const isOpen = propIsOpen !== undefined ? propIsOpen : isCartOpen;
  const handleClose = useCallback(() => {
    if (propOnClose) {
      propOnClose();
    } else {
      setIsCartOpen(false);
    }
  }, [propOnClose, setIsCartOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose]);

  const total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  return (
    <>
      {/* 1. Backdrop */}
      {isOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity animate-in fade-in duration-300"
          onClick={handleClose}
        />
      )}

      {/* 2. Slide-in Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="p-6 flex justify-between items-center border-b border-gray-100 bg-[#FAFAFA]">
          <h2 id="cart-drawer-title" className="text-2xl font-heading font-bold text-gray-900 flex items-center gap-2">
            <ShoppingBag className="text-primary" aria-hidden="true" /> Your Cart
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-200/60 rounded-full transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Close cart"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="p-6 flex-1 overflow-y-auto space-y-4">
          {items.length === 0 ? (
            <div className="text-center text-gray-500 mt-28 flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-pink-50 text-primary flex items-center justify-center mb-4">
                <Cookie size={28} aria-hidden="true" />
              </div>
              <p className="text-xl font-bold text-gray-800">Your cart is empty</p>
              <p className="text-sm text-gray-500 mt-1 max-w-[200px]">Add some freshly baked pastries to get started!</p>
              <button
                type="button"
                onClick={handleClose}
                className="bg-primary text-white text-sm font-bold mt-6 px-6 py-2.5 rounded-full hover:bg-pink-600 transition shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 items-center bg-gray-50/70 p-3.5 rounded-2xl border border-gray-100"
              >
                {/* Product Image */}
                <div className="relative w-16 h-16 bg-white rounded-xl flex items-center justify-center shrink-0 border border-gray-100 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-contain p-1"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-gray-800 text-sm truncate">{item.name}</h4>
                  <p className="text-xs text-primary font-bold mt-0.5">
                    ${Number(item.price).toFixed(2)}
                  </p>

                  {/* Quantity adjustment */}
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-100 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <Minus size={16} aria-hidden="true" />
                    </button>
                    <span className="text-sm font-bold text-gray-900 w-6 text-center" aria-live="polite">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-100 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <Plus size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Subtotal & Remove Button */}
                <div className="flex flex-col items-end justify-between self-stretch">
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name} from cart`}
                    className="w-11 h-11 flex items-center justify-center text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    title="Remove item"
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                  <span className="font-bold text-sm text-gray-900">
                    ${(Number(item.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer (Total & Checkout) */}
        {items.length > 0 && (
          <div className="p-6 bg-[#FAFAFA] border-t border-gray-100 space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-gray-600 text-sm">
                <span>Items Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-pink-700 font-bold bg-pink-50 px-3 py-1.5 rounded-lg">
                <span>50% Due Now (Advance)</span>
                <span>${(total * 0.5).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 text-xl font-bold text-gray-900 border-t border-gray-200/60">
                <span>Total Amount</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={handleClose}
              className="w-full bg-primary text-white py-3.5 rounded-full font-bold text-base shadow-lg hover:bg-pink-600 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Proceed to Checkout <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
