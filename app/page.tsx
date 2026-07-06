import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  description: 'Accept payments online via the Flitt (TBC Bank) hosted checkout.',
};

const features = [
  {
    title: 'Secure by design',
    text: 'Orders are signed on the server with SHA1. Secrets never reach the browser.',
  },
  {
    title: 'Hosted checkout',
    text: 'Buyers pay on the Flitt hosted page and return to your result screen.',
  },
  {
    title: 'Reliable callbacks',
    text: 'Host-to-host callbacks are verified and processed idempotently.',
  },
] as const;

export default function HomePage() {
  return (
    <main className="landing">
      <section className="hero">
        <p className="hero__eyebrow">GPS Payment</p>
        <h1 className="hero__title">Accept payments with Flitt</h1>
        <p className="hero__subtitle">
          A production-ready Next.js integration for the Flitt (TBC Bank) redirect
          checkout — signed orders, hosted payment page and verified callbacks.
        </p>
        <div className="hero__actions">
          <Link className="btn btn--primary" href="/checkout">
            Go to checkout
          </Link>
          <a className="btn btn--ghost" href="#features">
            Learn more
          </a>
        </div>
      </section>

      <ul id="features" className="features">
        {features.map((feature) => (
          <li key={feature.title} className="feature">
            <h2 className="feature__title">{feature.title}</h2>
            <p className="feature__text">{feature.text}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
