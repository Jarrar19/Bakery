"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Heart, Check, Ban } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useCart } from "../context/CartContext";
import { useState } from "react";
import SpotlightCard from "./SpotlightCard";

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
    <SpotlightCard
      className={`group flex flex-col bg-[#FFFDF9] border border-[#DFD3C3] hover:border-[#9A4A28]/60 transition-colors duration-300 h-full ${
        isSoldOut ? "opacity-75" : ""
      }`}
    >
      <article className="flex flex-col flex-1">
      {/* Full-Bleed Editorial Photo */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDE4D6]">
        <Link href={`/product/${product.id}`} className="block w-full h-full">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, (max-width: 1280px) 31vw, 24vw"
            className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
              isSoldOut ? "grayscale" : ""
            }`}
          />
        </Link>

        {/* Minimal Editorial Badge */}
        {product.popular && !isSoldOut && (
          <span className="absolute top-3 left-3 bg-[#FFFDF9]/95 text-[#231712] text-[10px] font-semibold uppercase tracking-[0.2em] px-2.5 py-1 border border-[#DFD3C3]">
            House Favorite
          </span>
        )}

        {isSoldOut && (
          <div className="absolute inset-0 bg-[#231712]/45 flex items-center justify-center pointer-events-none">
            <span className="bg-[#FFFDF9] text-[#231712] text-[10px] font-semibold uppercase tracking-[0.22em] px-3.5 py-1.5">
              Sold Out Today
            </span>
          </div>
        )}

        {/* Save Favorite */}
        <motion.button
          type="button"
          whileTap={shouldReduceMotion ? undefined : { scale: 0.86 }}
          transition={{ type: "spring", stiffness: 500, damping: 24 }}
          onClick={handleFavoriteClick}
          aria-label={isFav ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
          aria-pressed={isFav}
          className="absolute top-2 right-2 w-11 h-11 bg-[#FFFDF9]/90 hover:bg-[#FFFDF9] border border-[#DFD3C3]/80 flex items-center justify-center text-[#635147] hover:text-[#9A4A28] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
        >
          <Heart
            size={16}
            aria-hidden="true"
            className={isFav ? "fill-[#9A4A28] text-[#9A4A28]" : ""}
          />
        </motion.button>
      </div>

      {/* Editorial Metadata */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-baseline justify-between gap-3 mb-1.5">
            <Link
              href={`/product/${product.id}`}
              className="font-heading text-xl font-medium text-[#231712] group-hover:text-[#9A4A28] transition-colors leading-snug focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
            >
              {product.name}
            </Link>
            <span className="font-body text-base font-semibold text-[#231712] shrink-0">
              ${Number(product.price).toFixed(2)}
            </span>
          </div>

          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#9A4A28] mb-2">
            {product.category || "Pastry"}
          </p>

          {product.description && (
            <p className="text-sm text-[#635147] line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={shouldReduceMotion || isSoldOut ? undefined : { scale: 0.97 }}
          transition={{ type: "spring", stiffness: 450, damping: 26 }}
          onClick={handleAddToCart}
          disabled={isSoldOut}
          className={`w-full min-h-11 text-[11px] font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] focus-visible:ring-offset-2 ${
            isSoldOut
              ? "bg-[#EDE4D6] text-[#635147] cursor-not-allowed"
              : justAdded
              ? "bg-[#4B5A45] text-[#FFFDF9]"
              : "bg-[#231712] text-[#F6F1E8] hover:bg-[#9A4A28]"
          }`}
        >
          {isSoldOut ? (
            <>
              <Ban size={14} aria-hidden="true" /> Sold Out
            </>
          ) : justAdded ? (
            <>
              <Check size={14} aria-hidden="true" /> Added to Bag
            </>
          ) : (
            <>
              <Plus size={14} aria-hidden="true" /> Add to Bag
            </>
          )}
        </motion.button>
      </div>
      </article>
    </SpotlightCard>
  );
}
