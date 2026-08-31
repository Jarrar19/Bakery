"use client";

import { useCart, CartProduct } from "@/app/context/CartContext";
import { ShoppingBag, Check } from "lucide-react";
import { useState } from "react";

interface ButtonProps {
  product: Omit<CartProduct, "quantity"> & { quantity?: number };
}

export default function AddToCartButton({ product }: ButtonProps) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  return (
    <button
      onClick={handleAdd}
      className={`flex-1 py-4 px-8 rounded-full font-bold text-lg shadow-lg hover:-translate-y-1 transition-all flex items-center justify-center gap-2 cursor-pointer ${
        justAdded
          ? "bg-green-600 text-white shadow-green-200"
          : "bg-primary text-white hover:bg-pink-600 shadow-pink-200"
      }`}
    >
      {justAdded ? (
        <>
          <Check size={20} /> Added to Cart!
        </>
      ) : (
        <>
          <ShoppingBag size={20} /> Add to Order
        </>
      )}
    </button>
  );
}