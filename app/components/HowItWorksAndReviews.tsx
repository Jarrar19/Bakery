import Link from "next/link";
import { Cookie, Clock, QrCode, ArrowRight, Star, MapPin } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Pick Fresh Treats",
    desc: "Browse today's small-batch donuts, cakes, croissants, and tarts baked fresh at 4 AM.",
    Icon: Cookie,
    accent: "bg-pink-50 text-primary",
  },
  {
    step: "02",
    title: "Book Pickup Slot",
    desc: "Choose your convenient pickup window between 8:00 AM and 6:30 PM with server-verified pricing.",
    Icon: Clock,
    accent: "bg-amber-50 text-amber-700",
  },
  {
    step: "03",
    title: "Scan QR & Collect",
    desc: "Track live kitchen status and present your scannable QR pickup pass at the express counter.",
    Icon: QrCode,
    accent: "bg-rose-50 text-rose-600",
  },
];

const REVIEWS = [
  {
    quote: "The almond croissants are genuinely flaky and warm every single time we pick up.",
    author: "Ananya R.",
    role: "Regular Customer",
  },
  {
    quote: "Booking a pickup slot with the QR pass saved so much time for our birthday order.",
    author: "Rohan K.",
    role: "Weekend Pre-Order",
  },
  {
    quote: "Lemon drizzle and red velvet cupcakes were the highlight of our office brunch.",
    author: "Meera S.",
    role: "Event Host",
  },
];

export default function HowItWorksAndReviews() {
  return (
    <section className="max-w-7xl mx-auto px-6 pb-20 space-y-16">
      {/* 3-Step Bento Conversion Strip */}
      <div>
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="inline-block bg-white/85 border border-pink-200 text-pink-700 text-[11px] font-extrabold uppercase tracking-widest px-3.5 py-1 rounded-full mb-3 shadow-sm">
            How Pre-Order Works
          </span>
          <h2 className="text-3xl md:text-4xl font-heading font-black text-gray-900 tracking-tight">
            Fresh from the Oven in 3 Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map(({ step, title, desc, Icon, accent }) => (
            <div
              key={step}
              className="bg-white/80 backdrop-blur-md border border-white/90 rounded-[2rem] p-7 shadow-lg shadow-pink-100/40 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${accent}`}>
                  <Icon size={22} aria-hidden="true" />
                </div>
                <span className="font-heading font-black text-2xl text-gray-300" aria-hidden="true">
                  {step}
                </span>
              </div>
              <h3 className="font-heading font-bold text-xl text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Social Proof & CTA Bento Banner */}
      <div className="bg-white/75 backdrop-blur-xl border border-white/90 rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-pink-100/50">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 pb-6 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-1 text-amber-500 mb-2" aria-label="Rated 5 out of 5 stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={16} className="fill-amber-400 text-amber-400" aria-hidden="true" />
              ))}
            </div>
            <h2 className="text-2xl md:text-3xl font-heading font-black text-gray-900">
              Loved by Our Neighborhood
            </h2>
          </div>
          <Link
            href="/locations"
            className="inline-flex items-center gap-2 bg-gray-900 text-white text-xs font-bold px-5 py-3 rounded-full hover:bg-primary transition shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <MapPin size={14} aria-hidden="true" /> Visit Locations <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {REVIEWS.map((review) => (
            <blockquote
              key={review.author}
              className="bg-white/90 border border-gray-100 rounded-2xl p-5 flex flex-col justify-between shadow-sm"
            >
              <p className="text-sm text-gray-700 leading-relaxed italic mb-4">
                &ldquo;{review.quote}&rdquo;
              </p>
              <footer className="text-xs">
                <span className="font-bold text-gray-900 block">{review.author}</span>
                <span className="text-gray-500">{review.role}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
