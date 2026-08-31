"use client";

import { useState, useEffect, useMemo } from "react";
import ProductCard from "./components/ProductCard";
import { Search, X, Sparkles } from "lucide-react";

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
    { label: "All", value: "All" },
    { label: "⭐ Best Sellers", value: "Best Sellers" },
    { label: "❤️ Favorites", value: "Favorites" },
    { label: "Donuts", value: "Donut" },
    { label: "Cakes", value: "Cake" },
    { label: "Pastries", value: "Pastry" },
    { label: "Tarts", value: "Tart" },
    { label: "Bakery", value: "Bakery" },
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF7] font-sans text-gray-900">
      {/* Hero Section */}
      <header className="px-6 pt-12 pb-6 md:pt-16 md:pb-8 max-w-7xl mx-auto text-center">
        <span className="inline-flex items-center gap-1.5 bg-pink-100 text-pink-600 text-xs md:text-sm font-bold uppercase tracking-wider px-4 py-1.5 rounded-full mb-4">
          <Sparkles size={14} /> Artisan Bakery & Daily Pastry Bar
        </span>
        <h1 className="text-5xl md:text-7xl font-heading font-black text-gray-900 mb-4 tracking-tight">
          Baked with <span className="text-primary">Love.</span>
        </h1>
        <p className="text-base md:text-lg text-gray-500 max-w-xl mx-auto leading-relaxed">
          Fresh, handmade pastries baked daily with organic ingredients.
          Pre-order online with a 50% deposit for fast store pickup!
        </p>

        {/* Live Search Bar */}
        <div className="max-w-md mx-auto mt-8 relative">
          <div className="relative flex items-center">
            <Search size={18} className="absolute left-4 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search donuts, croissants, cakes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-10 py-3.5 bg-white border border-gray-200 rounded-full shadow-sm focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 text-sm transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 p-1 text-gray-400 hover:text-gray-600 rounded-full cursor-pointer"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Category Filter Chips */}
      <div className="flex justify-center gap-2 mb-10 flex-wrap px-4 max-w-5xl mx-auto">
        {categories.map((cat) => {
          const isFavChip = cat.value === "Favorites";
          const count = isFavChip ? favorites.length : undefined;

          return (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`px-4 py-2 rounded-full font-bold transition-all text-xs md:text-sm border cursor-pointer flex items-center gap-1.5 ${
                activeCategory === cat.value
                  ? "bg-black text-white border-black shadow-md scale-105"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-400 hover:text-black shadow-sm"
              }`}
            >
              <span>{cat.label}</span>
              {isFavChip && count !== undefined && count > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  activeCategory === "Favorites" ? "bg-white/30 text-white" : "bg-pink-100 text-pink-700"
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
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? "treat" : "treats"}
              {searchQuery && ` for "${searchQuery}"`}
            </p>
            {(searchQuery || activeCategory !== "All") && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {isLoading && (
          <div className="text-center py-24">
            <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-500 font-medium">Loading fresh treats...</p>
          </div>
        )}

        {!isLoading && filteredProducts.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300 max-w-md mx-auto p-8 shadow-sm">
            <h3 className="text-3xl mb-2">🍪</h3>
            <h4 className="text-xl font-bold text-gray-700 mb-2">No pastries found</h4>
            <p className="text-gray-400 text-sm mb-4">
              {activeCategory === "Favorites"
                ? "You haven't saved any favorites yet. Tap the heart icon on any pastry!"
                : "Try a different search term or category filter."}
            </p>
            <button
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="bg-primary text-white font-bold text-xs px-6 py-2.5 rounded-full hover:bg-pink-600 transition shadow-sm cursor-pointer"
            >
              Browse All Pastries
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isFavorite={favorites.includes(product.id)}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      </main>
    </div>
  );
}