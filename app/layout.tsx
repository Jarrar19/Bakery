import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import CartSidebar from "./components/CartSidebar";
import Footer from "./components/Footer";
import FloatingMobileCart from "./components/FloatingMobileCart";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  title: "SweetSpot Bakehouse | Small-Batch Artisan Bakery",
  description:
    "Small-batch viennoiserie, cakes, and brioche baked before dawn with heritage flour and cultured butter. Reserve online for timed store pickup.",
  keywords: [
    "artisan bakery",
    "bakehouse",
    "almond croissant",
    "brioche donuts",
    "custom cakes",
    "bakery pickup",
  ],
  openGraph: {
    title: "SweetSpot Bakehouse | Small-Batch Artisan Bakery",
    description:
      "Small-batch pastries baked before dawn. Pre-order online with a 50% deposit for timed pickup.",
    siteName: "SweetSpot Bakehouse",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${fraunces.variable} antialiased font-body bg-[#F6F1E8] text-[#231712] min-h-screen flex flex-col`}
      >
        <CartProvider>
          <Navbar />
          <CartSidebar />
          <div className="flex-1">{children}</div>
          <FloatingMobileCart />
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
