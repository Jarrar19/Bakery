"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import ProductCard from "./components/ProductCard";
import BakeryTicker from "./components/BakeryTicker";
import HowItWorksAndReviews from "./components/HowItWorksAndReviews";
import SignatureRibbonHero from "./components/SignatureRibbonHero";
import SignaturesGather from "./components/SignaturesGather";
import { Search, X, Heart } from "lucide-react";

type Product = {
  id: number;
  name: string;
  price: number | string;
  image: string;
  category: string;
  description?: string | null;
  popular?: boolean;
  inStock: boolean;
};

export default function Home() {
  const shouldReduceMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`/api/products?t=${Date.now()}`, {
          cache: "no-store",
          headers: {
            Pragma: "no-cache",
            "Cache-Control": "no-cache, no-store, must-revalidate",
          },
        });

        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        }
      } catch (error) {
        console.error("Failed to load menu:", error);
      } finally {
        setIsLoading(false);
      }
    };

    try {
      const savedFavs = JSON.parse(localStorage.getItem("bakery_favorites") || "[]");
      setFavorites(savedFavs);
    } catch {
      setFavorites([]);
    }

    fetchProducts();
  }, []);

  const handleToggleFavorite = (id: number) => {
    setFavorites((prev) => {
      const updated = prev.includes(id)
        ? prev.filter((favId) => favId !== id)
        : [...prev, id];
      try {
        localStorage.setItem("bakery_favorites", JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (activeCategory === "All") return true;
      if (activeCategory === "Best Sellers") return p.popular === true;
      if (activeCategory === "Favorites") return favorites.includes(p.id);
      return p.category.toLowerCase() === activeCategory.toLowerCase();
    });
  }, [products, activeCategory, searchQuery, favorites]);

  const categories = [
    { label: "All", value: "All" },
    { label: "House Favorites", value: "Best Sellers" },
    { label: "Saved", value: "Favorites" },
    { label: "Donuts", value: "Donut" },
    { label: "Cakes", value: "Cake" },
    { label: "Pastries", value: "Pastry" },
    { label: "Tarts", value: "Tart" },
  ];

  return (
    <div className="min-h-screen bg-[#F6F1E8] text-[#231712]">
      {/* Option 2: Interactive 6-Pastry Ribbon Slider Hero */}
      <SignatureRibbonHero products={products} />

      {/* Scroll-Pinned "Six Signatures Gather" Showcase */}
      <SignaturesGather products={products} />

      {/* Subtle Espresso Standard Ticker */}
      <BakeryTicker />

      {/* Menu Section */}
      <main id="menu" className="max-w-7xl mx-auto px-5 md:px-10 py-20 md:py-24">
        {/* Section Header + Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b border-[#DFD3C3]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A4A28] mb-3">
              Fresh Daily
            </p>
            <h2 className="font-heading text-4xl md:text-5xl font-medium text-[#231712] tracking-tight">
              Today’s <em className="italic text-[#9A4A28]">Bakehouse</em> Menu
            </h2>
          </div>

          <div className="w-full lg:w-80 relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#635147] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Search pastries"
              placeholder="Search croissants, cakes, donuts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 pl-10 pr-10 bg-[#FFFDF9] border border-[#DFD3C3] text-sm text-[#231712] placeholder:text-[#635147]/80 focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#635147] hover:text-[#231712] cursor-pointer"
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Underline Category Filter Tabs */}
        <div
          className="flex items-center gap-6 md:gap-8 overflow-x-auto border-b border-[#DFD3C3] mb-10"
          role="group"
          aria-label="Filter pastries by category"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.value;
            const isFavChip = cat.value === "Favorites";
            return (
              <button
                key={cat.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(cat.value)}
                className={`relative py-4 text-[11px] font-semibold uppercase tracking-[0.2em] whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28] ${
                  isActive
                    ? "text-[#231712]"
                    : "text-[#635147] hover:text-[#231712]"
                }`}
              >
                {isFavChip && <Heart size={12} aria-hidden="true" />}
                <span>{cat.label}</span>
                {isFavChip && favorites.length > 0 && (
                  <span className="text-[10px] text-[#9A4A28]">({favorites.length})</span>
                )}
                {isActive && (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : "active-menu-tab"}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#9A4A28]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Results Meta */}
        {!isLoading && (
          <div className="flex justify-between items-center mb-8 text-xs uppercase tracking-[0.18em] text-[#635147]">
            <p aria-live="polite">
              {filteredProducts.length} {filteredProducts.length === 1 ? "Item" : "Items"}
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
            {(searchQuery || activeCategory !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
                className="text-[#9A4A28] font-semibold hover:underline cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Skeleton Grid */}
        {isLoading && (
          <div role="status" aria-busy="true" aria-label="Loading today's menu">
            <span className="sr-only">Loading today&apos;s menu...</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="bg-[#FFFDF9] border border-[#DFD3C3] animate-pulse"
                >
                  <div className="aspect-[4/3] bg-[#EDE4D6]" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 w-2/3 bg-[#EDE4D6]" />
                    <div className="h-3 w-1/4 bg-[#EDE4D6]" />
                    <div className="h-4 w-full bg-[#EDE4D6]" />
                    <div className="h-11 w-full bg-[#EDE4D6] mt-2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredProducts.length === 0 && (
          <div className="text-center py-20 bg-[#FFFDF9] border border-[#DFD3C3] max-w-md mx-auto p-10">
            <h3 className="font-heading text-2xl font-medium text-[#231712] mb-2">
              No pastries found
            </h3>
            <p className="text-sm text-[#635147] mb-6 leading-relaxed">
              {activeCategory === "Favorites"
                ? "You have not saved any favorites yet. Tap the heart on any pastry to save it here."
                : "Try adjusting your search or exploring another category."}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="min-h-11 px-7 bg-[#231712] text-[#F6F1E8] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#9A4A28] transition-colors cursor-pointer"
            >
              View Full Menu
            </button>
          </div>
        )}

        {/* Editorial Menu Grid */}
        <motion.div
          layout={!shouldReduceMotion}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filteredProducts.map((product, idx) => (
            <motion.div
              key={product.id}
              layout={!shouldReduceMotion}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.45,
                      delay: Math.min(idx * 0.05, 0.3),
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
            >
              <ProductCard
                product={product}
                isFavorite={favorites.includes(product.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            </motion.div>
          ))}
        </motion.div>
      </main>

      {/* Editorial 3-Step Ritual & Craft Metrics */}
      <HowItWorksAndReviews />
    </div>
  );
}
