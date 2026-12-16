import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section container">
      <h1>404</h1>
      <p className="muted">This page does not exist. · Cette page n&apos;existe pas. · Esta página no existe.</p>
      <Link className="btn btn-primary" href="/">
        Home
      </Link>
    </section>
  );
}
