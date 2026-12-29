import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import AddToCartButton from "@/app/components/AddToCartButton";
import { parsePositiveIntId } from "@/lib/validation";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = parsePositiveIntId(id);

  if (productId === null) {
    notFound();
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    notFound();
  }

  const productForCart = {
    id: product.id,
    name: product.name,
    price: Number(product.price),
    image: product.image,
    category: product.category,
    description: product.description,
    popular: product.popular,
    inStock: product.inStock,
  };

  return (
    <div className="min-h-screen bg-[#F6F1E8] py-12 md:py-20 px-5 md:px-10">
      <div className="max-w-6xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#635147] hover:text-[#231712] mb-10 transition-colors"
        >
          <ArrowLeft size={15} aria-hidden="true" /> Back to Menu
        </Link>

        <div className="grid md:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Full-Bleed Editorial Photo */}
          <div className="md:col-span-5 relative aspect-[4/3] md:aspect-square max-w-md md:max-w-full mx-auto w-full overflow-hidden bg-[#EDE4D6] border border-[#DFD3C3]">
            {!product.inStock && (
              <div className="absolute top-4 left-4 z-10">
                <span className="bg-[#FFFDF9] text-[#231712] text-[10px] font-semibold uppercase tracking-[0.22em] px-3.5 py-1.5 border border-[#DFD3C3]">
                  Sold Out Today
                </span>
              </div>
            )}
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 92vw, 46vw"
              className={`object-cover ${!product.inStock ? "grayscale opacity-80" : ""}`}
            />
          </div>

          {/* Details */}
          <div className="md:col-span-7 space-y-8 md:pt-4">
            <div className="border-b border-[#DFD3C3] pb-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A4A28]">
                  {product.category}
                </span>
                {product.popular && product.inStock && (
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#231712] border border-[#DFD3C3] bg-[#FFFDF9] px-2.5 py-0.5">
                    House Favorite
                  </span>
                )}
              </div>
              <h1 className="font-heading text-4xl md:text-5xl font-medium text-[#231712] tracking-tight leading-tight">
                {product.name}
              </h1>
              <p className="text-2xl font-semibold text-[#231712] mt-4">
                ${Number(product.price).toFixed(2)}
              </p>
            </div>

            <p className="text-base text-[#635147] leading-relaxed">
              {product.description ||
                "Handmade in small batches before dawn using organic stone-milled flour and cultured butter."}
            </p>

            <div className="space-y-3 text-xs text-[#635147] border-y border-[#DFD3C3] py-5">
              <div className="flex justify-between">
                <span className="uppercase tracking-[0.18em]">Bake Schedule</span>
                <span className="font-semibold text-[#231712]">Fresh Daily at 4:00 AM</span>
              </div>
              <div className="flex justify-between">
                <span className="uppercase tracking-[0.18em]">Pickup Window</span>
                <span className="font-semibold text-[#231712]">8:00 AM – 6:30 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="uppercase tracking-[0.18em]">Pre-Order Deposit</span>
                <span className="font-semibold text-[#231712]">50% (${(Number(product.price) * 0.5).toFixed(2)})</span>
              </div>
            </div>

            <div className="flex">
              <AddToCartButton product={productForCart} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
