// GET /marketplace/bookings/{booking_id}/
// Accessible by either party on the booking (shipper or carrier).
// Contact details (email, phone) are revealed here only — post-booking gate.
// 404 if not found, 403 if caller is not a party to the booking.

import { apiFetch } from '@/lib/api/client';

export interface BookingParty {
  id: string; // company id — used as recipient_id when messaging
  company_name: string;
  // The shipper side may be a moving company ('shipper') or a household goods broker
  role: 'shipper' | 'broker' | 'carrier';
  email: string;
  phone: string;
}

export interface BookingLoad {
  id: string; // links a booking conversation to its load
  origin: string;
  destination: string;
  pickup_date: string;
  delivery_date: string;
  cubic_feet: number;
  weight: number | null;
  equipment_type: string;
  special_requirements: string;
}

// The full job either party on the booking sends the other after booking.
// Times are 'HH:MM:SS'; a null *_time_to means an exact time rather than a window.
export interface JobDetailsInput {
  pickup_address: string;
  pickup_city: string;
  pickup_state: string;
  pickup_zip: string;
  pickup_date: string;
  pickup_time_from: string;
  pickup_time_to: string | null;
  pickup_contact_name: string;
  pickup_contact_phone: string;
  delivery_address: string;
  delivery_city: string;
  delivery_state: string;
  delivery_zip: string;
  delivery_date: string;
  delivery_time_from: string;
  delivery_time_to: string | null;
  delivery_contact_name: string;
  delivery_contact_phone: string;
  cubic_feet: number;
  weight: number | null;
  item_count: number | null;
  shipment_description: string;
  special_instructions: string;
}

export interface JobDetails extends JobDetailsInput {
  id: string;
  // Company that last saved the details
  submitted_by_company: string | null;
  submitted_at: string;
  updated_at: string;
}

export interface BookingDetail {
  id: string;
  booking_ref: string;
  job_id: string;
  confirmed_at: string;
  agreed_price: string;
  status: 'booked' | 'in_transit' | 'completed';
  completed_by_shipper: boolean;
  completed_by_carrier: boolean;
  completed_at: string | null;
  load: BookingLoad;
  shipper: BookingParty;
  carrier: BookingParty;
  // Which party the signed-in user is — the other one is who they message
  viewer_side: 'shipper' | 'carrier' | null;
  // Null until either party submits them
  job_details: JobDetails | null;
}

export interface GetBookingResponse {
  status: 'success';
  message: string;
  data: BookingDetail;
}

export async function getBooking(bookingId: string): Promise<GetBookingResponse> {
  return apiFetch<GetBookingResponse>(`/api/marketplace/bookings/${bookingId}/`);
}

// POST /marketplace/bookings/{booking_id}/complete/
// Mark the booking as completed from the caller's perspective.
// Both parties must call this before reviews can be submitted.

export interface CompleteBookingResponse {
  success: true;
  message: string;
  data: {
    booking_id: string;
    both_completed: boolean;
    completed_by_shipper: boolean;
    completed_by_carrier: boolean;
    completed_at: string | null;
  };
}

export async function completeBooking(bookingId: string): Promise<CompleteBookingResponse> {
  return apiFetch<CompleteBookingResponse>(`/api/marketplace/bookings/${bookingId}/complete/`, {
    method: 'POST',
  });
}

// PUT /marketplace/bookings/{booking_id}/job-details/
// Either party on the booking can submit; resubmitting updates the same details.
// The other party is notified each time. 400 with field errors, or once the job is completed.

export interface SaveJobDetailsResponse {
  success: true;
  message: string;
  data: JobDetails;
}

export async function saveJobDetails(bookingId: string, payload: JobDetailsInput): Promise<SaveJobDetailsResponse> {
  return apiFetch<SaveJobDetailsResponse>(`/api/marketplace/bookings/${bookingId}/job-details/`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
