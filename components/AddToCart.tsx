"use client";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { spice } from "@/lib/trail";
import { useCart } from "@/lib/cart";
import { proteinPerPouch, type Product } from "@/lib/products";

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + (amt > 0 ? (255 - v) * amt : v * amt))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** A stand-up pouch in the chosen flavour colour: crimped seal, zip, label panel, foil gloss. */
function pouchSvg(p: Product) {
  const id = "g" + Math.random().toString(36).slice(2, 7);
  const dark = p.ink === "#1B0F0B";
  const nameFill = dark ? "#1B0F0B" : "#F6EDE0";
  return `<svg viewBox="0 0 64 96" width="64" height="96" xmlns="http://www.w3.org/2000/svg" style="overflow:visible;display:block">
  <defs>
    <linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="${shade(p.color, -0.32)}"/><stop offset=".3" stop-color="${shade(p.color, 0.12)}"/><stop offset=".62" stop-color="${p.color}"/><stop offset="1" stop-color="${shade(p.color, -0.38)}"/></linearGradient>
    <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <pattern id="${id}c" width="2.6" height="4" patternUnits="userSpaceOnUse"><rect width="1.1" height="4" fill="#000" opacity=".28"/><rect x="1.3" width="1" height="4" fill="#fff" opacity=".16"/></pattern>
  </defs>
  <path d="M5 8 H59 Q62 9 61.5 14 L59.5 82 Q59 90 52 91 H12 Q5 90 4.5 82 L2.5 14 Q2 9 5 8Z" fill="url(#${id}b)"/>
  <path d="M5 8 H59 Q62 9 61.5 14 L61 18 H3 L2.5 14 Q2 9 5 8Z" fill="url(#${id}c)"/>
  <path d="M3.2 22 H60.8" stroke="#000" stroke-opacity=".3" stroke-width="1"/><path d="M3.3 23.4 H60.7" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>
  <text x="32" y="45" text-anchor="middle" font-size="13" fill="${nameFill}" style="font-family:var(--head);text-transform:uppercase;letter-spacing:.5px">${p.name}</text>
  <rect x="9" y="52" width="46" height="24" rx="4" fill="#F6EDE0"/>
  <text x="32" y="69" text-anchor="middle" font-size="15" fill="#C4251A" style="font-family:var(--head)">8g</text>
  <path d="M5 8 H59 Q62 9 61.5 14 L59.5 82 Q59 90 52 91 H12 Q5 90 4.5 82 L2.5 14 Q2 9 5 8Z" fill="none" stroke="#000" stroke-opacity=".25"/>
  <path d="M10 14 Q8 52 12 86" stroke="url(#${id}g)" stroke-width="5" fill="none" opacity=".7"/>
  <path d="M5 8 H59" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/>
</svg>`;
}

/** Add to cart: a pouch in the flavour colour arcs and tumbles into the cart,
 *  shedding a trail of spice in the same colour, then puffs out on landing. */
export default function AddToCart({ p, label = "Add to stash", className = "btn" }: { p: Product; label?: string; className?: string }) {
  const { add, setOpen } = useCart();
  const btn = useRef<HTMLButtonElement>(null);

  const onClick = () => {
    const cart = document.querySelector<HTMLElement>(".cart-btn");
    add({ handle: p.handle, variantId: p.variantId, name: p.name, price: p.price, image: p.photo.src, pos: p.photo.pos, protein: proteinPerPouch(p) }, false);
    if (!cart || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen(true); return; }

    const a = btn.current!.getBoundingClientRect(), b = cart.getBoundingClientRect();
    const sx = a.left + a.width / 2, sy = a.top + a.height / 2;
    const ex = b.left + b.width / 2, ey = b.top + b.height / 2;
    const cx = (sx + ex) / 2 + (ex - sx) * 0.1, cy = Math.min(sy, ey) - Math.max(170, Math.abs(ex - sx) * 0.25);

    const fly = document.createElement("div");
    fly.className = "fly-pack";
    fly.innerHTML = pouchSvg(p);
    document.body.appendChild(fly);
    gsap.set(fly, { x: sx - 32, y: sy - 48, scale: 0.2, rotation: 0, transformPerspective: 500, transformOrigin: "50% 50%" });

    spice(sx, sy, { count: 46, colors: p.spice, vy: -170, spread: 340, size: 2.6, life: 0.9, dust: 0.18 }); // pop from the button

    const path = { t: 0 };
    let px = sx, py = sy;
    gsap.timeline({ onComplete: () => fly.remove() })
      .to(fly, { scale: 1.15, duration: 0.22, ease: "back.out(2.4)" }, 0)
      .to(path, {
        t: 1, duration: 1.15, ease: "power2.inOut",
        onUpdate: () => {
          const t = path.t, u = 1 - t;
          const x = u * u * sx + 2 * u * t * cx + t * t * ex;
          const y = u * u * sy + 2 * u * t * cy + t * t * ey;
          const dx = x - px, dy = y - py; px = x; py = y;
          const ang = Math.atan2(dy, dx) * 180 / Math.PI;
          gsap.set(fly, { x: x - 32, y: y - 48, rotation: gsap.utils.clamp(-40, 40, (ang + 90) * 0.45), rotationY: t * 540, scale: 1.15 - t * 0.7 });
          const speed = Math.hypot(dx, dy);
          if (speed > 0.4) spice(x, y + 8, { count: Math.min(9, 2 + Math.round(speed / 5)), colors: p.spice, vx: -dx * 14, vy: -dy * 14 + 20, spread: 90, size: 2.4, life: 0.85, dust: 0.1 });
        },
      }, 0.12)
      .to(fly, { scale: 0.05, opacity: 0, duration: 0.16, ease: "power2.in" }, 1.13)
      .add(() => {
        spice(ex, ey, { count: 90, colors: p.spice, vy: -60, spread: 420, size: 2.6, life: 0.9, dust: 0.2 });
        gsap.fromTo(cart, { scale: 1 }, { scale: 1.16, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" });
        gsap.fromTo(cart.querySelector("span"), { scale: 1.9, rotation: -25 }, { scale: 1, rotation: 0, duration: 0.7, ease: "elastic.out(1,0.4)" });
        const pop = document.createElement("div");
        pop.className = "protein-pop"; pop.textContent = `+${proteinPerPouch(p)}g protein`;
        Object.assign(pop.style, { left: `${b.left + b.width / 2}px`, top: `${b.bottom + 8}px`, background: p.color, color: p.ink });
        document.body.appendChild(pop);
        gsap.timeline({ onComplete: () => pop.remove() })
          .fromTo(pop, { xPercent: -50, y: -10, opacity: 0, scale: 0.6 }, { y: 6, opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2.2)" })
          .to(pop, { y: 26, opacity: 0, duration: 0.5, ease: "power2.in" }, "+=0.9");
      }, 1.2)
      .add(() => setOpen(true), 1.7);
  };
  return <button ref={btn} className={className} onClick={onClick}>{label}</button>;
}
