import { getProducts } from "@/lib/products";
import SodaHero from "@/components/SodaHero";
import RecipeReel from "@/components/RecipeReel";
import Marquee from "@/components/Marquee";
import ProductCard from "@/components/ProductCard";

const ticker = ["9g protein per standee pouch", "Pea protein isolate", "Eggs", "Fries", "Maggi", "Dips", "Paneer", "Toast", "Dal"];

export default async function Home() {
  const products = await getProducts();
  return (
    <>
      <SodaHero products={products} />
      <Marquee items={ticker} />
      <section className="rc-intro wrap" data-reveal>
        <p className="eyebrow">Seven ways to sneak it in</p>
        <h2 className="xl">Same khana.<br /><em>Stronger.</em></h2>
        <p className="lead">Your ingredients on the left. One pouch from The Chief on the right. Scroll, and watch them become dinner.</p>
      </section>
      <RecipeReel products={products} />
      <section className="wrap shop-teaser" id="shop">
        <p className="eyebrow">Shop</p>
        <h2 className="xl">Pick your pouch</h2>
        <div className="grid">{products.map((p) => <ProductCard key={p.handle} p={p} />)}</div>
      </section>
    </>
  );
}
