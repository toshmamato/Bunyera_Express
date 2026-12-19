import Script from 'next/script';
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "@/styles/globals.css";
import { CartProvider } from "@/context/CartContext";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Toast from "@/components/ui/Toast";

const playfair = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata = {
  title: "BUNYERA EXPRESS ” Beyond Fast. Beyond Taste.",
  description:
    "Discover extraordinary flavors, premium dishes and exceptional delivery experiences.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="uz" className={`${playfair.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-midnight font-sans text-ivory antialiased">
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" />
        <LanguageProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <Toast />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

