import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables:', {
    hasUrl: !!supabaseUrl,
    hasKey: !!supabaseAnonKey,
    url: supabaseUrl ? `${supabaseUrl.substring(0, 20)}...` : 'undefined'
  });
  throw new Error('Missing Supabase environment variables. Please ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your .env file.');
}

// Validate URL format
if (!supabaseUrl.startsWith('https://')) {
  console.error('Invalid Supabase URL format:', supabaseUrl);
  throw new Error('VITE_SUPABASE_URL must start with https://');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    headers: {
      'X-Client-Info': 'flake-services-app'
    }
  }
});

// Test connection on initialization
supabase.auth.getSession().catch(error => {
  console.error('Failed to connect to Supabase:', error);
  console.error('Please check your Supabase configuration in the .env file');
});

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
  date: string;
  time: string;
  is_available: boolean;
  created_at: string;
}