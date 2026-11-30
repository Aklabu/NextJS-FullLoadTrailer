type MatrixRow =
  | { type: 'heading'; label: string }
  | { type: 'row'; label: string; tier1a: string; tier1b: string; tier2: string };

const rows: MatrixRow[] = [
  { type: 'heading', label: '1. COMMUNITY & POSTING' },
  { type: 'row', label: 'Browse opportunities', tier1a: '✓', tier1b: '✓', tier2: '✓' },
  { type: 'row', label: 'Community bulletin board', tier1a: '✓', tier1b: '✓', tier2: '✓' },
  { type: 'row', label: 'Post loads and capacity', tier1a: '—', tier1b: 'Higher limits', tier2: 'Unlimited' },
  { type: 'row', label: 'Search and filter listings', tier1a: '✓', tier1b: '✓', tier2: '✓' },
  { type: 'row', label: 'Priority placement', tier1a: '—', tier1b: '✓', tier2: '✓' },
  { type: 'row', label: 'Private messaging', tier1a: '—', tier1b: '✓', tier2: '✓' },

  { type: 'heading', label: '2. VERIFICATION & SCREENING' },
  { type: 'row', label: 'Basic member screening', tier1a: '✓', tier1b: '✓', tier2: '✓' },
  { type: 'row', label: 'DOT / MC information', tier1a: 'View only', tier1b: 'View only', tier2: 'Full verification' },
  { type: 'row', label: 'Insurance verification (COI)', tier1a: '—', tier1b: 'Basic', tier2: 'Advanced' },
  { type: 'row', label: 'Third-party verification', tier1a: '—', tier1b: '—', tier2: '✓' },

  { type: 'heading', label: '3. MARKETPLACE FEATURES' },
  { type: 'row', label: 'Structured load listings', tier1a: '—', tier1b: '—', tier2: '✓' },
  { type: 'row', label: 'Bidding and counteroffers', tier1a: '—', tier1b: '—', tier2: '✓' },
  { type: 'row', label: 'Carrier / mover matching', tier1a: '—', tier1b: '—', tier2: '✓' },
  { type: 'row', label: 'Job confirmations', tier1a: '—', tier1b: '—', tier2: '✓' },
  { type: 'row', label: 'Document management', tier1a: '—', tier1b: '—', tier2: '✓' },
  { type: 'row', label: 'Closing sheets', tier1a: '—', tier1b: '—', tier2: '✓' },
];

export default function FeatureMatrix() {
  return (
    <section id="feature-matrix" style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px 64px' }}>
      {/* Section header */}
      <div style={{ textAlign: 'center', marginBottom: 40, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#d93506', letterSpacing: 1.5, marginBottom: 8, textTransform: 'uppercase' }}>
          TIER COMPARISON
        </div>
        <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 30, fontWeight: 400, color: '#1a1a1a', marginBottom: 8 }}>
          Full Feature Breakdown
        </h2>
        <p style={{ fontSize: 14, color: '#6b7280', maxWidth: 480, margin: '0 auto' }}>
          Compare access levels and capabilities across all three tiers.
        </p>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', fontSize: 14, borderCollapse: 'collapse', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
              <th style={{ textAlign: 'left', fontWeight: 600, padding: '16px 24px', width: '40%', color: '#1a1a1a' }}>
                Feature
              </th>
              <th style={{ textAlign: 'center', fontWeight: 600, padding: '16px 24px', color: '#1a1a1a' }}>
                Tier 1A<br />
                <span style={{ fontSize: 12, fontWeight: 400, color: '#9ca3af' }}>Free</span>
              </th>
              <th style={{ textAlign: 'center', fontWeight: 600, padding: '16px 24px', background: '#f9fafb', color: '#1a1a1a' }}>
                Tier 1B<br />
                <span style={{ fontSize: 12, fontWeight: 400, color: '#9ca3af' }}>Bulletin Plus</span>
              </th>
              <th style={{ textAlign: 'center', fontWeight: 600, padding: '16px 24px', background: '#fff7ed', color: '#1a1a1a' }}>
                ★ Tier 2<br />
                <span style={{ fontSize: 12, fontWeight: 400, color: '#9ca3af' }}>Marketplace</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              if (row.type === 'heading') {
                return (
                  <tr key={i} style={{ background: '#f9fafb' }}>
                    <td
                      colSpan={4}
                      style={{
                        padding: '8px 24px',
                        fontSize: 11,
                        fontWeight: 700,
                        color: '#d93506',
                        letterSpacing: 1.5,
                        textTransform: 'uppercase',
                      }}
                    >
                      {row.label}
                    </td>
                  </tr>
                );
              }
              return (
                <tr key={i} style={{ borderBottom: i < rows.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                  <td style={{ padding: '14px 24px', color: '#374151' }}>{row.label}</td>
                  <td
                    style={{
                      textAlign: 'center',
                      padding: '14px 24px',
                      fontWeight: row.tier1a === '✓' ? 500 : 400,
                      color: row.tier1a === '—' ? '#d1d5db' : row.tier1a === '✓' ? '#16a34a' : '#6b7280',
                    }}
                  >
                    {row.tier1a}
                  </td>
                  <td
                    style={{
                      textAlign: 'center',
                      padding: '14px 24px',
                      background: 'rgba(249,250,251,0.5)',
                      fontWeight: row.tier1b === '✓' ? 500 : 400,
                      color: row.tier1b === '—' ? '#d1d5db' : row.tier1b === '✓' ? '#16a34a' : '#374151',
                    }}
                  >
                    {row.tier1b}
                  </td>
                  <td
                    style={{
                      textAlign: 'center',
                      padding: '14px 24px',
                      background: 'rgba(255,247,237,0.5)',
                      fontWeight: row.tier2 === '✓' ? 500 : 400,
                      color: row.tier2 === '—' ? '#d1d5db' : row.tier2 === '✓' ? '#16a34a' : '#374151',
                    }}
                  >
                    {row.tier2}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
