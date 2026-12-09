"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

const TEXT = ["CAUGHT ADDING PROTEIN", "AGAIN."];
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const markReady = () => {
  (window as unknown as { __mcReady?: boolean }).__mcReady = true;
  window.dispatchEvent(new Event("mc:ready"));
};

// Everything is positioned in vw / vh / vmax, so the tape always covers the live
// viewport, whatever size the window is or becomes.
type Strip = { id: number; x: number; y: number; rot: number; z: number; shift: number; diag: boolean };

/** First-visit gate: the whole screen is wrapped in crisscrossed caution tape.
 *  Swipe across it (or click) and it comes away like a loose ribbon. */
export default function TapeGate() {
  const root = useRef<HTMLDivElement>(null);
  const [strips, setStrips] = useState<Strip[]>([]);
  const [left, setLeft] = useState(0);
  const [gone, setGone] = useState(false);
  const torn = useRef(new Set<number>());
  const total = useRef(0);
  const finished = useRef(false);
  const last = useRef({ x: 0, y: 0, t: 0 });
  const chainAt = useRef(0);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    try { sessionStorage.setItem("mc-gate", "1"); } catch {}
    document.documentElement.classList.remove("mc-lock");
    markReady();
    gsap.to(root.current, { opacity: 0, duration: 0.3, onComplete: () => setGone(true) });
  };

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("mc-gate") === "1" && !location.search.includes("tape"); } catch {}
    if (seen || reduced()) { document.documentElement.classList.remove("mc-lock"); setGone(true); markReady(); return; }
    let s = 11;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const out: Strip[] = [];
    const step = 9.6; // vh between row centres (strips are ~19vh thick, so they overlap by half)
    for (let y = -2; y < 104 + step; y += step) out.push({ id: out.length, x: 50 + (rnd() - 0.5) * 6, y: y + (rnd() - 0.5) * 2, rot: (rnd() - 0.5) * 2.4, z: Math.floor(rnd() * 8), shift: rnd() * 600, diag: false });
    const nd = Math.max(4, Math.round(window.innerWidth / 280));
    for (let i = 0; i < nd; i++) {
      out.push({ id: out.length, x: ((i + 0.5) / nd) * 100 + (rnd() - 0.5) * 8, y: 20 + rnd() * 60, rot: (i % 2 ? 1 : -1) * (28 + rnd() * 26), z: 10 + i, shift: rnd() * 600, diag: true });
    }
    total.current = out.length;
    setStrips(out); setLeft(out.length);
  }, []);

  const tear = (el: HTMLElement | null, dx: number, dy: number) => {
    if (!el) return;
    const id = Number(el.dataset.id);
    if (torn.current.has(id)) return;
    torn.current.add(id);
    const W = window.innerWidth, H = window.innerHeight;
    let ux = dx, uy = dy;
    const m = Math.hypot(ux, uy);
    if (m < 6) { ux = Math.random() < 0.5 ? -1 : 1; uy = (Math.random() - 0.5) * 0.8; } else { ux /= m; uy /= m; }
    const sign = ux >= 0 ? 1 : -1;
    const inner = el.querySelector(".strip-in")!;
    const rot0 = Number(gsap.getProperty(el, "rotation")) || 0;
    const flutter = 14 + Math.random() * 14;
    const dur = 1;
    el.style.pointerEvents = "none";
    gsap.timeline({
      onComplete: () => {
        el.remove();
        setLeft(total.current - torn.current.size);
        if (torn.current.size >= total.current) finish();
      },
    })
      // peels up off the screen…
      .to(el, { filter: "drop-shadow(0 28px 22px rgba(20,10,0,.5))", duration: 0.12 }, 0)
      .to(inner, { scaleY: 0.8, skewX: -8 * sign, duration: 0.14, ease: "power2.out" }, 0)
      // …then drifts away like a loose ribbon: slow start, floppy sway, curl toward the camera
      .to(el, { x: `+=${ux * W * 1.15}`, y: `+=${uy * H * 0.7 + H * 0.35}`, duration: dur, ease: "power2.in" }, 0.08)
      .to(el, { keyframes: { rotation: [rot0, rot0 + flutter * sign, rot0 - flutter * 0.8 * sign, rot0 + flutter * 1.5 * sign, rot0 + flutter * 0.4 * sign], easeEach: "sine.inOut" }, duration: dur }, 0.08)
      .to(el, { rotationX: 70 + Math.random() * 50, rotationY: (Math.random() - 0.5) * 140, scale: 1.3, opacity: 0, duration: dur, ease: "power1.in" }, 0.08)
      .to(inner, { keyframes: [{ skewX: 12 * sign, scaleY: 0.78 }, { skewX: -14 * sign, scaleY: 1.12 }, { skewX: 9 * sign, scaleY: 0.86 }, { skewX: 0, scaleY: 1 }], duration: dur, ease: "sine.inOut" }, 0.14);
    setLeft(total.current - torn.current.size);
  };

  /** One rip loosens the neighbours: a couple of other strips peel away a beat later. */
  const chain = (n: number, dx: number, dy: number) => {
    const rest = gsap.utils.toArray<HTMLElement>(".strip", root.current).filter((e) => !torn.current.has(Number(e.dataset.id)));
    gsap.utils.shuffle(rest).slice(0, n).forEach((e, i) => gsap.delayedCall(0.1 + i * 0.12, () => tear(e, dx + (Math.random() - 0.5), dy + (Math.random() - 0.5))));
  };

  const ripAll = () => {
    const els = gsap.utils.toArray<HTMLElement>(".strip", root.current);
    gsap.utils.shuffle(els).forEach((el, i) => gsap.delayedCall(i * 0.06, () => tear(el, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 1.2)));
  };

  // Click / tap a strip.
  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => { tear(e.currentTarget, 0, 0); chain(3, 0, 0); };

  // Swipe: any quick pass of the pointer over tape rips every strip it crosses. No button needed.
  const onMove = (e: React.PointerEvent) => {
    const now = performance.now();
    const l = last.current;
    const dx = e.clientX - l.x, dy = e.clientY - l.y, dt = Math.max(1, now - l.t);
    last.current = { x: e.clientX, y: e.clientY, t: now };
    const dist = Math.hypot(dx, dy);
    if (l.t === 0 || dist < 4) return;
    const speed = (dist / dt) * 1000;
    if (e.pointerType === "mouse" && speed < 260 && e.buttons === 0) return; // slow hover does nothing
    const hits = document.elementsFromPoint(e.clientX, e.clientY).filter((n) => n.classList.contains("strip")) as HTMLElement[];
    if (!hits.length) return;
    hits.forEach((h) => tear(h, dx, dy));
    if (now - chainAt.current > 450) { chainAt.current = now; chain(2, dx, dy); }
  };

  useEffect(() => {
    if (!strips.length || !root.current) return;
    gsap.from(root.current.querySelectorAll(".strip"), { scale: 1.35, opacity: 0, duration: 0.35, ease: "power3.out", stagger: { each: 0.03, from: "random" } });
    gsap.from(".gate-ui", { y: 30, opacity: 0, duration: 0.6, delay: 0.6, ease: "power3.out" });
  }, [strips]);

  if (gone) return null;
  const phrase = (shift: number) => (
    <span className="strip-text" style={{ transform: `translateX(${-shift}px)` }}>
      {Array.from({ length: 16 }).map((_, i) => (
        <span key={i}>{TEXT[0]} <em>{TEXT[1]}</em><b aria-hidden>◆</b></span>
      ))}
    </span>
  );
  return (
    <div className="gate" ref={root} role="dialog" aria-label="Swipe the caution tape off to enter" onPointerMove={onMove}>
      {strips.length === 0 && <div className="gate-fill" />}
      {strips.map((s) => (
        <button key={s.id} data-id={s.id} className={`strip${s.diag ? " diag" : ""}`} aria-label="Tear off this tape" onClick={onClick}
          style={{ left: `calc(${s.x}vw - 75vmax)`, top: `calc(${s.y}vh - var(--th) / 2)`, transform: `rotate(${s.rot}deg)`, zIndex: s.z }}>
          <span className="strip-in">{phrase(s.shift)}</span>
        </button>
      ))}
      {strips.length > 0 && (
        <div className="gate-ui">
          <p>Swipe across the tape</p>
          <span>{left} left</span>
          <button onClick={ripAll}>Rip it all</button>
          <button onClick={finish}>Skip</button>
        </div>
      )}
    </div>
  );
}
