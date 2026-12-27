'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  getBooking, saveJobDetails,
  type BookingDetail, type JobDetails, type JobDetailsInput,
} from '@/features/marketplace/api/bookingApi';
import { ApiError } from '@/lib/api/client';
import DatePicker from '@/components/DatePicker';

interface Props {
  id: string;
}

type Stop = 'pickup' | 'delivery';
type FormKey = keyof JobDetailsInput;
// Every field is edited as text and converted on submit
type JobForm = Record<FormKey, string>;
interface FieldErrors { [k: string]: string }

const REQUIRED: FormKey[] = [
  'pickup_address', 'pickup_city', 'pickup_state', 'pickup_zip', 'pickup_date', 'pickup_time_from',
  'delivery_address', 'delivery_city', 'delivery_state', 'delivery_zip', 'delivery_date', 'delivery_time_from',
  'cubic_feet',
];

const NUMBER_FIELDS: FormKey[] = ['cubic_feet', 'weight', 'item_count'];

// A listing's origin is free text like "Chicago, IL" — split it to start the address fields
function splitPlace(place: string): { city: string; state: string } {
  const [city = '', state = ''] = place.split(',').map((p) => p.trim());
  return { city, state };
}

// Saved details if there are any, otherwise what the load listing already says
function initialForm(b: BookingDetail): JobForm {
  const saved: JobDetails | null = b.job_details;
  if (saved) {
    const form = {} as JobForm;
    for (const key of Object.keys(saved) as (keyof JobDetails)[]) {
      if (key === 'id' || key === 'submitted_at' || key === 'updated_at' || key === 'submitted_by_company') continue;
      const v = saved[key];
      // Time inputs take 'HH:MM'
      form[key] = v === null ? '' : key.includes('_time_') ? String(v).slice(0, 5) : String(v);
    }
    return form;
  }
  const origin = splitPlace(b.load.origin);
  const destination = splitPlace(b.load.destination);
  return {
    pickup_address: '', pickup_city: origin.city, pickup_state: origin.state, pickup_zip: '',
    pickup_date: b.load.pickup_date, pickup_time_from: '', pickup_time_to: '',
    pickup_contact_name: '', pickup_contact_phone: '',
    delivery_address: '', delivery_city: destination.city, delivery_state: destination.state, delivery_zip: '',
    delivery_date: b.load.delivery_date, delivery_time_from: '', delivery_time_to: '',
    delivery_contact_name: '', delivery_contact_phone: '',
    cubic_feet: String(b.load.cubic_feet), weight: b.load.weight ? String(b.load.weight) : '', item_count: '',
    shipment_description: '', special_instructions: b.load.special_requirements,
  };
}

function validate(f: JobForm): FieldErrors {
  const e: FieldErrors = {};
  for (const key of REQUIRED) if (!f[key].trim()) e[key] = 'Required.';
  for (const key of NUMBER_FIELDS) {
    if (f[key] && (!Number.isInteger(Number(f[key])) || Number(f[key]) <= 0)) e[key] = 'Enter a whole number above 0.';
  }
  for (const stop of ['pickup', 'delivery'] as Stop[]) {
    const from = f[`${stop}_time_from`];
    const to = f[`${stop}_time_to`];
    if (from && to && to <= from) e[`${stop}_time_to`] = 'The window must end after it starts.';
  }
  if (f.pickup_date && f.delivery_date) {
    if (f.delivery_date < f.pickup_date) e.delivery_date = 'Delivery must be on or after the pickup date.';
    else if (f.delivery_date === f.pickup_date && f.delivery_time_from && f.pickup_time_from && f.delivery_time_from < f.pickup_time_from) {
      e.delivery_time_from = 'Same-day delivery must start after pickup.';
    }
  }
  return e;
}

function toPayload(f: JobForm): JobDetailsInput {
  const num = (v: string) => (v ? Number(v) : null);
  return {
    pickup_address: f.pickup_address.trim(), pickup_city: f.pickup_city.trim(),
    pickup_state: f.pickup_state.trim(), pickup_zip: f.pickup_zip.trim(),
    pickup_date: f.pickup_date, pickup_time_from: f.pickup_time_from, pickup_time_to: f.pickup_time_to || null,
    pickup_contact_name: f.pickup_contact_name.trim(), pickup_contact_phone: f.pickup_contact_phone.trim(),
    delivery_address: f.delivery_address.trim(), delivery_city: f.delivery_city.trim(),
    delivery_state: f.delivery_state.trim(), delivery_zip: f.delivery_zip.trim(),
    delivery_date: f.delivery_date, delivery_time_from: f.delivery_time_from, delivery_time_to: f.delivery_time_to || null,
    delivery_contact_name: f.delivery_contact_name.trim(), delivery_contact_phone: f.delivery_contact_phone.trim(),
    cubic_feet: Number(f.cubic_feet), weight: num(f.weight), item_count: num(f.item_count),
    shipment_description: f.shipment_description.trim(), special_instructions: f.special_instructions.trim(),
  };
}

