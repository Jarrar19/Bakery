import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles, Heart, Clock, Award } from "lucide-react";
import Image from "next/image";

export default function AboutPage() {
  const highlights = [
    {
      icon: Sparkles,
      title: "Stone-Milled Organic Flour & Butter",
      desc: "Unbleached heritage grains and farm-fresh cultured dairy sourced from regional producers.",
    },
    {
      icon: Clock,
      title: "Baked Fresh at 4:00 AM",
      desc: "Our bakers fire the ovens before dawn every morning so croissants and brioche arrive warm at opening.",
    },
    {
      icon: Heart,
      title: "Small-Batch Craft",
      desc: "No industrial lines. Every pastry is laminated, shaped, and glazed by hand in limited daily trays.",
    },
    {
      icon: Award,
      title: "Classic Technique",
      desc: "72-hour cold fermentation and disciplined French viennoiserie methods for crisp layers and tender crumb.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F1E8] text-[#231712] pb-24">
      <div className="max-w-6xl mx-auto px-5 md:px-10 pt-10 pb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#635147] hover:text-[#231712] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
        >
          <ArrowLeft size={15} aria-hidden="true" /> Back to Menu
        </Link>
      </div>

      {/* Hero Header */}
      <section className="max-w-4xl mx-auto px-5 md:px-10 text-center mb-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9A4A28] mb-4">
          Our Story
        </p>
        <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-medium text-[#231712] mb-6 tracking-tight leading-[1.08]">
          Handcrafted pastries, shaped before dawn.
        </h1>
        <p className="text-base md:text-lg text-[#635147] leading-relaxed max-w-2xl mx-auto">
          SweetSpot Bakehouse began as a quiet neighborhood kitchen with a single deck oven. Today, we still bake in small daily batches focused on honest ingredients, lamination, and balance.
        </p>
      </section>

      {/* Story & Editorial Photography */}
      <section className="max-w-6xl mx-auto px-5 md:px-10 mb-20">
        <div className="bg-[#FFFDF9] border border-[#DFD3C3] grid md:grid-cols-2 items-stretch">
          <div className="p-8 md:p-14 flex flex-col justify-center space-y-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A4A28]">
              Philosophy
            </p>
            <h2 className="font-heading text-3xl md:text-4xl font-medium text-[#231712] leading-tight">
              Flour, cultured butter, time & restraint.
            </h2>
            <p className="text-sm md:text-base text-[#635147] leading-relaxed">
              A memorable pastry is never just about sweetness—it is about aroma, flaky contrast, and temperature. From our 72-hour cold-fermented croissants to our tangy citrus glaze, every detail is deliberate.
            </p>
            <p className="text-sm md:text-base text-[#635147] leading-relaxed">
              Whether you are reserving a box for a celebration or stopping by on a weekday morning, every tray comes straight from our bakehouse floor.
            </p>
          </div>

          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[320px] md:max-h-[400px] bg-[#EDE4D6] border-t md:border-t-0 md:border-l border-[#DFD3C3] overflow-hidden">
            <Image
              src="/images/croissant.jpg"
              alt="Freshly baked artisan croissants on parchment at SweetSpot Bakehouse"
              fill
              sizes="(max-width: 768px) 92vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="max-w-6xl mx-auto px-5 md:px-10 mb-20">
        <div className="border-b border-[#DFD3C3] pb-6 mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A4A28] mb-2">
            Craft Standards
          </p>
          <h2 className="font-heading text-3xl font-medium text-[#231712]">
            Why Guests Return Every Morning
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 border-t border-l border-[#DFD3C3]">
          {highlights.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-[#FFFDF9] p-8 md:p-10 border-r border-b border-[#DFD3C3]"
              >
                <div className="w-11 h-11 border border-[#DFD3C3] bg-[#F6F1E8] flex items-center justify-center text-[#9A4A28] mb-5">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3 className="font-heading text-xl font-medium text-[#231712] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#635147] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Espresso CTA */}
      <section className="max-w-5xl mx-auto px-5 md:px-10">
        <div className="bg-[#231712] text-[#F6F1E8] p-10 md:p-16 text-center border border-[#3A2A22]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C89B54] mb-3">
            Daily Pre-Order
          </p>
          <h2 className="font-heading text-3xl md:text-4xl font-medium mb-4">
            Reserve before the trays clear.
          </h2>
          <p className="text-sm md:text-base text-[#CFC2B2] mb-8 max-w-md mx-auto leading-relaxed">
            Pre-order online with a 50% deposit and collect your fresh pastries at your chosen pickup window.
          </p>
          <Link
            href="/"
            className="min-h-12 px-8 bg-[#FFFDF9] text-[#231712] hover:bg-[#9A4A28] hover:text-[#FFFDF9] text-xs font-semibold uppercase tracking-[0.2em] inline-flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
          >
            Explore Today&apos;s Menu <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
