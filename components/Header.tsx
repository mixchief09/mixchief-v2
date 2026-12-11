"use client";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/lib/cart";

export default function Header() {
  const { count, setOpen } = useCart();
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="MixChief home">
        <span className="brand-crop"><Image src="/img/logo.jpg" alt="MixChief mascot, The Chief" width={200} height={200} priority /></span>
        <span className="brand-word">MixChief</span>
      </Link>
      <nav>
        <Link href="/shop">Shop</Link>
        <Link href="/#flavours">Flavours</Link>
        <Link href="/about">Our story</Link>
        <Link href="/#how">How it works</Link>
      </nav>
      <button className="cart-btn" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
        Cart <span>{count}</span>
      </button>
    </header>
  );
}
