"use client";

import { useCart } from "@/app/context/CartContext";
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight } from "lucide-react";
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

  // Use props if explicitly passed, otherwise use global context state
  const isOpen = propIsOpen !== undefined ? propIsOpen : isCartOpen;
  const handleClose = propOnClose || (() => setIsCartOpen(false));

  // Calculate total price
  const total = items.reduce((sum, item) => sum + (Number(item.price) * item.quantity), 0);

  return (
    <>
      {/* 1. Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity animate-in fade-in duration-300"
          onClick={handleClose}
        />
      )}

      {/* 2. Slide-in Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="p-6 flex justify-between items-center border-b border-gray-100 bg-[#FAFAFA]">
          <h2 className="text-2xl font-heading font-bold text-gray-900 flex items-center gap-2">
            <ShoppingBag className="text-primary" /> Your Cart
          </h2>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 rounded-full transition cursor-pointer"
            aria-label="Close cart"
          >
            <X size={22} />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="p-6 flex-1 overflow-y-auto space-y-4">
          {items.length === 0 ? (
            <div className="text-center text-gray-400 mt-28 flex flex-col items-center">
              <span className="text-5xl mb-4">🍩</span>
              <p className="text-xl font-bold text-gray-700">Your cart is empty</p>
              <p className="text-sm text-gray-400 mt-1 max-w-[200px]">Add some freshly baked pastries to get started!</p>
              <button
                onClick={handleClose}
                className="bg-primary text-white text-sm font-bold mt-6 px-6 py-2.5 rounded-full hover:bg-pink-600 transition shadow-sm cursor-pointer"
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
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-xs font-bold text-gray-800 w-4 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>

                {/* Subtotal & Remove Button */}
                <div className="flex flex-col items-end justify-between self-stretch">
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-gray-400 hover:text-red-500 p-1 hover:bg-red-50 rounded-full transition cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 size={16} />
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
              <div className="flex justify-between items-center text-gray-500 text-sm">
                <span>Items Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-pink-600 font-bold bg-pink-50 px-3 py-1.5 rounded-lg">
                <span>50% Due Now (Advance)</span>
                <span>${(total * 0.5).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 text-xl font-bold text-gray-900 border-t border-gray-200/60">
                <span>Total Amount</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>
            </div>

            <Link href="/checkout" onClick={handleClose} className="block">
              <button className="w-full bg-primary text-white py-3.5 rounded-full font-bold text-base shadow-lg hover:bg-pink-600 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer">
                Proceed to Checkout <ArrowRight size={18} />
              </button>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}