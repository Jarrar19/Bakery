"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Ban, Heart, Sparkles, Check } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useCart } from "../context/CartContext";
import { useState } from "react";

type Product = {
  id: number;
  name: string;
  price: number | string;
  image: string;
  category?: string;
  description?: string | null;
  popular?: boolean;
  inStock?: boolean;
};

export default function ProductCard({
  product,
  isFavorite: initialIsFavorite,
  onToggleFavorite,
}: {
  product: Product;
  isFavorite?: boolean;
  onToggleFavorite?: (id: number) => void;
}) {
  const { addToCart } = useCart();
  const shouldReduceMotion = useReducedMotion();
  const [internalFav, setInternalFav] = useState<boolean>(() => {
    if (initialIsFavorite !== undefined) return initialIsFavorite;
    if (typeof window !== "undefined") {
      try {
        const favs = JSON.parse(localStorage.getItem("bakery_favorites") || "[]");
        return Array.isArray(favs) && favs.includes(product.id);
      } catch {
        return false;
      }
    }
    return false;
  });
  const [justAdded, setJustAdded] = useState(false);

  const isFav = initialIsFavorite !== undefined ? initialIsFavorite : internalFav;

  if (!product) return null;

  const isSoldOut = product.inStock === false;

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newStatus = !isFav;
    setInternalFav(newStatus);
    
    if (onToggleFavorite) {
      onToggleFavorite(product.id);
    } else {
      try {
        const favs: number[] = JSON.parse(localStorage.getItem("bakery_favorites") || "[]");
        const updated = newStatus
          ? [...favs, product.id]
          : favs.filter((id) => id !== product.id);
        localStorage.setItem("bakery_favorites", JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isSoldOut) {
      addToCart({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        category: product.category || "Bakery",
        description: product.description,
        inStock: product.inStock,
      });
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1200);
    }
  };

  return (
    <div
      className={`relative group bg-white/85 backdrop-blur-md rounded-[2rem] p-4 transition-all duration-300 hover:-translate-y-1.5 border border-white/90 hover:border-pink-200 shadow-lg shadow-pink-100/40 hover:shadow-xl hover:shadow-pink-200/50 flex flex-col justify-between ${
        isSoldOut ? "opacity-75 grayscale" : ""
      }`}
    >
      <div>
        {/* IMAGE CONTAINER */}
        <div className="relative aspect-square mb-4 overflow-hidden rounded-2xl bg-[#FDFBF7] cursor-pointer">
          {/* POPULAR BADGE */}
          {product.popular && !isSoldOut && (
            <div className="absolute top-3 left-3 z-20">
              <span className="bg-amber-400 text-amber-950 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm uppercase tracking-wider flex items-center gap-1">
                <Sparkles size={10} /> Popular
              </span>
            </div>
          )}

          {/* FAVORITE BUTTON */}
          <motion.button
            type="button"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.86 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
            onClick={handleFavoriteClick}
            className="absolute top-2.5 right-2.5 z-20 w-11 h-11 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center text-gray-500 hover:text-red-500 hover:scale-105 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={isFav ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
            aria-pressed={isFav}
          >
            <Heart
              size={18}
              aria-hidden="true"
              className={isFav ? "fill-red-500 text-red-500" : "text-gray-500"}
            />
          </motion.button>

          {/* SOLD OUT OVERLAY */}
          {isSoldOut && (
            <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px] flex items-center justify-center z-10">
              <span className="bg-red-600 text-white text-xs font-black px-3.5 py-1.5 rounded-full shadow-lg uppercase tracking-wider">
                Sold Out
              </span>
            </div>
          )}

          <Link href={`/product/${product.id}`} className="block w-full h-full">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, (max-width: 1280px) 30vw, 23vw"
              className="object-contain p-4 group-hover:scale-110 transition-transform duration-500"
            />
          </Link>
        </div>

        {/* TEXT DETAILS */}
        <div className="px-1">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[10px] font-black text-pink-500 uppercase tracking-widest bg-pink-50 px-2 py-0.5 rounded-md">
              {product.category || "Pastry"}
            </span>
          </div>

          <Link href={`/product/${product.id}`} className="block group-hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
            <h3 className="font-heading font-bold text-base md:text-lg text-gray-900 leading-snug mb-1 truncate">
              {product.name}
            </h3>
          </Link>

          {product.description && (
            <p className="text-xs text-gray-600 line-clamp-1 mb-3">
              {product.description}
            </p>
          )}
        </div>
      </div>

      {/* FOOTER: PRICE & ADD BUTTON */}
      <div className="flex justify-between items-center pt-2 px-1 border-t border-gray-50 mt-1">
        <div>
          <span className="text-[10px] text-gray-500 font-bold uppercase block">Price</span>
          <span className="font-heading font-black text-xl text-gray-900">
            ${Number(product.price).toFixed(2)}
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={shouldReduceMotion || isSoldOut ? undefined : { scale: 0.94 }}
          transition={{ type: "spring", stiffness: 480, damping: 24 }}
          onClick={handleAddToCart}
          disabled={isSoldOut}
          className={`h-11 px-4 rounded-full flex items-center justify-center gap-1.5 font-bold text-xs transition-all shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
            isSoldOut
              ? "bg-gray-200 text-gray-500 cursor-not-allowed shadow-none"
              : justAdded
              ? "bg-green-600 text-white shadow-green-100 scale-105"
              : "bg-black text-white hover:bg-primary hover:scale-105 shadow-pink-100"
          }`}
        >
          {isSoldOut ? (
            <>
              <Ban size={14} /> Sold Out
            </>
          ) : justAdded ? (
            <>
              <Check size={14} /> Added!
            </>
          ) : (
            <>
              <Plus size={16} /> Add to Cart
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}