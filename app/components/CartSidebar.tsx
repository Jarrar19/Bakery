"use client";

import { useCallback, useEffect } from "react";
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
      {isOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-[#1A100C]/60 backdrop-blur-sm z-40 transition-opacity"
          onClick={handleClose}
        />
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        aria-hidden={!isOpen}
        className={`fixed top-0 right-0 h-full w-full sm:w-[440px] bg-[#FFFDF9] border-l border-[#DFD3C3] shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="px-6 py-5 flex justify-between items-center border-b border-[#DFD3C3] bg-[#F6F1E8]">
          <h2
            id="cart-drawer-title"
            className="font-heading text-2xl font-medium text-[#231712] flex items-center gap-2.5"
          >
            <ShoppingBag size={20} className="text-[#9A4A28]" aria-hidden="true" /> Your Bag
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="w-10 h-10 text-[#635147] hover:text-[#231712] hover:bg-[#EDE4D6] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
            aria-label="Close bag"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="p-6 flex-1 overflow-y-auto space-y-5">
          {items.length === 0 ? (
            <div className="text-center text-[#635147] mt-24 flex flex-col items-center">
              <div className="w-14 h-14 border border-[#DFD3C3] bg-[#F6F1E8] text-[#9A4A28] flex items-center justify-center mb-5">
                <ShoppingBag size={24} aria-hidden="true" />
              </div>
              <p className="font-heading text-2xl font-medium text-[#231712]">Your bag is empty</p>
              <p className="text-sm text-[#635147] mt-2 max-w-[240px]">
                Add fresh pastries from today’s bake to reserve a pickup slot.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="min-h-11 px-7 mt-7 bg-[#231712] text-[#F6F1E8] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#9A4A28] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 items-start pb-5 border-b border-[#EDE4D6]"
              >
                <div className="relative w-20 h-24 bg-[#EDE4D6] shrink-0 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-heading text-lg font-medium text-[#231712] truncate">
                    {item.name}
                  </h4>
                  <p className="text-xs text-[#635147] mt-0.5">
                    ${Number(item.price).toFixed(2)} each
                  </p>

                  <div className="flex items-center gap-2 mt-3">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-11 h-11 border border-[#DFD3C3] bg-[#F6F1E8] flex items-center justify-center text-[#231712] hover:border-[#231712] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <span className="text-sm font-semibold text-[#231712] w-6 text-center" aria-live="polite">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-11 h-11 border border-[#DFD3C3] bg-[#F6F1E8] flex items-center justify-center text-[#231712] hover:border-[#231712] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-end justify-between self-stretch">
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name} from bag`}
                    className="w-11 h-11 flex items-center justify-center text-[#635147] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    title="Remove item"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                  <span className="font-semibold text-sm text-[#231712]">
                    ${(Number(item.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 bg-[#F6F1E8] border-t border-[#DFD3C3] space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center text-[#635147]">
                <span>Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-[#9A4A28] font-semibold">
                <span>50% Advance Deposit</span>
                <span>${(total * 0.5).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-[#DFD3C3] text-[#231712]">
                <span className="font-heading text-lg">Total Order</span>
                <span className="font-semibold text-xl">${total.toFixed(2)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={handleClose}
              className="w-full min-h-12 bg-[#231712] hover:bg-[#9A4A28] text-[#F6F1E8] text-xs font-semibold uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2"
            >
              Proceed to Checkout <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
