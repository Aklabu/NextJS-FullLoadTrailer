import Image from 'next/image';
import Link from 'next/link';

export default function HeroSection() {
  return (
    <section
      className="ts-hero-section"
      style={{
        background: '#fdf6ee',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Same centred 75% column as the rest of the site */}
      <div
        className="ts-hero-row page-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 56,
          minHeight: 440,
          paddingTop: 56,
          paddingBottom: 56,
        }}
      >
        {/* ── LEFT: text ── */}
        <div
          className="ts-hero-text"
          style={{
            width: '38%',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              background: '#fff4ec',
              border: '1px solid #f0c896',
              color: '#fc3f07',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1,
              textTransform: 'uppercase',
              padding: '5px 12px',
              borderRadius: 4,
              marginBottom: 20,
              alignSelf: 'flex-start',
            }}
          >
            Built for Household Goods Moving
          </span>

          <h1
            style={{
              fontFamily: 'Georgia, serif',
              fontSize: 'clamp(28px, 3.2vw, 48px)',
              fontWeight: 700,
              lineHeight: 1.1,
              margin: '0 0 20px',
              color: '#1e2d4a',
            }}
          >
            Trust &amp;{' '}
            <span style={{ color: '#fc3f07' }}>Safety</span>
          </h1>

          <p
            style={{
              fontSize: 16,
              color: '#475569',
              lineHeight: 1.75,
              margin: '0 0 32px',
            }}
          >
            A safer, verified marketplace for household goods brokers, moving companies, and motor carriers — with industry-specific checks before access is granted.
          </p>

          <Link
            href="/auth/signup"
            style={{
              display: 'inline-flex',
              alignSelf: 'flex-start',
              alignItems: 'center',
              gap: 8,
              background: '#fc3f07',
              color: '#fff',
              fontWeight: 700,
              fontSize: 15,
              padding: '13px 28px',
              borderRadius: 8,
              textDecoration: 'none',
              boxShadow: '0 4px 16px rgba(252,63,7,0.3)',
            }}
          >
            Join FullTrailerLoad.com →
          </Link>
        </div>

        {/* ── RIGHT: framed image (sits inside the column, so it gets rounded edges instead of a hard cut) ── */}
        <div
          className="ts-hero-image"
          style={{
            flex: 1,
            minWidth: 0,
            position: 'relative',
            aspectRatio: '16 / 9',
            borderRadius: 20,
            overflow: 'hidden',
            border: '4px solid #ffffff',
            boxShadow: '0 20px 48px rgba(43,21,8,0.14)',
          }}
        >
          <Image
            src="/images/trust_safety/trust-safety-1.jpg"
            alt="Verified moving truck with FullTrailerLoad shield and compliance checklist"
            fill
            priority
            style={{ objectFit: 'cover', objectPosition: 'center center' }}
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .ts-hero-row {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 32px !important;
            padding-top: 40px !important;
            padding-bottom: 40px !important;
          }
          .ts-hero-text { width: 100% !important; }
        }
      `}</style>
    </section>
  );
}
