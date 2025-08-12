/*
  # Stripe Checkout Session Creation

  1. New Edge Function
    - `stripe-checkout` function to securely create Stripe checkout sessions
    - Handles different service types with appropriate pricing
    - Returns checkout session URL for frontend redirection

  2. Security
    - Uses Stripe secret key from environment variables
    - Validates request data before processing
    - Implements CORS headers for frontend access

  3. Service Integration
    - Maps booking service types to Stripe products
    - Handles custom pricing for corporate services
    - Includes booking metadata for webhook processing
*/

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
}

interface BookingRequest {
  serviceType: 'individual' | 'group' | 'exam' | 'corporate'
  date: string
  time: string
  price: string
  userId: string
  userEmail: string
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    })
  }

  try {
    const { serviceType, date, time, price, userId, userEmail }: BookingRequest = await req.json()

    // Validate required fields
    if (!serviceType || !date || !time || !price || !userId || !userEmail) {
      return new Response(
        JSON.stringify({ error: 'Missing required booking information' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Get Stripe secret key from environment
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
    if (!stripeSecretKey) {
      return new Response(
        JSON.stringify({ error: 'Stripe configuration missing' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Map service types to product information
    const serviceDetails = {
      individual: { 
        name: 'Individual French Class Session', 
        description: 'One-on-one personalized French language training session',
        duration: '1 hour'
      },
      group: { 
        name: 'Group French Class Session', 
        description: 'Interactive group French language learning session (3-5 people)',
        duration: '1.5 hours'
      },
      exam: { 
        name: 'French Exam Preparation', 
        description: 'Specialized preparation for French language exams and certifications',
        duration: '1 hour'
      },
      corporate: { 
        name: 'Corporate Team Training', 
        description: 'Professional French language training for corporate teams',
        duration: 'Custom duration'
      }
    }

    const service = serviceDetails[serviceType]
    
    // Extract numeric price (remove currency symbols)
    const numericPrice = parseFloat(price.replace(/[^\d.]/g, ''))
    const priceInCents = Math.round(numericPrice * 100) // Convert to cents

    // Create Stripe checkout session
    const stripeResponse = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeSecretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        'payment_method_types[]': 'card',
        'line_items[0][price_data][currency]': 'cad',
        'line_items[0][price_data][product_data][name]': service.name,
        'line_items[0][price_data][product_data][description]': `${service.description} - ${date} at ${time}`,
        'line_items[0][price_data][unit_amount]': priceInCents.toString(),
        'line_items[0][quantity]': '1',
        'mode': 'payment',
        'success_url': `${req.headers.get('origin')}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
        'cancel_url': `${req.headers.get('origin')}/payment-cancelled`,
        'client_reference_id': userId,
        'customer_email': userEmail,
        'metadata[service_type]': serviceType,
        'metadata[date]': date,
        'metadata[time]': time,
        'metadata[user_id]': userId,
        'metadata[original_price]': price,
      }),
    })

    if (!stripeResponse.ok) {
      const errorText = await stripeResponse.text()
      console.error('Stripe API error:', errorText)
      return new Response(
        JSON.stringify({ error: 'Failed to create checkout session' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    const session = await stripeResponse.json()

    return new Response(
      JSON.stringify({ 
        sessionId: session.id,
        checkoutUrl: session.url 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Error creating checkout session:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})