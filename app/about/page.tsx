import Link from "next/link";
import { ArrowLeft, Sparkles, Heart, Clock, Award } from "lucide-react";
import Image from "next/image";

export default function AboutPage() {
  const highlights = [
    {
      icon: Sparkles,
      title: "100% Organic Flours & Butter",
      desc: "We source our unbleached heritage grains and farm-fresh dairy from sustainable, local producers.",
    },
    {
      icon: Clock,
      title: "Baked Fresh at 4:00 AM",
      desc: "Our bakers start before dawn every single morning so your croissants and donuts are oven-warm.",
    },
    {
      icon: Heart,
      title: "Small-Batch Passion",
      desc: "No mass production lines. Every treat is crafted, shaped, and decorated by hand with meticulous care.",
    },
    {
      icon: Award,
      title: "Award-Winning Recipes",
      desc: "Refined over years of French and modern confectionery techniques to achieve the perfect crumb.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-gray-900 pb-20">
      {/* Top Banner */}
      <div className="max-w-5xl mx-auto px-6 pt-10 pb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-black transition mb-8 bg-white px-4 py-2 rounded-full border border-gray-100 shadow-sm"
        >
          <ArrowLeft size={16} /> Back to Menu
        </Link>
      </div>

      {/* Hero Header */}
      <section className="max-w-4xl mx-auto px-6 text-center mb-16">
        <span className="inline-block bg-pink-100 text-pink-600 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
          Our Sweet Story
        </span>
        <h1 className="text-4xl md:text-6xl font-heading font-black text-gray-900 mb-6 tracking-tight">
          Handcrafted Pastries, Made Daily with <span className="text-primary">Passion.</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto">
          SweetSpot started as a tiny dream in a neighborhood kitchen. Today, we are dedicated to bringing you the most comforting, vibrant, and delectable treats in town.
        </p>
      </section>

      {/* Story & Visual Feature */}
      <section className="max-w-5xl mx-auto px-6 mb-20">
        <div className="bg-white rounded-[2.5rem] p-8 md:p-14 shadow-sm border border-gray-100 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-heading font-bold text-gray-900 leading-tight">
              Flour, Butter, Sugar & Pure Joy 🥐
            </h2>
            <p className="text-gray-600 leading-relaxed">
              We believe a truly great pastry is more than just sweetness—it&apos;s about texture, balance, and nostalgia. From our 72-hour slow-fermented croissant dough to our zesty hand-squeezed lemon glaze, every layer is intentional.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Whether you are celebrating a special birthday or simply treating yourself to a morning pick-me-up, we pour heart into every single confection.
            </p>
          </div>

          <div className="relative aspect-square rounded-3xl overflow-hidden bg-pink-50 flex items-center justify-center p-8 border border-pink-100/50">
            <div className="relative w-full h-full">
              <Image
                src="/croissant.png"
                alt="SweetSpot freshly baked artisan croissant"
                fill
                className="object-contain hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values / Highlights */}
      <section className="max-w-5xl mx-auto px-6 mb-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-heading font-bold text-gray-900 mb-3">
            Why People Love SweetSpot
          </h2>
          <p className="text-gray-500">Uncompromising quality in every bite.</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {highlights.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:border-pink-200 transition-all hover:shadow-md"
              >
                <div className="w-12 h-12 rounded-2xl bg-pink-50 flex items-center justify-center text-primary mb-5">
                  <Icon size={24} />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Call to action */}
      <section className="max-w-3xl mx-auto px-6 text-center">
        <div className="bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-[2.5rem] p-10 md:p-14 shadow-xl">
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
            Ready to Taste the Difference?
          </h2>
          <p className="text-pink-100 mb-8 max-w-md mx-auto">
            Order online in advance with a 50% deposit and have your fresh pastries ready for pickup!
          </p>
          <Link
            href="/"
            className="inline-block bg-white text-pink-600 font-bold px-8 py-3.5 rounded-full text-lg shadow-lg hover:bg-gray-50 hover:scale-105 transition-all"
          >
            Explore Today&apos;s Menu 🍩
          </Link>
        </div>
      </section>
    </div>
  );
}
