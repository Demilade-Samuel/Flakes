import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe with your publishable key
const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

if (!stripePublishableKey) {
  console.warn('Stripe publishable key not found. Please add VITE_STRIPE_PUBLISHABLE_KEY to your environment variables.');
}

export const stripePromise = loadStripe(stripePublishableKey || '');

// Stripe service functions
export const createCheckoutSession = async (bookingData: {
  serviceType: 'individual' | 'group' | 'exam' | 'corporate';
  date: string;
  time: string;
  price: string;
  userId: string;
  userEmail: string;
}) => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  
  if (!supabaseUrl) {
    throw new Error('Supabase URL not configured');
  }

  console.log('=== CREATING STRIPE CHECKOUT SESSION ===');
  console.log('Booking data:', JSON.stringify(bookingData, null, 2));
  
  const response = await fetch(`${supabaseUrl}/functions/v1/stripe-checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(bookingData),
  });

  console.log('Checkout API response status:', response.status);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error('=== CHECKOUT SESSION CREATION FAILED ===');
    console.error('Error data:', errorData);
    console.error('Response status:', response.status);
    throw new Error(errorData.error || 'Failed to create checkout session');
  }

  const result = await response.json();
  console.log('=== CHECKOUT SESSION CREATED SUCCESSFULLY ===');
  console.log('Session result:', result);
  return result;
};