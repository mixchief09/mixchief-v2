import { getProducts, proteinPerPouch } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

export const metadata = { title: "Shop | MixChief" };

export default async function Shop() {
  const products = await getProducts();
  const weight = products[0]?.weight ?? "200g";
  const protein = products[0] ? proteinPerPouch(products[0]) : 160;
  return (
    <>
      <section className="page-head"><div className="wrap">
        <p className="eyebrow">Shop</p><h1 className="xl">Pick your pouch</h1>
        <p className="lead">{weight} of savory protein powder per pouch: {protein}g of protein. Pea protein isolate. Zero shakers.</p>
      </div></section>
      <section className="wrap shop-teaser"><div className="grid">{products.map((p) => <ProductCard key={p.handle} p={p} />)}</div></section>
    </>
  );
}
