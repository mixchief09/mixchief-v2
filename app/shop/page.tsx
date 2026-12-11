import { getProducts } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

export const metadata = { title: "Shop | MixChief" };

export default async function Shop() {
  const products = await getProducts();
  return (
    <>
      <section className="page-head"><div className="wrap">
        <p className="eyebrow">Shop</p><h1 className="xl">Pick your pouch</h1>
        <p className="lead">25g standee pouches, 9g of pea protein isolate each. Pick a single flavour box or go assorted. Zero shakers.</p>
      </div></section>
      <section className="wrap shop-teaser"><div className="grid">{products.map((p) => <ProductCard key={p.handle} p={p} />)}</div></section>
    </>
  );
}
