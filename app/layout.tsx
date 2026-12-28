import type { Metadata } from "next";
import { DM_Sans, Fredoka } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import CartSidebar from "./components/CartSidebar";
import Footer from "./components/Footer";
import FloatingMobileCart from "./components/FloatingMobileCart";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka" });

export const metadata: Metadata = {
  title: "SweetSpot | Artisan Bakery & Daily Pastry Bar",
  description:
    "Fresh, handmade artisan pastries baked daily with organic ingredients. Pre-order online with a 50% deposit for fast store pickup!",
  keywords: [
    "bakery",
    "artisan pastries",
    "fresh donuts",
    "croissants",
    "custom cakes",
    "store pickup",
  ],
  openGraph: {
    title: "SweetSpot | Artisan Bakery & Daily Pastry Bar",
    description:
      "Handcrafted pastries baked daily with organic ingredients. Pre-order online for fast store pickup.",
    siteName: "SweetSpot Bakery",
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
      <body className={`${dmSans.variable} ${fredoka.variable} antialiased font-body min-h-screen flex flex-col`}>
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