"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const PRESET_IMAGES = [
  { label: "Pink Donut", path: "/donut-pink.png" },
  { label: "Choco Glaze", path: "/donut-choco.png" },
  { label: "Vanilla Cake", path: "/cake-vanilla.png" },
  { label: "Lemon Cake", path: "/cake-lemon.png" },
  { label: "Almond Croissant", path: "/croissant.png" },
  { label: "Red Velvet Cupcake", path: "/cupcake-red.png" },
];

export default function AddProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: "Donut",
    image: "/donut-pink.png",
    description: "Handmade daily in small batches with premium organic ingredients.",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          inStock: true,
        }),
      });

      if (res.ok) {
        router.push("/admin");
      } else {
        alert("Failed to create product. Please check input values.");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred while saving product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6 py-12">
      <div className="max-w-lg w-full bg-white p-8 md:p-10 rounded-[2.5rem] shadow-xl border border-gray-100">
        <div className="flex items-center gap-4 mb-6">
          <Link
            href="/admin"
            className="p-2.5 bg-gray-100 rounded-full hover:bg-gray-200 transition text-gray-700 cursor-pointer"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">Admin Portal</span>
            <h1 className="text-2xl font-heading font-bold text-gray-900">Add New Menu Item</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
              Product Name
            </label>
            <input
              required
              type="text"
              placeholder="e.g., Raspberry Glaze Donut"
              value={formData.name}
              className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition"
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          {/* Price and Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                Price ($)
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                placeholder="4.50"
                value={formData.price}
                className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition"
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition font-medium"
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="Donut">Donut</option>
                <option value="Cake">Cake</option>
                <option value="Pastry">Pastry</option>
                <option value="Tart">Tart</option>
                <option value="Bakery">Bakery</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={formData.description}
              placeholder="Fluffy dough infused with real strawberry puree..."
              className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 focus:bg-white focus:border-pink-500 focus:outline-none transition text-sm"
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          {/* Image Selection Presets */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
              Select Pastry Visual
            </label>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {PRESET_IMAGES.map((preset) => (
                <button
                  type="button"
                  key={preset.path}
                  onClick={() => setFormData({ ...formData, image: preset.path })}
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition text-xs font-medium cursor-pointer ${
                    formData.image === preset.path
                      ? "border-pink-500 bg-pink-50 text-pink-700 shadow-sm"
                      : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300"
                  }`}
                >
                  <div className="relative w-10 h-10">
                    <Image
                      src={preset.path}
                      alt={preset.label}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <span className="truncate max-w-full">{preset.label}</span>
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="/custom-image.png or URL"
              value={formData.image}
              className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 text-xs text-gray-600 font-mono"
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary text-white py-4 rounded-xl font-bold text-base hover:bg-pink-600 shadow-lg shadow-pink-200 transition flex items-center justify-center gap-2 mt-6 cursor-pointer"
          >
            <Save size={18} /> {isSubmitting ? "Creating Item..." : "Save Product to Menu"}
          </button>
        </form>
      </div>
    </div>
  );
}