import Link from "next/link";
import { ArrowLeft, MapPin, Clock, Phone, ArrowRight } from "lucide-react";

export default function LocationsPage() {
  const locations = [
    {
      name: "Downtown Flagship",
      address: "124 Pastry Boulevard, Downtown District",
      hours: "Mon – Sun: 7:00 AM – 7:00 PM",
      pickupWindow: "Pickups available from 8:00 AM to 6:30 PM",
      phone: "(555) 342-8901",
      tag: "Main Bakehouse",
      featured: true,
    },
    {
      name: "Westside Bakery & Café",
      address: "88 Artisan Alley, Westside",
      hours: "Tue – Sun: 8:00 AM – 6:00 PM",
      pickupWindow: "Pickups available from 9:00 AM to 5:30 PM",
      phone: "(555) 789-1234",
      tag: "Neighborhood Counter",
      featured: false,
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

      {/* Header */}
      <section className="max-w-4xl mx-auto px-5 md:px-10 text-center mb-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9A4A28] mb-4">
          Visit & Pick Up
        </p>
        <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-medium text-[#231712] mb-5 tracking-tight">
          Bakehouse Locations
        </h1>
        <p className="text-base md:text-lg text-[#635147] leading-relaxed max-w-2xl mx-auto">
          Order online to lock in your daily pastries. Choose your pickup slot, reserve with a 50% deposit, and collect straight from our express counter.
        </p>
      </section>

      {/* Locations Grid */}
      <section className="max-w-6xl mx-auto px-5 md:px-10 mb-20">
        <div className="grid md:grid-cols-2 gap-8">
          {locations.map((loc) => (
            <article
              key={loc.name}
              className={`bg-[#FFFDF9] p-8 md:p-10 border transition-colors ${
                loc.featured ? "border-[#9A4A28]/70" : "border-[#DFD3C3]"
              }`}
            >
              <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-[#EDE4D6]">
                <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#4B5A45]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4B5A45]" aria-hidden="true" />
                  Open Today
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A4A28]">
                  {loc.tag}
                </span>
              </div>

              <h2 className="font-heading text-2xl md:text-3xl font-medium text-[#231712] mb-6">
                {loc.name}
              </h2>

              <div className="space-y-4 text-sm text-[#635147] mb-8">
                <div className="flex items-start gap-3">
                  <MapPin className="text-[#9A4A28] shrink-0 mt-0.5" size={17} aria-hidden="true" />
                  <span>{loc.address}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="text-[#9A4A28] shrink-0 mt-0.5" size={17} aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#231712]">{loc.hours}</p>
                    <p className="text-xs text-[#635147] mt-0.5">{loc.pickupWindow}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="text-[#9A4A28] shrink-0" size={17} aria-hidden="true" />
                  <span>{loc.phone}</span>
                </div>
              </div>

              <div className="pt-5 border-t border-[#EDE4D6] flex flex-wrap items-center justify-between gap-4">
                <Link
                  href="/"
                  className="min-h-11 px-6 bg-[#231712] text-[#F6F1E8] hover:bg-[#9A4A28] text-[11px] font-semibold uppercase tracking-[0.18em] inline-flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A4A28]"
                >
                  Pre-Order Pickup <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <span className="text-xs text-[#635147]">Curbside parking available</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Pickup Guide */}
      <section className="max-w-4xl mx-auto px-5 md:px-10">
        <div className="bg-[#FFFDF9] border border-[#DFD3C3] p-8 md:p-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A4A28] mb-2">
            Pickup Guide
          </p>
          <h3 className="font-heading text-2xl md:text-3xl font-medium text-[#231712] mb-8">
            How Counter Pickup Works
          </h3>

          <div className="divide-y divide-[#EDE4D6] text-sm text-[#635147]">
            <div className="pb-6">
              <h4 className="font-heading text-lg font-medium text-[#231712] mb-1.5">
                01. Reserve with a 50% Deposit
              </h4>
              <p className="leading-relaxed">
                Select your pastries online to lock in your daily batch. Pricing and availability are verified directly against our kitchen catalog.
              </p>
            </div>
            <div className="py-6">
              <h4 className="font-heading text-lg font-medium text-[#231712] mb-1.5">
                02. Choose Your Date & Window
              </h4>
              <p className="leading-relaxed">
                Pick a convenient slot between 8:00 AM and 6:30 PM. Our bakers finish glazing and boxing right before your scheduled arrival.
              </p>
            </div>
            <div className="pt-6">
              <h4 className="font-heading text-lg font-medium text-[#231712] mb-1.5">
                03. Track Live & Scan Your QR Pass
              </h4>
              <p className="leading-relaxed">
                Follow live status on{" "}
                <Link href="/orders" className="text-[#9A4A28] font-semibold underline underline-offset-4 hover:text-[#231712]">
                  Track Orders
                </Link>
                . Once marked Ready, present your scannable QR pass at the express counter.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
