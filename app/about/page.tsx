import Image from "next/image";

export const metadata = { title: "Our story | MixChief" };
const values = [
  ["Taste first", "If it doesn't make the food better, it doesn't ship."],
  ["Sneaky simple", "Sprinkle, mix, done. Nothing to learn."],
  ["Honest labels", "Clear claims. 9g protein per 25g standee pouch, said plainly."],
  ["Plant-powered", "Made with pea protein isolate."],
  ["Playful always", "Mischief is how we talk, never how we treat people."],
  ["Real kitchens", "Built for dal and sabzi, not lab benches."],
];

export default function About() {
  return (
    <>
      <section className="page-head"><div className="wrap about-grid">
        <div>
          <p className="eyebrow">Our story</p>
          <h1 className="xl">Protein, but make it sneaky.</h1>
          <p className="lead">Most of us know we should eat more protein. Very few of us want another shake, another tub, or another routine. Indian meals are big on flavour, light on protein.</p>
          <p className="lead">So we had a slightly mischievous idea: what if protein could hide inside the food you already love? No shakes. No new habits. Just your food, a little stronger.</p>
          <p className="lead">Enter The Chief — part jester, part bandit, all mischief. He's the one sprinkling the extra protein in while you're not looking. Every pouch has his fingerprints on it.</p>
        </div>
        <div className="about-photo"><Image src="/photos/trio-kitchen.webp" alt="MixChief pouches on a kitchen counter" fill sizes="(max-width: 860px) 92vw, 560px" style={{ objectFit: "cover" }} /></div>
      </div></section>
      <section className="wrap shop-teaser">
        <p className="eyebrow">What we stand for</p><h2 className="xl">The rules of mischief</h2>
        <div className="values">{values.map(([t, d]) => <div key={t} className="value" data-reveal="card"><h3 className="xl sm">{t}</h3><p>{d}</p></div>)}</div>
      </section>
    </>
  );
}
