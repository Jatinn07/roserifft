import type { Metadata } from "next";
import localFont from "next/font/local";
import SmoothScroll from "@/components/common/smooth-scroll";
import { ClerkProvider } from "@clerk/nextjs";
import { clerkEnabled } from "@/lib/auth-config";
import { CartProvider } from "@/components/common/cart-provider";
import OrderSessionProvider from "@/components/auth/order-session-provider";
import "lenis/dist/lenis.css";
import "./globals.css";

const montserrat = localFont({
  src: "./fonts/montserrat-latin.woff2",
  variable: "--font-montserrat",
  weight: "100 900",
  display: "swap",
});

const bodoni = localFont({
  src: "./fonts/bodoni-moda-latin.woff2",
  variable: "--font-bodoni",
  weight: "400",
  display: "swap",
});

const cormorant = localFont({
  src: "./fonts/cormorant-garamond-italic-latin.woff2",
  variable: "--font-cormorant",
  weight: "400",
  style: "italic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rose Rift — A Little More You",
  description:
    "Jewellery that feels like you — forever. Discover the Rose Rift collection of earrings, necklaces, rings and bracelets.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const content = <CartProvider><OrderSessionProvider enabled={clerkEnabled}>{children}</OrderSessionProvider></CartProvider>;
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${bodoni.variable} ${cormorant.variable} antialiased`}
    >
      <body className={montserrat.className}>
        <SmoothScroll />
        {clerkEnabled ? (
          <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" appearance={{ variables: { colorPrimary: "#390510", colorBackground: "#fff2f0", colorForeground: "#35191e", borderRadius: "8px", fontFamily: "var(--font-montserrat), sans-serif" } }}>{content}</ClerkProvider>
        ) : content}
      </body>
    </html>
  );
}
