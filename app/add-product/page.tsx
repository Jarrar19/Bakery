"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const PRESET_IMAGES = [
  { label: "Berry Donut", path: "/images/donut-berry.jpg" },
  { label: "Choco Glaze", path: "/images/donut-choco.jpg" },
  { label: "Vanilla Slice", path: "/images/cake-vanilla.jpg" },
  { label: "Lemon Drizzle", path: "/images/cake-lemon.jpg" },
  { label: "Croissant", path: "/images/croissant.jpg" },
  { label: "Cocoa Cupcake", path: "/images/cupcake-red.jpg" },
];

export default function AddProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: "Donut",
    image: "/images/donut-berry.jpg",
    description: "Handmade daily in small batches with heritage flour and cultured butter.",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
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
        const data = await res.json().catch(() => ({}));
        setErrorMessage(data.error || "Failed to create product. Please check input values.");
      }
    } catch (error) {
      console.error(error);
      setErrorMessage("A network error occurred while saving the product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F1E8] flex items-center justify-center p-6 py-12">
      <div className="max-w-lg w-full bg-[#FFFDF9] p-8 md:p-10 border border-[#DFD3C3]">
        <div className="flex items-center gap-4 mb-7 pb-5 border-b border-[#EDE4D6]">
          <Link
            href="/admin"
            aria-label="Back to admin portal"
            className="w-10 h-10 border border-[#DFD3C3] bg-[#F6F1E8] flex items-center justify-center hover:border-[#231712] transition-colors text-[#231712]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
          </Link>
          <div>
            <p className="text-[10px] font-semibold text-[#9A4A28] uppercase tracking-[0.26em]">
              Staff Portal
            </p>
            <h1 className="font-heading text-2xl font-medium text-[#231712]">
              Add New Menu Item
            </h1>
          </div>
        </div>

        {errorMessage && (
          <div className="mb-5 p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
              Product Name
            </label>
            <input
              required
              type="text"
              placeholder="e.g., Cardamom Morning Bun"
              value={formData.name}
              className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
                Price ($)
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                placeholder="4.50"
                value={formData.price}
                className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
                Category
              </label>
              <select
                value={formData.category}
                className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors font-medium"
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

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={formData.description}
              className="w-full p-3.5 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-sm text-[#231712] focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]/30 transition-colors"
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#635147] mb-2">
              Editorial Photograph
            </label>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {PRESET_IMAGES.map((preset) => (
                <button
                  type="button"
                  key={preset.path}
                  onClick={() => setFormData({ ...formData, image: preset.path })}
                  className={`p-2 border flex flex-col items-center gap-1.5 transition-colors text-[11px] font-medium cursor-pointer ${
                    formData.image === preset.path
                      ? "border-[#9A4A28] bg-[#F6F1E8] text-[#231712]"
                      : "border-[#DFD3C3] bg-[#FFFDF9] text-[#635147] hover:border-[#231712]"
                  }`}
                >
                  <div className="relative w-full aspect-square bg-[#EDE4D6] overflow-hidden">
                    <Image
                      src={preset.path}
                      alt={preset.label}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <span className="truncate max-w-full">{preset.label}</span>
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="/images/custom-photo.jpg or URL"
              value={formData.image}
              className="w-full p-3 border border-[#DFD3C3] bg-[#F6F1E8]/60 text-xs text-[#635147] font-mono focus:bg-[#FFFDF9] focus:border-[#9A4A28] focus-visible:outline-none"
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-12 bg-[#231712] hover:bg-[#9A4A28] text-[#F6F1E8] text-xs font-semibold uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-60"
          >
            <Save size={16} aria-hidden="true" />{" "}
            {isSubmitting ? "Creating Item..." : "Save Product to Menu"}
          </button>
        </form>
      </div>
    </div>
  );
}
