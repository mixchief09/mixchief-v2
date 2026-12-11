import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getProducts, formatPrice, totalProtein, POUCH_WEIGHT_G, POUCH_PROTEIN_G } from "@/lib/products";
import AddToCart from "@/components/AddToCart";
import ProductGallery from "@/components/ProductGallery";

export async function generateStaticParams() { return (await getProducts()).map((p) => ({ handle: p.handle })); }

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const p = await getProduct(handle);
  if (!p) notFound();
  const protein = totalProtein(p);
  const netWeight = p.pouchCount * POUCH_WEIGHT_G;
  return (
    <section className="pdp" style={{ background: p.color, color: p.ink }}>
      <div className="wrap pdp-grid">
        <ProductGallery photos={p.gallery} />
        <div className="pdp-info">
          <Link href="/shop" className="back">← All flavours</Link>
          <h1 className="xl">{p.name}</h1>
          <p className="lead">{p.description}</p>
          <table className="facts">
            <tbody>
              <tr><th colSpan={2}>Per standee pouch (25g)</th></tr>
              <tr><td>Protein</td><td>{POUCH_PROTEIN_G} g</td></tr>
              <tr><td>Protein source</td><td>Pea protein isolate</td></tr>
              <tr><td>Box contains</td><td>{p.pouchCount} pouches ({netWeight}g, {protein}g protein)</td></tr>
            </tbody>
          </table>
          {p.heat > 0 && (
            <div className="heat" aria-label={`Heat ${p.heat} of 5`}>Heat {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= p.heat ? "on" : ""} />)}</div>
          )}
          {p.tryOn.length > 0 && (
            <>
              <h3 className="xl sm">Sneak it into</h3>
              <ul className="chips">{p.tryOn.map((t) => <li key={t}>{t}</li>)}</ul>
            </>
          )}
          <p className="price">
            {p.compareAtPrice && <s className="was">{formatPrice(p.compareAtPrice)}</s>}
            <b>{formatPrice(p.price)}</b> · Net wt. {netWeight}g
          </p>
          <AddToCart p={p} />
        </div>
      </div>
    </section>
  );
}
