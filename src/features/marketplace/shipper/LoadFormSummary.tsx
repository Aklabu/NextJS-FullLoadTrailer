import type { PricingMode } from '../types';
import { PRICING_MODE_LABELS } from '../types';

export interface LoadSummaryFields {
  origin: string;
  destination: string;
  pickupDate: string;
  deliveryDate: string;
  cubicFeet: string;
  weight: string;
  equipmentType: string;
  pricingMode: PricingMode;
  fixedPrice: string;
}

// Sticky right-hand panel for the Post a load / Edit load forms:
// a live preview of the listing, the submit actions, and posting tips.
export function LoadFormSummary({ fields, label = 'Listing preview', actions }: {
  fields: LoadSummaryFields;
  label?: string;
  actions: React.ReactNode;
}) {
  const pricing = fields.pricingMode === 'fixed' && fields.fixedPrice
    ? `${PRICING_MODE_LABELS.fixed} · $${Number(fields.fixedPrice).toLocaleString()}`
    : PRICING_MODE_LABELS[fields.pricingMode];

  return (
    <aside className="space-y-4 lg:sticky lg:top-6">
      <div className="overflow-hidden rounded-2xl border border-[#e8e0d6] bg-white shadow-sm">
        <div className="px-5 py-4" style={{ background: 'rgb(7,25,36)' }}>
          <p className="text-[10px] font-bold uppercase tracking-[1.5px] text-white/50">{label}</p>
          <p className="mt-1.5 text-base font-semibold text-white">
            {fields.origin.trim() || 'Origin'} <span className="text-[#ff7a45]">→</span> {fields.destination.trim() || 'Destination'}
          </p>
        </div>
        <dl className="divide-y divide-[#f0e9e0] px-5 text-sm">
          <SummaryRow label="Pickup" value={formatDate(fields.pickupDate)} />
          <SummaryRow label="Delivery" value={formatDate(fields.deliveryDate)} />
          <SummaryRow label="Volume" value={fields.cubicFeet ? `${Number(fields.cubicFeet).toLocaleString()} cu ft` : ''} />
          <SummaryRow label="Weight" value={fields.weight ? `${Number(fields.weight).toLocaleString()} lbs` : ''} />
          <SummaryRow label="Equipment" value={fields.equipmentType} />
          <SummaryRow label="Pricing" value={pricing} />
        </dl>
        <div className="space-y-2 border-t border-[#f0e9e0] p-5">{actions}</div>
      </div>

      <div className="rounded-2xl border border-[#f0c896] bg-[#fff8f1] p-5">
        <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#d93506]">Tips for more bids</p>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-neutral-600">
          <li className="flex gap-2"><span className="text-[#fc3f07]" aria-hidden="true">✓</span>Give a realistic pickup window — carriers plan routes days ahead.</li>
          <li className="flex gap-2"><span className="text-[#fc3f07]" aria-hidden="true">✓</span>Accurate cubic feet helps carriers fit your load on a shared trailer.</li>
          <li className="flex gap-2"><span className="text-[#fc3f07]" aria-hidden="true">✓</span>Mention stairs, long carries or liftgate needs up front.</li>
        </ul>
      </div>
    </aside>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-neutral-400">{label}</dt>
      <dd className={`text-right font-medium ${value ? 'text-neutral-800' : 'text-neutral-300'}`}>{value || '—'}</dd>
    </div>
  );
}

// "2026-12-25" → "Fri, Dec 25, 2026" (parsed as a local date, not UTC)
function formatDate(value: string): string {
  if (!value) return '';
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
