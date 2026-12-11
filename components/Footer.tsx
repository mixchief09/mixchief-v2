import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="foot-big" aria-hidden>Caught adding protein <em>again.</em></div>
      <div className="foot-grid wrap">
        <div><h3>MixChief</h3><p>Savory protein powder, sprinkled in by The Chief himself. Sprinkle, mix, done. Made with pea protein isolate.</p></div>
        <div><h4>Shop</h4><Link href="/shop/tandoori">Tandoori</Link><Link href="/shop/peri-peri">Peri Peri</Link><Link href="/shop/cheese">Cheese</Link><Link href="/shop/assorted-3">Assorted (3)</Link><Link href="/shop/assorted-6">Assorted (6)</Link></div>
        <div><h4>Chief HQ</h4><Link href="/about">Our story</Link><Link href="/#how">How it works</Link></div>
      </div>
      <p className="fine">© 2026 MixChief. Same khana. Extra gains.</p>
    </footer>
  );
}
