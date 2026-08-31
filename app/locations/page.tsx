import Link from "next/link";
import { ArrowLeft, MapPin, Clock, Phone, Sparkles, Navigation, Info } from "lucide-react";

export default function LocationsPage() {
  const locations = [
    {
      name: "SweetSpot Downtown Flagship",
      address: "124 Pastry Boulevard, Downtown District",
      hours: "Mon – Sun: 7:00 AM – 7:00 PM",
      pickupWindow: "Pickups available from 8:00 AM to 6:30 PM",
      phone: "(555) 342-8901",
      status: "Open Today",
      featured: true,
    },
    {
      name: "SweetSpot Westside Bakery & Cafe",
      address: "88 Artisan Alley, Westside",
      hours: "Tue – Sun: 8:00 AM – 6:00 PM",
      pickupWindow: "Pickups available from 9:00 AM to 5:30 PM",
      phone: "(555) 789-1234",
      status: "Open Today",
      featured: false,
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
          Visit & Pick Up
        </span>
        <h1 className="text-4xl md:text-6xl font-heading font-black text-gray-900 mb-6 tracking-tight">
          Bakery Locations & <span className="text-primary">Pickup Info</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto">
          Order online to lock in your fresh pastries. Choose your pickup time, pay the 50% deposit, and collect your treats fresh from the oven.
        </p>
      </section>

      {/* Locations Grid */}
      <section className="max-w-5xl mx-auto px-6 mb-16">
        <div className="grid md:grid-cols-2 gap-8">
          {locations.map((loc, index) => (
            <div
              key={index}
              className={`bg-white rounded-[2.5rem] p-8 shadow-sm border transition-all ${
                loc.featured
                  ? "border-pink-200 shadow-pink-100/50 shadow-md ring-2 ring-pink-400/20"
                  : "border-gray-100"
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-bold px-3 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  {loc.status}
                </span>
                {loc.featured && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-pink-600 bg-pink-50 px-3 py-1 rounded-full">
                    <Sparkles size={12} /> Main Kitchen
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-4">{loc.name}</h2>

              <div className="space-y-4 text-sm text-gray-600 mb-8">
                <div className="flex items-start gap-3">
                  <MapPin className="text-primary shrink-0 mt-0.5" size={18} />
                  <span>{loc.address}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="text-primary shrink-0 mt-0.5" size={18} />
                  <div>
                    <p className="font-semibold text-gray-800">{loc.hours}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{loc.pickupWindow}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="text-primary shrink-0" size={18} />
                  <span>{loc.phone}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <Link
                  href="/"
                  className="bg-black text-white text-sm font-bold px-6 py-3 rounded-full hover:bg-primary transition shadow-md inline-flex items-center gap-2"
                >
                  <Navigation size={14} /> Pre-order Pickup
                </Link>
                <span className="text-xs text-gray-400 font-medium">Free curbside parking</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pickup FAQ Section */}
      <section className="max-w-4xl mx-auto px-6">
        <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center text-primary">
              <Info size={20} />
            </div>
            <h3 className="text-2xl font-heading font-bold text-gray-900">How Store Pickup Works</h3>
          </div>

          <div className="space-y-6 text-sm text-gray-600">
            <div className="border-b border-gray-100 pb-4">
              <h4 className="font-bold text-gray-800 text-base mb-1">1. Pre-order with 50% Deposit</h4>
              <p>
                Browse our menu, customize your order, and pay 50% online to reserve your fresh treats. The remaining balance is payable at pickup by card or cash.
              </p>
            </div>

            <div className="border-b border-gray-100 pb-4">
              <h4 className="font-bold text-gray-800 text-base mb-1">2. Select Your Date & Time</h4>
              <p>
                Choose the convenient pickup slot during checkout. We start preparing your batch right before your arrival window to guarantee peak freshness.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-gray-800 text-base mb-1">3. Track & Pick Up</h4>
              <p>
                Check the real-time status of your order on the{" "}
                <Link href="/orders" className="text-primary font-bold hover:underline">
                  My Orders
                </Link>{" "}
                page. When it says &quot;Ready&quot;, head to the express counter and grab your bakery box!
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
