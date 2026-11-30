'use client';

import { useState } from 'react';

const faqs = [
  'How does carrier information verification work before a bid is accepted?',
  'What is the difference between a Tier 1 bulletin posting and a Tier 2 marketplace bid?',
  "Can owner-operators post return capacity before arriving at their destination?",
  'What happens when a counteroffer is accepted?',
  'How does job-linked messaging work?',
];

const answers = [
  "When a carrier submits a bid, the platform provides access to carrier information including USDOT number, insurance status, and safety ratings to help you make informed decisions.",
  "A Tier 1 post is an informal community listing with no formal bidding process — contact details are revealed directly for offline negotiation. A Tier 2 bid is a structured marketplace offer with counteroffer rounds, recorded acceptance, and an auto-generated job confirmation with a unique job ID.",
  "Yes. Carriers can post reverse capacity listings advertising their scheduled empty return route, available cubic footage, and date window. Verified shippers and brokers can then reach out to fill that space before the truck even arrives at the dropoff.",
  "Once a counteroffer is accepted by either party, the platform generates a timestamped acceptance record and creates a job confirmation with the agreed rate and a unique job number. Users should consult with legal counsel regarding the enforceability of these confirmations under applicable transport law.",
  "All pre- and post-booking communication is routed through a job-scoped message thread tied to the specific load and job ID. This helps keep conversations organized and reduces the risk of miscommunication.",
];

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          width: '100%',
          textAlign: 'left',
          borderTop: 'none',
          borderRight: 'none',
          borderBottom: 'none',
          borderLeft: '3px solid #fc3f07',
          background: '#ffffff',
          borderRadius: 10,
          padding: '18px 20px',
          marginBottom: open ? 0 : 12,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: 15,
          fontWeight: 600,
          color: '#2b2420',
          outline: 'none',
        }}
      >
        {question}
        <span style={{ color: '#7a7168', fontSize: 18, marginLeft: 12, flexShrink: 0 }}>
          {open ? '⌃' : '⌄'}
        </span>
      </button>

      {open && (
        <div
          style={{
            background: '#fff',
            borderLeft: '3px solid #f3a76a',
            borderRadius: '0 0 10px 10px',
            padding: '0 20px 18px',
            marginBottom: 12,
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: 14,
            color: '#7a7168',
            lineHeight: 1.7,
          }}
        >
          {answer}
        </div>
      )}
    </div>
  );
}

export default function FaqSection() {
  return (
    <section style={{ padding: '60px 0', background: '#fdf6ee' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
        <p
          style={{
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 1.5,
            color: '#d93506',
            textTransform: 'uppercase',
          }}
        >
          INQUIRIES &amp; TRANSPARENCY
        </p>
        <h2
          style={{
            fontFamily: 'Georgia, serif',
            fontSize: 32,
            fontWeight: 400,
            color: '#2b2420',
            margin: '8px 0 8px',
          }}
        >
          Frequently Asked Questions
        </h2>
        <p
          style={{
            fontFamily: 'system-ui, -apple-system, sans-serif',
            color: '#7a7168',
            fontSize: 14,
            maxWidth: 700,
            marginBottom: 36,
          }}
        >
          Technical, regulatory, and procedural mechanics of the FullTrailerLoad marketplace.
        </p>

        <div>
          {faqs.map((q, i) => (
            <FaqItem key={i} question={q} answer={answers[i]} />
          ))}
        </div>
      </div>
    </section>
  );
}
