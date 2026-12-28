import { Sparkles } from "lucide-react";

const TICKER_ITEMS = [
  "Freshly Baked Daily at 4 AM",
  "100% Organic Flour & Farm Butter",
  "50% Advance Pre-Order",
  "Express QR Pickup Pass",
  "2 Store Locations",
];

export default function BakeryTicker() {
  return (
    <div
      className="bakery-ticker relative overflow-hidden bg-gray-900 text-white py-3 border-y border-white/10"
      aria-label="Bakery highlights"
    >
      <div className="flex w-max animate-bakery-marquee motion-reduce:animate-none motion-reduce:w-full motion-reduce:justify-center motion-reduce:flex-wrap motion-reduce:gap-x-6 motion-reduce:gap-y-2 motion-reduce:px-4">
        {[0, 1].map((copyIndex) => (
          <div
            key={copyIndex}
            aria-hidden={copyIndex === 1}
            className={`flex items-center gap-8 pr-8 text-xs font-extrabold uppercase tracking-widest whitespace-nowrap ${
              copyIndex === 1 ? "motion-reduce:hidden" : ""
            }`}
          >
            {TICKER_ITEMS.map((item) => (
              <span key={`${copyIndex}-${item}`} className="inline-flex items-center gap-2">
                <Sparkles size={12} className="text-pink-400" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
