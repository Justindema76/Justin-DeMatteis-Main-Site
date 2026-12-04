import Link from 'next/link';

export default function NotFound() {
  return <div className="wrap narrow"><div className="empty">
    <h1>That print isn&apos;t here</h1>
    <p><Link className="btn" href="/collections">Shop collections</Link></p>
  </div></div>;
}
