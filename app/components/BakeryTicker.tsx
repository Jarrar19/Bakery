export default function BakeryTicker() {
  const items = [
    "Baked Before Dawn",
    "Stone-Milled Heritage Flour",
    "Cultured Normandy Butter",
    "50% Pre-Order Deposit",
    "Express QR Counter Pickup",
  ];

  return (
    <div
      className="bakery-ticker relative overflow-hidden bg-[#231712] text-[#EDE4D6] py-3 border-y border-[#3A2A22]"
      aria-label="Bakehouse standards"
    >
      <div className="flex w-max animate-bakery-marquee motion-reduce:animate-none motion-reduce:w-full motion-reduce:justify-center motion-reduce:flex-wrap motion-reduce:gap-x-6 motion-reduce:gap-y-2 motion-reduce:px-4">
        {[0, 1].map((copyIndex) => (
          <div
            key={copyIndex}
            aria-hidden={copyIndex === 1}
            className={`flex items-center gap-10 pr-10 text-[11px] font-medium uppercase tracking-[0.24em] whitespace-nowrap ${
              copyIndex === 1 ? "motion-reduce:hidden" : ""
            }`}
          >
            {items.map((item) => (
              <span key={`${copyIndex}-${item}`} className="inline-flex items-center gap-10">
                <span>{item}</span>
                <span className="w-1 h-1 rounded-full bg-[#C89B54]" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
