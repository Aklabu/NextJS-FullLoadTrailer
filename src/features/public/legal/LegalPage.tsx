// Shared layout for Terms & Conditions and Privacy Policy.
// Content is passed as sections — easy to replace with CMS data later.

interface Section {
  heading: string;
  body: string;
}

interface LegalPageProps {
  badge: string;
  title: string;
  effectiveDate: string;
  intro: string;
  sections: Section[];
}

const SERIF = { fontFamily: 'Georgia, "Times New Roman", serif' };

export default function LegalPage({ badge, title, effectiveDate, intro, sections }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-[#fdf6ee]">
      {/* Header band — same warm glow as the auth/signup pages */}
      <header
        className="border-b border-[#e8e0d6] py-14"
        style={{
          background:
            'radial-gradient(circle at 15% 10%, #fbe3c4, transparent 50%), radial-gradient(circle at 85% 20%, #f6d9d3, transparent 50%), #fdf6ee',
        }}
      >
        <div className="wide-form-container">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#f0c896] bg-[#fff4ec] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[1.5px] text-[#fc3f07]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#fc3f07]" aria-hidden="true" />
            {badge}
          </span>
          <h1
            className="mt-5 text-[clamp(30px,4vw,44px)] font-bold leading-tight text-[#1a1a2e]"
            style={SERIF}
          >
            {title}
          </h1>
          <div className="mt-4 h-[3px] w-12 rounded-full bg-[#fc3f07]" aria-hidden="true" />
          <p className="mt-4 text-sm text-[#64748b]">
            Effective date: <span className="font-semibold text-[#1a1a2e]">{effectiveDate}</span>
          </p>
        </div>
      </header>

      <main className="wide-form-container py-12">
        {/* Intro */}
        <p className="mb-10 text-[15px] leading-[1.8] text-[#475569] text-justify">{intro}</p>

        {/* Sections */}
        <div className="divide-y divide-[#e8e0d6]">
          {sections.map((s, i) => (
            <section key={i} aria-labelledby={`section-${i}`} className="py-7 first:pt-0">
              <h2
                id={`section-${i}`}
                className="mb-3 border-l-[3px] border-[#fc3f07] pl-3 text-lg font-bold text-[#1a1a2e]"
                style={SERIF}
              >
                {s.heading}
              </h2>
              <p className="text-[15px] leading-[1.8] text-[#475569] text-justify">{s.body}</p>
            </section>
          ))}
        </div>

        {/* Contact footer */}
        <div className="mt-10 rounded-2xl border border-[#e8e0d6] bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-[#475569]">
            Questions about this document? Contact us at{' '}
            <a href="mailto:legal@FullTrailerLoad.com" className="font-semibold text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506]">
              legal@FullTrailerLoad.com
            </a>
            {' '}or visit our{' '}
            <a href="/contact" className="font-semibold text-[#fc3f07] underline underline-offset-2 hover:text-[#d93506]">
              contact page
            </a>.
          </p>
        </div>
      </main>
    </div>
  );
}
