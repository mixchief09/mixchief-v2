import Link from "next/link";
import Image from "next/image";
import { formatPrice, type Product } from "@/lib/products";
import AddToCart from "./AddToCart";

export default function ProductCard({ p }: { p: Product }) {
  return (
    <article className="pcard" data-reveal="card">
      <Link href={`/shop/${p.handle}`} className="pcard-img" aria-label={`${p.name} details`}>
        <Image src={p.photo.src} alt={p.photo.alt} fill sizes="(max-width: 860px) 90vw, 380px" style={{ objectFit: "cover", objectPosition: p.photo.pos }} />
        <span className="pcard-tag" style={{ background: p.color, color: p.ink }}>{p.name}</span>
      </Link>
      <div className="pcard-body">
        <div><h3>{p.name}</h3><p>{p.tagline}</p></div>
        <div className="pcard-buy">
          <span className="pcard-price">{p.compareAtPrice && <s className="was">{formatPrice(p.compareAtPrice)}</s>}<b>{formatPrice(p.price)}</b></span>
          <AddToCart p={p} label="Add" className="btn sm" />
        </div>
      </div>
    </article>
  );
}
