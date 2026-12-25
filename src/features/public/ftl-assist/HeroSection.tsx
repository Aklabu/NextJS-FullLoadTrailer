'use client';

import Image from 'next/image';
import Link from 'next/link';

// Card background
const BG = 'rgb(7,25,36)';

const chips = [
  { icon: '👤', label: 'Profile Setup' },
  { icon: '📋', label: 'Load Posting' },
  { icon: '📅', label: 'Booking Coordination' },
  { icon: '🔄', label: 'Job Updates' },
];

export default function HeroSection() {
  return (
    <section
      className="ftl-hero-section"
      style={{
        background: '#fdf6ee',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        paddingTop: 32,
        paddingBottom: 8,
      }}
    >
      {/* Shared site width; the rounded card fills it */}
      <div className="site-container">
      {/* ── Rounded dark card (same treatment as the homepage hero) ── */}
      <div
        className="ftl-hero-card"
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 24,
          background: `
            radial-gradient(circle at 88% 8%, rgba(252,63,7,0.18), transparent 38%),
            radial-gradient(circle at 8% 100%, rgba(56,128,160,0.22), transparent 45%),
            ${BG}
          `,
          boxShadow: '0 24px 60px rgba(7,25,36,0.22)',
        }}
      >
        {/* Faint grid texture for depth */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, #000 30%, transparent 75%)',
          }}
        />

        <div className="ftl-hero-grid">
          {/* ── LEFT: framed photo ── */}
          <div className="ftl-hero-media" style={{ position: 'relative' }}>
            {/* Offset orange outline frame behind the photo */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                transform: 'translate(14px, 14px)',
                borderRadius: 20,
                border: '2px solid rgba(252,63,7,0.55)',
              }}
            />
            {/* Soft glow */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: '10% 5%',
                background: 'radial-gradient(circle, rgba(252,63,7,0.35), transparent 70%)',
                filter: 'blur(40px)',
              }}
            />
            <div
              className="ftl-hero-photo"
              style={{
                position: 'relative',
                aspectRatio: '5 / 4',
                borderRadius: 20,
                overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.12)',
                boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
              }}
            >
              <Image
                src="/images/flt_assist/ftl_assist_1.jpg"
                alt="FTL Assist dashboard"
                fill
                priority
                style={{ objectFit: 'cover', objectPosition: '38% center' }}
                sizes="(max-width: 900px) 100vw, 40vw"
              />
              {/* Light bottom shade so the photo sits in the dark card */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(7,25,36,0.45) 0%, rgba(7,25,36,0) 35%)',
                }}
              />
            </div>
          </div>

          {/* ── RIGHT: content ── */}
          <div
            className="ftl-hero-content"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 26,
              minWidth: 0,
              position: 'relative',
            }}
          >
            {/* Live badge */}
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'rgba(252,63,7,0.12)',
                  border: '1px solid rgba(252,63,7,0.3)',
                  borderRadius: 999,
                  padding: '6px 16px',
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#fc3f07',
                  letterSpacing: 1,
                  textTransform: 'uppercase',
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: '#fc3f07',
                    display: 'inline-block',
                    animation: 'ftlPulse 2s ease-in-out infinite',
                  }}
                />
                Managed Logistics Support — Now Available
              </span>
            </div>

            {/* Headline */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: 'linear-gradient(135deg, #fc3f07, #c43206)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 26,
                    flexShrink: 0,
                    boxShadow: '0 4px 16px rgba(252,63,7,0.4)',
                  }}
                >
                  🚚
                </div>
                <h1
                  style={{
                    fontSize: 'clamp(36px, 4vw, 56px)',
                    fontWeight: 800,
                    lineHeight: 1,
                    margin: 0,
                    letterSpacing: -1,
                  }}
                >
                  <span style={{ color: '#ffffff' }}>FTL </span>
                  <span
                    style={{
                      background: 'linear-gradient(90deg, #fc3f07 20%, #ff7a45 80%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  >
                    Assist
                  </span>
                </h1>
              </div>
              <p style={{ fontSize: 'clamp(18px, 2vw, 24px)', fontWeight: 600, color: '#ffffff', margin: 0, lineHeight: 1.3 }}>
                Your Back Office, Handled.
              </p>
              <p style={{ fontSize: 15, fontStyle: 'italic', color: 'rgba(252,63,7,0.9)', margin: 0, fontWeight: 500 }}>
                You run your moving business. We&apos;ll handle the logistics.
              </p>
            </div>

            {/* Body */}
            <p
              style={{
                fontSize: 15,
                color: 'rgba(195,215,222,0.85)',
                lineHeight: 1.8,
                margin: 0,
                paddingLeft: 16,
                borderLeft: '2px solid rgba(252,63,7,0.5)',
              }}
            >
              Running a moving company, carrier, or moving brokerage takes time.
              Our team manages your FullTrailerLoad account, posts loads, finds
              qualified partners, coordinates bookings, and keeps everything
              updated — so you can focus on growing your business.
            </p>

            {/* Feature chips — even 2×2 grid */}
            <div className="ftl-hero-chips">
              {chips.map((c) => (
                <span
                  key={c.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 10,
                    padding: '10px 14px',
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.9)',
                  }}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: 'rgba(255,255,255,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 15,
                      flexShrink: 0,
                    }}
                  >
                    {c.icon}
                  </span>
                  {c.label}
                </span>
              ))}
            </div>

            {/* CTAs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', marginTop: 4 }}>
              <Link
                href="/contact?subject=FTL+Assist+Request"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'linear-gradient(135deg, #fc3f07, #d43206)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 15,
                  padding: '14px 28px',
                  borderRadius: 10,
                  textDecoration: 'none',
                  boxShadow: '0 6px 24px rgba(252,63,7,0.38)',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                }}
                onMouseOver={(e) => {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.transform = 'translateY(-2px)';
                  el.style.boxShadow = '0 10px 32px rgba(252,63,7,0.52)';
                }}
                onMouseOut={(e) => {
                  const el = e.currentTarget as HTMLAnchorElement;
                  el.style.transform = 'none';
                  el.style.boxShadow = '0 6px 24px rgba(252,63,7,0.38)';
                }}
              >
                Request FTL Assist
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="#what-we-do"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  color: 'rgba(195,215,222,0.65)',
                  fontSize: 14,
                  fontWeight: 500,
                  textDecoration: 'none',
                  transition: 'color 0.15s',
                }}
                onMouseOver={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = '#fff'; }}
                onMouseOut={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = 'rgba(195,215,222,0.65)'; }}
              >
                See what we handle
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 5v14M5 12l7 7 7-7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
      </div>

      <style>{`
        @keyframes ftlPulse {
          0%, 100% { box-shadow: 0 0 0 3px rgba(252,63,7,0.25); }
          50%       { box-shadow: 0 0 0 7px rgba(252,63,7,0.06); }
        }

        .ftl-hero-grid {
          position: relative;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
          gap: 64px;
          align-items: center;
          padding: 64px 56px;
        }
        .ftl-hero-chips {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          max-width: 460px;
        }

        @media (max-width: 1100px) {
          .ftl-hero-grid { gap: 44px; padding: 48px 40px; }
        }

        /* ── Tablet / mobile: stack photo above content ── */
        @media (max-width: 900px) {
          .ftl-hero-grid {
            grid-template-columns: 1fr;
            gap: 40px;
            padding: 32px 24px 40px;
          }
          .ftl-hero-photo { aspect-ratio: 16 / 10 !important; }
        }
        @media (max-width: 768px) {
          .ftl-hero-section { padding: 16px 0 0 !important; }
          .ftl-hero-card { padding: 0 !important; border-radius: 18px !important; }
          .ftl-hero-content { gap: 20px !important; }
        }
        @media (max-width: 420px) {
          .ftl-hero-chips { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}
