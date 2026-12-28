"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import ProductCard from "./components/ProductCard";
import BakeryTicker from "./components/BakeryTicker";
import HowItWorksAndReviews from "./components/HowItWorksAndReviews";
import { Search, X, Sparkles, Star, Heart, Cookie, Clock, MapPin } from "lucide-react";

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

  // Fetch from Database
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`/api/products?t=${Date.now()}`, {
          cache: "no-store",
          headers: {
            "Pragma": "no-cache",
            "Cache-Control": "no-cache, no-store, must-revalidate"
          }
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

    // Load initial favorites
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
      const updated = prev.includes(id) ? prev.filter((favId) => favId !== id) : [...prev, id];
      try {
        localStorage.setItem("bakery_favorites", JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
  };

  // Filter Logic with Search & Tags
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // 1. Search Query Match
      const matchesSearch =
        searchQuery.trim() === "" ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      // 2. Filter Filter Chips
      if (activeCategory === "All") return true;
      if (activeCategory === "Best Sellers") return p.popular === true;
      if (activeCategory === "Favorites") return favorites.includes(p.id);
      return p.category.toLowerCase() === activeCategory.toLowerCase();
    });
  }, [products, activeCategory, searchQuery, favorites]);

  const categories = [
    { label: "All", value: "All", Icon: null },
    { label: "Best Sellers", value: "Best Sellers", Icon: Star },
    { label: "Favorites", value: "Favorites", Icon: Heart },
    { label: "Donuts", value: "Donut", Icon: null },
    { label: "Cakes", value: "Cake", Icon: null },
    { label: "Pastries", value: "Pastry", Icon: null },
    { label: "Tarts", value: "Tart", Icon: null },
    { label: "Bakery", value: "Bakery", Icon: null },
  ];

  return (
    <div className="min-h-screen bakery-page-bg font-sans text-gray-900">
      {/* Combined New-Gen Aurora Mesh + Editorial Grain & Wave Hero Band */}
      <div className="relative overflow-hidden bakery-hero-mesh">
        {/* Drifting aurora glow orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-pink-400/35 blur-3xl animate-aurora"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-24 w-[28rem] h-[28rem] rounded-full bg-amber-300/40 blur-3xl animate-aurora-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-rose-300/30 blur-3xl animate-aurora"
        />

        {/* Subtle geometric dot matrix overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(rgba(44, 14, 55, 0.08) 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Editorial tactile paper-grain texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bakery-grain-overlay"
        />

        {/* Floating frosted pastry medallions (desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:flex items-center justify-center pointer-events-none select-none absolute left-6 xl:left-16 top-14 w-32 h-32 xl:w-40 xl:h-40 rounded-full bg-white/70 backdrop-blur-md border border-white shadow-2xl shadow-pink-200/50 animate-bakery-float"
          style={{ "--float-rotate": "-10deg" } as React.CSSProperties}
        >
          <div className="relative w-24 h-24 xl:w-28 xl:h-28">
            <Image src="/croissant.png" alt="" fill sizes="112px" className="object-contain drop-shadow-md" />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="hidden lg:flex items-center justify-center pointer-events-none select-none absolute right-6 xl:right-16 top-16 w-32 h-32 xl:w-40 xl:h-40 rounded-full bg-white/70 backdrop-blur-md border border-white shadow-2xl shadow-amber-200/60 animate-bakery-float-delayed"
          style={{ "--float-rotate": "10deg" } as React.CSSProperties}
        >
          <div className="relative w-24 h-24 xl:w-28 xl:h-28">
            <Image src="/donut-pink.png" alt="" fill sizes="112px" className="object-contain drop-shadow-md" />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="hidden xl:flex items-center justify-center pointer-events-none select-none absolute left-32 bottom-10 w-24 h-24 rounded-full bg-white/70 backdrop-blur-md border border-white shadow-xl shadow-rose-200/50 animate-bakery-float-delayed"
          style={{ "--float-rotate": "8deg" } as React.CSSProperties}
        >
          <div className="relative w-16 h-16">
            <Image src="/cupcake-red.png" alt="" fill sizes="64px" className="object-contain drop-shadow-sm" />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="hidden xl:flex items-center justify-center pointer-events-none select-none absolute right-32 bottom-10 w-24 h-24 rounded-full bg-white/70 backdrop-blur-md border border-white shadow-xl shadow-yellow-200/60 animate-bakery-float"
          style={{ "--float-rotate": "-8deg" } as React.CSSProperties}
        >
          <div className="relative w-16 h-16">
            <Image src="/cake-lemon.png" alt="" fill sizes="64px" className="object-contain drop-shadow-sm" />
          </div>
        </div>

        {/* Glassmorphic Hero Section */}
        <header className="relative z-10 px-4 sm:px-6 pt-10 pb-14 md:pt-14 md:pb-20 max-w-4xl mx-auto text-center">
          <div className="bg-white/60 backdrop-blur-xl border border-white/80 rounded-[2.5rem] px-6 py-10 md:px-12 md:py-12 shadow-2xl shadow-pink-200/40">
            <span className="inline-flex items-center gap-1.5 bg-white/90 text-pink-700 border border-pink-200 text-xs md:text-sm font-bold uppercase tracking-wider px-4 py-1.5 rounded-full mb-5 shadow-sm">
              <Sparkles size={14} aria-hidden="true" /> Artisan Bakery & Daily Pastry Bar
            </span>
            <h1 className="text-5xl md:text-7xl font-heading font-black text-gray-900 mb-4 tracking-tight">
              Baked with{" "}
              <span className="bg-gradient-to-r from-[#FF4081] via-rose-500 to-amber-500 bg-clip-text text-transparent">
                Love.
              </span>
            </h1>
            <p className="text-base md:text-lg text-gray-700 max-w-xl mx-auto leading-relaxed">
              Fresh, handmade pastries baked daily with organic ingredients.
              Pre-order online with a 50% deposit for fast store pickup!
            </p>

            {/* Visible Store Hours & Pickup Info Strip */}
            <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-white/90 border border-pink-100 px-5 py-2.5 rounded-full shadow-sm text-xs font-semibold text-gray-700">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} className="text-primary" aria-hidden="true" />
                Pickup Window: 8:00 AM – 6:30 PM Daily
              </span>
              <span className="hidden sm:inline text-gray-300" aria-hidden="true">|</span>
              <Link
                href="/locations"
                className="inline-flex items-center gap-1.5 text-pink-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
              >
                <MapPin size={14} aria-hidden="true" />
                2 Pickup Locations
              </Link>
            </div>

            {/* Live Search Bar */}
            <div className="max-w-md mx-auto mt-8 relative">
              <div className="relative flex items-center">
                <Search size={18} className="absolute left-4 text-gray-500 pointer-events-none" aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Search pastries"
                  placeholder="Search donuts, croissants, cakes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-10 py-3.5 bg-white border border-gray-200 rounded-full shadow-md shadow-pink-100/40 focus:border-pink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 text-sm text-gray-900 placeholder:text-gray-500 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3.5 p-1 text-gray-500 hover:text-gray-800 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Soft curved editorial wave divider into the menu grid */}
        <div aria-hidden="true" className="relative z-10 w-full overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 72"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-10 md:h-16 block"
            preserveAspectRatio="none"
          >
            <path
              d="M0 36C240 78 480 78 720 42C960 6 1200 6 1440 44V72H0V36Z"
              fill="#FFF8F3"
            />
          </svg>
        </div>
      </div>

      {/* Modern Bakery Ticker Strip */}
      <BakeryTicker />

      {/* Category Filter Chips */}
      <div className="flex justify-center gap-2 pt-8 mb-10 flex-wrap px-4 max-w-5xl mx-auto" role="group" aria-label="Filter pastries by category">
        {categories.map((cat) => {
          const isFavChip = cat.value === "Favorites";
          const count = isFavChip ? favorites.length : undefined;
          const isActive = activeCategory === cat.value;
          const Icon = cat.Icon;

          return (
            <button
              key={cat.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveCategory(cat.value)}
              className={`px-4 py-2 rounded-full font-bold transition-all text-xs md:text-sm border cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                isActive
                  ? "bg-black text-white border-black shadow-md scale-105"
                  : "bg-white text-gray-700 border-gray-200 hover:border-gray-400 hover:text-black shadow-sm"
              }`}
            >
              {Icon && <Icon size={14} aria-hidden="true" />}
              <span>{cat.label}</span>
              {isFavChip && count !== undefined && count > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  isActive ? "bg-white/30 text-white" : "bg-pink-100 text-pink-700"
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      <main className="max-w-7xl mx-auto px-6 pb-24">
        {/* Results Header */}
        {!isLoading && (
          <div className="flex justify-between items-center mb-6 px-1">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-600" aria-live="polite">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? "treat" : "treats"}
              {searchQuery && ` for "${searchQuery}"`}
            </p>
            {(searchQuery || activeCategory !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
                className="text-xs font-bold text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {isLoading && (
          <div role="status" aria-busy="true" aria-label="Loading fresh treats">
            <span className="sr-only">Loading fresh treats...</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="bg-white rounded-[2rem] p-4 border border-gray-100 shadow-sm animate-pulse flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-square mb-4 rounded-2xl bg-gray-100" />
                    <div className="px-1 space-y-2 mb-4">
                      <div className="h-4 w-16 bg-gray-100 rounded-md" />
                      <div className="h-5 w-3/4 bg-gray-200 rounded-md" />
                      <div className="h-3.5 w-full bg-gray-100 rounded-md" />
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-3 px-1 border-t border-gray-50">
                    <div className="space-y-1.5">
                      <div className="h-2.5 w-8 bg-gray-100 rounded" />
                      <div className="h-6 w-14 bg-gray-200 rounded" />
                    </div>
                    <div className="h-11 w-28 bg-gray-200 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isLoading && filteredProducts.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300 max-w-md mx-auto p-8 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-pink-50 text-primary flex items-center justify-center mx-auto mb-3">
              <Cookie size={24} aria-hidden="true" />
            </div>
            <h4 className="text-xl font-bold text-gray-800 mb-2">No pastries found</h4>
            <p className="text-gray-600 text-sm mb-4">
              {activeCategory === "Favorites"
                ? "You haven't saved any favorites yet. Tap the heart icon on any pastry!"
                : "Try a different search term or category filter."}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="bg-primary text-white font-bold text-xs px-6 py-2.5 rounded-full hover:bg-pink-600 transition shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Browse All Pastries
            </button>
          </div>
        )}

        <motion.div
          layout={!shouldReduceMotion}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8"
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
                      duration: 0.4,
                      delay: Math.min(idx * 0.045, 0.28),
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

      {/* 3-Step Bento Conversion Strip & Customer Reviews */}
      <HowItWorksAndReviews />
    </div>
  );
}