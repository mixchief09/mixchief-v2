"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/gsap";
import { formatPrice, type Product } from "@/lib/products";
import AddToCart from "./AddToCart";

type Slide = { handle: string; word: string; tag: string; bg: string; pouch: string };

// Soda-slider opening: the pouch stays put while its label slides through it,
// a giant flavour word sits behind it, and the page recolours.
export const SLIDES: Slide[] = [
  { handle: "tandoori", word: "Tandoori", tag: "Smoky", bg: "#B5372B", pouch: "/v3/tandoori-hero.webp" },
  { handle: "peri-peri", word: "Peri Peri", tag: "Fiery", bg: "#E0662F", pouch: "/v3/peri-hero.webp" },
  { handle: "cheese", word: "Cheese", tag: "Cheesy", bg: "#E3A328", pouch: "/v3/cheese-hero.webp" },
];

export default function SodaHero({ products }: { products: Product[] }) {
  const root = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const busy = useRef(false);
  const idx = useRef(0);
  const lastTouch = useRef(0);
  const p = products.find((x) => x.handle === SLIDES[i].handle)!;

  const { contextSafe } = useGSAP(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const intro = gsap.timeline({ paused: true })
      .from(".soda-word", { yPercent: 30, opacity: 0, duration: 1, ease: "expo.out" })
      .from(".soda-pouches", { y: "60vh", rotation: -6, duration: 1.2, ease: "expo.out" }, 0.1)
      .from(".soda-ui > *", { y: 30, opacity: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" }, 0.7);
    if (reduce) intro.progress(1);
    const w = window as unknown as { __mcReady?: boolean };
    if (w.__mcReady) intro.play(); else { window.addEventListener("mc:ready", () => intro.play(), { once: true }); gsap.delayedCall(8, () => intro.play()); }

    // gentle autoplay while visible and untouched
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(root.current!);
    const auto = gsap.delayedCall(6, function tick() {
      if (visible && performance.now() - lastTouch.current > 9000) go((idx.current + 1) % SLIDES.length);
      auto.restart(true);
    });
    return () => { io.disconnect(); auto.kill(); };
  }, { scope: root });

  const go = contextSafe((n: number) => {
    if (busy.current || n === idx.current) return;
    busy.current = true;
    const from = idx.current, dir = n > from ? 1 : -1;
    idx.current = n;
    const tl = gsap.timeline({ onComplete: () => { busy.current = false; } });
    // background + label strip slide together, like the can label sliding round
    tl.to(".soda-bgs-track", { xPercent: (-100 / SLIDES.length) * n, duration: 0.9, ease: "power3.inOut" }, 0)
      .to(".soda-pouches-track", { xPercent: (-100 / SLIDES.length) * n, duration: 0.9, ease: "power3.inOut" }, 0)
      .fromTo(`.soda-pouches-track img:nth-child(${n + 1})`, { rotation: dir * 9, scale: 0.92 }, { rotation: 0, scale: 1, duration: 1.1, ease: "power3.out" }, 0.1)
      .to(`.soda-pouches-track img:nth-child(${from + 1})`, { rotation: dir * -9, scale: 0.92, duration: 0.6, ease: "power2.in" }, 0)
      .set(`.soda-pouches-track img:nth-child(${from + 1})`, { rotation: 0, scale: 1 }, 0.95)
      .to(".soda-word", { yPercent: -18, opacity: 0, duration: 0.3, ease: "power2.in" }, 0)
      .add(() => setI(n), 0.3)
      .fromTo(".soda-word", { yPercent: 22, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: "expo.out", immediateRender: false }, 0.32);
  });

  const user = (n: number) => { lastTouch.current = performance.now(); go((n + SLIDES.length) % SLIDES.length); };

  // swipe on touch
  const sx = useRef(0);
  const s = SLIDES[i];
  return (
    <section className="soda" ref={root} style={{ "--wave": "rgba(255,255,255,.55)" } as React.CSSProperties}
      onPointerDown={(e) => { sx.current = e.clientX; }}
      onPointerUp={(e) => { const d = e.clientX - sx.current; if (Math.abs(d) > 60) user(idx.current + (d < 0 ? 1 : -1)); }}>
      <div className="soda-bgs"><div className="soda-bgs-track" style={{ width: `${SLIDES.length * 100}%` }}>
        {SLIDES.map((x) => <div key={x.handle} style={{ background: x.bg }} />)}
      </div></div>

      <h1 className="soda-word" style={{ fontSize: `min(30vw, ${150 / s.word.length}vw, 60vh)` }}>{s.word}</h1>

      <div className="soda-pouches" aria-label={`MixChief ${s.word} pouch`}>
        <div className="soda-pouches-track" style={{ width: `${SLIDES.length * 100}%` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {SLIDES.map((x) => <img key={x.handle} src={x.pouch} alt="" draggable={false} />)}
        </div>
      </div>

      <button className="soda-btn prev" onClick={() => user(idx.current - 1)} aria-label="Previous flavour" style={{ color: s.bg }}>
        <svg viewBox="0 0 24 24" width="30" height="30"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button className="soda-btn next" onClick={() => user(idx.current + 1)} aria-label="Next flavour" style={{ color: s.bg }}>
        <svg viewBox="0 0 24 24" width="30" height="30"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>

      <div className="soda-ui">
        <p className="soda-tag">{s.tag} savory protein powder · 9g per pouch</p>
        <div className="row">
          <AddToCart p={p} label={`Add ${p.name} · ${formatPrice(p.price)}`} className="btn cream" />
          <Link href={`/shop/${p.handle}`} className="btn line-btn">Details</Link>
        </div>
        <div className="soda-dots">{SLIDES.map((x, n) => <button key={x.handle} className={n === i ? "on" : ""} onClick={() => user(n)} aria-label={x.word} />)}</div>
      </div>
      <p className="soda-scroll">Scroll · 7 recipes</p>
    </section>
  );
}
