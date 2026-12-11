import type { Metadata } from "next";
import { Anton, DM_Sans } from "next/font/google";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import MotionRoot from "@/components/MotionRoot";
import TapeGate from "@/components/TapeGate";
import "lenis/dist/lenis.css";
import "./globals.css";

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton" });
const dm = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "MixChief | Savory protein powder. Caught adding protein again.",
  description: "Sprinkle-on savory protein powder made with pea protein isolate. 9g protein per 25g standee pouch. No shakes, no new habits.",
};

const gateScript = `try{var q=location.search.indexOf('tape')>-1;if(sessionStorage.getItem('mc-gate')==='1'&&!q){document.documentElement.classList.add('mc-seen')}else{document.documentElement.classList.add('mc-lock')}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${dm.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: gateScript }} /></head>
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <MotionRoot />
          <TapeGate />
        </CartProvider>
      </body>
    </html>
  );
}
