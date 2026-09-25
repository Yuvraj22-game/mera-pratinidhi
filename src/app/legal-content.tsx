import Link from "next/link";
import type { ReactNode } from "react";

type LegalSection = {
  title: string;
  children: ReactNode;
};

export function LegalPage({
  eyebrow,
  title,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <main className="site-shell legal-shell">
      <div className="page-wrap legal-page">
        <header className="site-header">
          <Link href="/" className="brand-mark">Mera Pratinidhi</Link>
          <span className="header-note">Civic information, made clear</span>
        </header>
        <Link href="/" className="back-link">← Back to Mera Pratinidhi</Link>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p className="legal-intro">{intro}</p>
        <div className="legal-sections">
          {sections.map((section) => (
            <section className="legal-section" key={section.title}>
              <h2>{section.title}</h2>
              {section.children}
            </section>
          ))}
        </div>
        <footer className="site-footer legal-footer">
          <span>Information for public use · Mera Pratinidhi</span>
          <span className="legal-footer-links"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></span>
          <span className="legal-updated">Last updated: 25 September 2026</span>
        </footer>
      </div>
    </main>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}</a>;
}
