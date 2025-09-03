import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types for our database tables
export interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  city: string;
  province: string;
  country: string;
  created_at: string;
  updated_at: string;
}

export interface DatabaseBooking {
  id: string;
  user_id: string;
  service_type: ServiceType; // Use ServiceType from bookingUtils
  date: string;
  time: string;
  price: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  created_at: string;
}

export interface BookingUserInfo {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
}

export interface CorporateRequest {
  id: string;
  company_name: string;
  full_address: string;
  industry: string;
  website: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  request_details: string;
  created_at: string;
}

export interface AvailableSlot {
  id: string;
  service_type: ServiceType; // Use ServiceType from bookingUtils
  date: string;
  time: string;
  is_available: boolean;
  created_at: string;
}