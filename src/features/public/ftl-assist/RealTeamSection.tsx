import Image from 'next/image';

// Photo is small (460×235), so it is shown as a framed card at its own proportions
// rather than stretched edge-to-edge, which blurred and washed it out.
export default function RealTeamSection() {
  return (
    <section
      className="ftl-team-section"
      style={{
        background: '#fdf6ee',
        borderBottom: '1px solid #e8e0d6',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div className="page-container" style={{ paddingTop: 80, paddingBottom: 80 }}>
        <div className="ftl-team-grid">
          {/* ── LEFT: framed photo with a soft offset accent behind it ── */}
          <div style={{ position: 'relative', maxWidth: 620, width: '100%' }}>
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: -16,
                bottom: -16,
                width: '70%',
                height: '75%',
                borderRadius: 24,
                background: '#fbe3c4',
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                right: -12,
                top: -12,
                width: 72,
                height: 72,
                borderRadius: 18,
                border: '2px dashed #f0c896',
              }}
            />
            <div
              style={{
                position: 'relative',
                aspectRatio: '460 / 235',
                borderRadius: 24,
                overflow: 'hidden',
                boxShadow: '0 20px 48px rgba(43,21,8,0.18)',
                border: '4px solid #ffffff',
              }}
            >
              <Image
                src="/images/flt_assist/ftl_assist_3.jpg"
                alt="FTL Assist team member"
                fill
                style={{ objectFit: 'cover', objectPosition: 'center' }}
                sizes="(max-width: 768px) 100vw, 620px"
              />
            </div>
          </div>

          {/* ── RIGHT: content ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 600 }}>
            <div style={{ height: 3, width: 48, background: '#fc3f07', borderRadius: 999 }} aria-hidden="true" />
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(26px, 3vw, 34px)', fontWeight: 700, color: '#1a1a2e', margin: 0, lineHeight: 1.2 }}>
              A Real Team. Real Support.
            </h2>
            <p style={{ fontSize: 15, color: '#475569', lineHeight: 1.75, margin: 0 }}>
              FTL Assist starts with real people who understand the household moving industry. You don&apos;t have to spend hours learning software or managing every detail yourself. Our team can operate your account, find the right partners, and coordinate the work with you.
            </p>
            <p style={{ fontSize: 14, color: '#64748b', lineHeight: 1.75, margin: 0 }}>
              As FullTrailerLoad grows, we&apos;ll continue introducing smarter tools and automation to make the process even easier.
            </p>

            {/* Performance-based callout */}
            <div
              style={{
                background: '#0F3040',
                borderRadius: 16,
                padding: '20px 22px',
                display: 'flex',
                gap: 14,
                alignItems: 'flex-start',
                boxShadow: '0 12px 32px rgba(15,48,64,0.18)',
                marginTop: 4,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: '#fc3f07',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  flexShrink: 0,
                  boxShadow: '0 4px 14px rgba(252,63,7,0.4)',
                }}
              >
                🤝
              </div>
              <div>
                <p style={{ color: '#ffffff', fontSize: 14, fontWeight: 700, margin: '0 0 6px' }}>
                  Simple, Performance-Based Service
                </p>
                <p style={{ color: '#94a3b8', fontSize: 13, lineHeight: 1.6, margin: 0 }}>
                  FTL Assist is an optional service available to eligible FullTrailerLoad members. Instead of another monthly subscription, the service uses an agreed fee based on qualifying completed bookings.{' '}
                  <strong style={{ color: '#c8d8dc' }}>
                    Your service fee and terms are confirmed before the booking.
                  </strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .ftl-team-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 64px;
          align-items: center;
          justify-items: center;
        }
        @media (max-width: 900px) {
          .ftl-team-grid { grid-template-columns: 1fr; gap: 48px; }
        }
        @media (max-width: 768px) {
          .ftl-team-section > div { padding-top: 56px !important; padding-bottom: 56px !important; }
        }
      `}</style>
    </section>
  );
}
