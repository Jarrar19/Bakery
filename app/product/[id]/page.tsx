import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import AddToCartButton from "@/app/components/AddToCartButton";
import { parsePositiveIntId } from "@/lib/validation";

export default async function ProductPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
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

  // --- THE FIX ---
  // Create a version of the product that is safe for the Client Component
  // We explicitly convert 'price' from Decimal to a standard Number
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
  // ----------------

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6">
      
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-gray-500 hover:text-black transition z-10">
        <ArrowLeft size={20} /> Back to Menu
      </Link>

      <div className="max-w-5xl w-full grid md:grid-cols-2 gap-12 items-center relative">
        
        {/* Left: Image */}
        <div className={`bg-white p-12 rounded-[3rem] shadow-xl relative group ${!product.inStock ? "opacity-80 grayscale" : ""}`}>
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-pink-100 rounded-full blur-3xl -z-10 opacity-70"></div>
           {!product.inStock && (
             <div className="absolute top-6 left-6 z-20">
               <span className="bg-red-600 text-white text-xs font-black px-4 py-1.5 rounded-full shadow-lg uppercase tracking-wider">
                 Sold Out
               </span>
             </div>
           )}
           <div className="relative aspect-square w-full">
             <Image 
               src={product.image} 
               alt={product.name}
               fill
               priority
               sizes="(max-width: 768px) 90vw, 45vw"
               className="object-contain drop-shadow-2xl group-hover:scale-110 transition-transform duration-500"
             />
           </div>
        </div>

        {/* Right: Details */}
        <div className="space-y-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-pink-500 font-bold tracking-widest uppercase text-sm">{product.category}</span>
              {!product.inStock && (
                <span className="text-xs font-bold text-red-500 bg-red-50 px-2.5 py-0.5 rounded-full">
                  Currently Unavailable
                </span>
              )}
            </div>
            <h1 className="text-5xl md:text-6xl font-heading font-bold text-gray-900 mt-2 mb-4 leading-tight">
              {product.name}
            </h1>
            <p className="text-xl text-gray-500 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="text-4xl font-bold text-primary">
            {/* Displaying the price safely */}
            ${Number(product.price).toFixed(2)}
          </div>

          <div className="flex gap-4">
             {/* Pass the CONVERTED product to the button */}
             <AddToCartButton product={productForCart} />
          </div>
        </div>

      </div>
    </div>
  );
}