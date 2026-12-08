"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { MIX_SERVING_PROTEIN, signatureRecipe, withMix } from "@/lib/recipes";
import type { CartLine } from "@/lib/cart";

const GOAL = 240; // a month of one 8g spoon a day
const TICKS = [
  { g: 56, label: "1 week" },
  { g: 112, label: "2 weeks" },
  { g: 240, label: "1 month" },
];

/** The stash: a running protein total that counts up as you add pouches,
 *  a bar toward a month of +8g a day, and what that protein looks like in food. */
function ProteinMeter({ protein }: { protein: number }) {
  const num = useRef<HTMLSpanElement>(null);
  const shown = useRef({ v: protein });
  useEffect(() => {
    gsap.to(shown.current, { v: protein, duration: 0.9, ease: "power3.out", onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(shown.current.v)); } });
  }, [protein]);
  const pct = Math.min(100, (protein / GOAL) * 100);
  const days = Math.floor(protein / 8);
  const eggs = Math.round(protein / 6);
  const dal = Math.round(protein / 9);
  return (
    <div className="pm" aria-live="polite">
      <p className="pm-label">Protein in your stash</p>
      <p className="pm-total"><span ref={num}>{protein}</span><small>g</small></p>
      <div className="pm-bar" role="progressbar" aria-valuemin={0} aria-valuemax={GOAL} aria-valuenow={protein}>
        <i style={{ width: `${pct}%` }} />
        {TICKS.map((t) => <b key={t.g} className={protein >= t.g ? "hit" : ""} style={{ left: `${(t.g / GOAL) * 100}%` }}><em>{t.label}</em></b>)}
      </div>
      <p className="pm-eq">
        {protein === 0
          ? "0g so far. The Chief is disappointed."
          : <>That&apos;s <strong>{days} days</strong> of +8g a day. About as much protein as <strong>{eggs} eggs</strong> or <strong>{dal} bowls of dal</strong>.</>}
      </p>
    </div>
  );
}

/** Turns the stash into meals: servings per flavour, shown as that flavour's signature recipe. */
function StashMakes({ lines }: { lines: CartLine[] }) {
  const rows = lines.map((l) => {
    const perPouch = l.protein ?? 40;
    const servings = (perPouch / MIX_SERVING_PROTEIN) * l.qty;
    const r = signatureRecipe(l.handle);
    return { l, servings, r };
  }).filter((x) => x.r);
  if (!rows.length) return null;
  return (
    <div className="stash-makes">
      <p className="pm-label">Your stash makes</p>
      <ul>
        {rows.map(({ l, servings, r }) => (
          <li key={l.handle}>
            <b>{servings}×</b>
            <span>{r!.name}<small>{withMix(r!)}g protein each, {servings * withMix(r!)}g in all</small></span>
          </li>
        ))}
      </ul>
      <p className="stash-note">Approx. per serving. {MIX_SERVING_PROTEIN}g of it from MixChief, the rest from the food.</p>
    </div>
  );
}

export default function CartDrawer() {
  const { open, setOpen, lines, setQty, total, protein, checkoutUrl } = useCart();
  return (
    <>
      <div className={`scrim ${open ? "on" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? "on" : ""}`} aria-hidden={!open} aria-label="Cart">
        <div className="drawer-head"><h2>Your stash</h2><button onClick={() => setOpen(false)} aria-label="Close cart">✕</button></div>
        <ProteinMeter protein={protein} />
        {lines.length === 0 ? (
          <p className="empty">Nothing here yet. Add a pouch and watch the number climb.</p>
        ) : (
          <ul>
            {lines.map((l) => (
              <li key={l.handle}>
                <span className="thumb"><Image src={l.image} alt="" fill sizes="72px" style={{ objectFit: "cover", objectPosition: l.pos }} /></span>
                <div>
                  <strong>{l.name}</strong>
                  <span>{formatPrice(l.price)} · {(l.protein ?? 40) / MIX_SERVING_PROTEIN} servings × {MIX_SERVING_PROTEIN}g = {l.protein ?? 40}g protein</span>
                  <span className="li-total">{l.qty} {l.qty === 1 ? "pouch" : "pouches"} = {(l.protein ?? 40) * l.qty}g protein</span>
                  <div className="qty">
                    <button onClick={() => setQty(l.handle, l.qty - 1)} aria-label="Less">−</button><b>{l.qty}</b>
                    <button onClick={() => setQty(l.handle, l.qty + 1)} aria-label="More">+</button>
                  </div>
                </div>
                <em>{formatPrice(l.price * l.qty)}</em>
              </li>
            ))}
          </ul>
        )}
        <StashMakes lines={lines} />
        <div className="drawer-foot">
          {protein > 0 && (
            <div className="foot-protein" aria-live="polite">
              <p><b>{protein}g</b> protein in this order</p>
              <ul>
                <li><b>{Math.round(protein / 6)}</b> eggs</li>
                <li><b>{Math.round((protein / 18) * 100)}g</b> paneer</li>
                <li><b>{Math.round(protein / 9)}</b> bowls of dal</li>
              </ul>
              <small>That is what the MixChief in your cart adds, on top of your food.</small>
            </div>
          )}
          <div className="row"><span>Total</span><b>{formatPrice(total)}</b></div>
          <button
            className="btn"
            disabled={lines.length === 0 || !checkoutUrl}
            onClick={() => { if (checkoutUrl) window.location.href = checkoutUrl; }}
          >
            Checkout · {protein}g protein
          </button>
        </div>
      </aside>
    </>
  );
}
