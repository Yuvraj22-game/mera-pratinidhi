import Link from "next/link";

export default function RepresentativeNotFound() {
  return (
    <main className="site-shell">
      <div className="page-wrap detail-page empty-page">
        <header className="site-header">
          <Link href="/" className="brand-mark">Mera Pratinidhi</Link>
        </header>
        <div className="eyebrow">REPRESENTATIVE NOT FOUND</div>
        <h1>We could not find that representative.</h1>
        <p className="empty-page-copy">The link may be invalid or the record may no longer be available.</p>
        <Link href="/" className="primary-button empty-page-link">Back to your representatives</Link>
      </div>
    </main>
  );
}