function Field({ id, label, value, onChange, error, type = 'text', placeholder, required = true }: {
  id: string; label: string; value: string; onChange: (v: string) => void;
  error?: string; type?: string; placeholder?: string; required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-700">
        {label}{required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
      </label>
      {type === 'date' ? (
        <DatePicker id={id} value={value} onChange={onChange} invalid={!!error}
          className="w-full rounded-xl border border-[#e0d5c8] bg-white px-4 py-3 text-sm" />
      ) : (
        <input
          id={id} type={type} value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={!!error}
          className="w-full rounded-xl border bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:ring-2 focus:ring-[#fc3f07]/20"
          style={{ borderColor: error ? '#ef4444' : '#e0d5c8' }}
        />
      )}
      {error && <p className="mt-1.5 text-xs text-red-500" role="alert">{error}</p>}
    </div>
  );
}

function TextArea({ id, label, value, onChange, placeholder, error }: {
  id: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-700">{label} <span className="text-neutral-400">(optional)</span></label>
      <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} rows={3} placeholder={placeholder}
        className="w-full resize-none rounded-xl border border-[#e0d5c8] bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-[#fc3f07] focus:ring-2 focus:ring-[#fc3f07]/20" />
      {error && <p className="mt-1.5 text-xs text-red-500" role="alert">{error}</p>}
    </div>
  );
}

function SectionCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#e8e0d6] bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-neutral-800" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-neutral-400">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5" role="alert">
      <svg xmlns="http://www.w3.org/2000/svg" className="mt-0.5 h-4 w-4 shrink-0 text-red-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
      <p className="text-sm text-red-700">{message}</p>
    </div>
  );
}

export default function JobDetailsFormPage({ id }: Props) {
  const router = useRouter();
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [fields, setFields] = useState<JobForm | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await getBooking(id);
        setBooking(res.data);
        setFields(initialForm(res.data));
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 401) { router.push('/auth/login'); return; }
          if (err.status === 403) setLoadError('You are not a party to this booking.');
          else if (err.status === 404) setLoadError('Booking not found.');
          else setLoadError(err.message || 'Failed to load booking.');
        } else {
          setLoadError('Unable to connect. Check your internet and try again.');
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  function set(key: FormKey, val: string) {
    setFields((p) => (p ? { ...p, [key]: val } : p));
    setErrors((p) => { const n = { ...p }; delete n[key]; return n; });
  }

  async function submit() {
    if (!fields) return;
    const errs = validate(fields);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      setSubmitError('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    setSubmitError('');
    try {
      await saveJobDetails(id, toPayload(fields));
      router.push(`/marketplace/booking/${id}`);
    } catch (err) {
      setSaving(false);
      if (err instanceof ApiError) {
        if (err.errors && Object.keys(err.errors).length) {
          const mapped: FieldErrors = {};
          for (const [key, val] of Object.entries(err.errors)) mapped[key] = Array.isArray(val) ? val[0] : String(val);
          setErrors(mapped);
          setSubmitError('Please fix the highlighted fields.');
          return;
        }
        setSubmitError(err.message || 'Failed to send job details. Please try again.');
      } else {
        setSubmitError('Unable to connect. Check your internet and try again.');
      }
    }
  }

  if (loading) {
    return (
      <div className="page-container animate-pulse space-y-5 py-10">
        <div className="h-8 w-64 rounded bg-neutral-100" />
        <div className="h-64 rounded-2xl bg-neutral-100" />
        <div className="h-64 rounded-2xl bg-neutral-100" />
      </div>
    );
  }

  if (loadError || !booking || !fields) {
    return <div className="page-container py-10"><ErrorBox message={loadError || 'Booking not found.'} /></div>;
  }

  const b = booking;
  const backHref = `/marketplace/booking/${id}`;
  // Either party can send the details; the other one is notified
  const other = b.viewer_side === 'carrier' ? b.shipper : b.carrier;
  const blocked = !b.viewer_side
    ? 'You are not a party to this booking.'
    : b.status === 'completed' ? 'This job is completed, so its details can no longer be changed.' : '';
  const editing = !!b.job_details;

  const stopSection = (stop: Stop, title: string, subtitle: string) => {
    const k = (name: string) => `${stop}_${name}` as FormKey;
    return (
      <SectionCard title={title} subtitle={subtitle}>
        <div className="space-y-4">
          <Field id={k('address')} label="Street address" value={fields[k('address')]} onChange={(v) => set(k('address'), v)} error={errors[k('address')]} placeholder="House, street, apartment or unit" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field id={k('city')} label="City" value={fields[k('city')]} onChange={(v) => set(k('city'), v)} error={errors[k('city')]} />
            <Field id={k('state')} label="State" value={fields[k('state')]} onChange={(v) => set(k('state'), v)} error={errors[k('state')]} />
            <Field id={k('zip')} label="ZIP code" value={fields[k('zip')]} onChange={(v) => set(k('zip'), v)} error={errors[k('zip')]} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field id={k('date')} label="Date" type="date" value={fields[k('date')]} onChange={(v) => set(k('date'), v)} error={errors[k('date')]} />
            <Field id={k('time_from')} label="Time (from)" type="time" value={fields[k('time_from')]} onChange={(v) => set(k('time_from'), v)} error={errors[k('time_from')]} />
            <Field id={k('time_to')} label="Until (optional)" type="time" value={fields[k('time_to')]} onChange={(v) => set(k('time_to'), v)} error={errors[k('time_to')]} required={false} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field id={k('contact_name')} label="On-site contact (optional)" value={fields[k('contact_name')]} onChange={(v) => set(k('contact_name'), v)} error={errors[k('contact_name')]} required={false} placeholder="Name" />
            <Field id={k('contact_phone')} label="Contact phone (optional)" type="tel" value={fields[k('contact_phone')]} onChange={(v) => set(k('contact_phone'), v)} error={errors[k('contact_phone')]} required={false} />
          </div>
        </div>
      </SectionCard>
    );
  };

  return (
    <div className="page-container py-10">
      <div className="mb-8">
        <Link href={backHref} className="mb-4 flex items-center gap-1.5 text-sm text-neutral-400 transition-colors hover:text-neutral-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" /></svg>
          Booking {b.booking_ref}
        </Link>
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c99a] bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[1.5px] text-[#d93506]">
          <span className="h-1 w-1 rounded-full bg-[#fc3f07]" aria-hidden="true" />JOB {b.job_id}
        </span>
        <h1 className="mt-2 text-[clamp(22px,3vw,28px)] font-normal text-neutral-900" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          {editing ? 'Update job details' : 'Submit job details'}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Share everything needed to run this job with {other.company_name}: exact addresses, times, the shipment and any special instructions.
        </p>
      </div>

      {blocked ? <ErrorBox message={blocked} /> : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            {stopSection('pickup', 'Pickup', 'Where and when the carrier loads the shipment.')}
            {stopSection('delivery', 'Delivery', 'Where and when the shipment is dropped off.')}

            <SectionCard title="Shipment" subtitle="Pre-filled from the load listing. Correct anything that changed.">
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Field id="cubic_feet" label="Cubic feet" type="number" value={fields.cubic_feet} onChange={(v) => set('cubic_feet', v)} error={errors.cubic_feet} />
                  <Field id="weight" label="Weight (lbs, optional)" type="number" value={fields.weight} onChange={(v) => set('weight', v)} error={errors.weight} required={false} />
                  <Field id="item_count" label="Items (optional)" type="number" value={fields.item_count} onChange={(v) => set('item_count', v)} error={errors.item_count} required={false} placeholder="e.g. 45" />
                </div>
                <TextArea id="shipment_description" label="Shipment description" value={fields.shipment_description} onChange={(v) => set('shipment_description', v)} error={errors.shipment_description}
                  placeholder="e.g. 3-bedroom household: 2 beds, sofa set, 30 boxes, washer and dryer" />
              </div>
            </SectionCard>

            <SectionCard title="Special instructions">
              <TextArea id="special_instructions" label="Instructions for the carrier" value={fields.special_instructions} onChange={(v) => set('special_instructions', v)} error={errors.special_instructions}
                placeholder="e.g. Piano on the 2nd floor, no elevator, call 30 minutes before arrival, park on the side street" />
            </SectionCard>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6">
            <div className="rounded-2xl border border-[#e8e0d6] bg-white p-5 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-neutral-400">Booked job</p>
              <p className="mt-2 font-mono text-lg font-bold text-neutral-900">{b.job_id}</p>
              <p className="mt-1 text-sm text-neutral-600">{b.load.origin} → {b.load.destination}</p>
              <p className="mt-1 text-xs text-neutral-400">{b.viewer_side === 'carrier' ? 'Moving company / broker' : 'Carrier'}: {other.company_name}</p>
              <p className="mt-0.5 text-xs text-neutral-400">Agreed rate: ${Number(b.agreed_price).toLocaleString()}</p>
            </div>
            {submitError && <ErrorBox message={submitError} />}
            <button type="button" disabled={saving} onClick={submit}
              className="flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-60 hover:enabled:bg-[#d93506]"
              style={{ background: '#fc3f07' }}>
              {saving ? (
                <><svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Sending…</>
              ) : editing ? 'Save changes' : `Send to ${other.company_name}`}
            </button>
            <p className="text-center text-xs text-neutral-400">{other.company_name} is notified {editing ? 'that the details changed' : 'as soon as you send'}.</p>
            <Link href={backHref} className="block py-1 text-center text-sm text-neutral-400 transition-colors hover:text-neutral-600">Cancel</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
