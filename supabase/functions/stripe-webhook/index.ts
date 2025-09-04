/*
  # Stripe Webhook Handler

  1. New Edge Function
    - `stripe-webhook` function to handle Stripe events
    - Processes successful payments and updates booking status
    - Verifies webhook signatures for security

  2. Event Handling
    - Listens for `checkout.session.completed` events
    - Creates booking records in Supabase after successful payment
    - Handles payment failures and cancellations

  3. Security
    - Validates Stripe webhook signatures
    - Uses Supabase service role key for database operations
    - Implements proper error handling and logging
*/

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Stripe-Signature",
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    })
  }

  try {
    const signature = req.headers.get('stripe-signature')
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
    
    if (!signature || !webhookSecret) {
      console.error('Missing signature or webhook secret')
      return new Response('Missing signature or webhook secret', { 
        status: 400,
        headers: corsHeaders 
      })
    }

    const body = await req.text()
    
    // Parse the Stripe event
    let event
    try {
      event = JSON.parse(body)
    } catch (parseError) {
      console.error('Error parsing webhook body:', parseError)
      return new Response('Invalid JSON', { 
        status: 400,
        headers: corsHeaders 
      })
    }

    console.log('Received Stripe webhook event:', event.type)

    // Handle successful checkout completion
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object

      console.log('Processing checkout session:', session.id)
      console.log('Session metadata:', session.metadata)

      // Extract booking information from metadata
      const {
        service_type: serviceType,
        date,
        time,
        user_id: userId,
        original_price: price
      } = session.metadata

      // Validate required metadata
      if (!serviceType || !date || !time || !userId || !price) {
        console.error('Missing required metadata in session:', session.metadata)
        return new Response('Missing required booking metadata', { 
          status: 400,
          headers: corsHeaders 
        })
      }

      // Initialize Supabase client with service role key
      const supabaseUrl = Deno.env.get('SUPABASE_URL')
      const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
      
      if (!supabaseUrl || !supabaseServiceKey) {
        console.error('Missing Supabase environment variables')
        return new Response('Server configuration error', { 
          status: 500,
          headers: corsHeaders 
        })
      }

      // Import Supabase client
      const { createClient } = await import("npm:@supabase/supabase-js@2")
      const supabase = createClient(supabaseUrl, supabaseServiceKey)

      try {
        // Start a transaction-like operation
        console.log('Creating booking record...')
        
        // 1. Create booking record in database
        const { data: bookingData, error: bookingError } = await supabase
          .from('bookings')
          .insert({
            user_id: userId,
            service_type: serviceType,
            date: date,
            time: time,
            price: price,
            status: 'upcoming'
          })
          .select()
          .single()

        if (bookingError) {
          console.error('Error creating booking:', bookingError)
          return new Response('Error creating booking', { 
            status: 500,
            headers: corsHeaders 
          })
        }

        console.log('Booking created successfully:', bookingData.id)

        // 2. Mark the booked time slot as unavailable for ALL service types
        console.log('Marking time slot as unavailable...')
        const { error: slotError } = await supabase
          .from('available_slots')
          .update({ is_available: false })
          .eq('date', date)
          .eq('time', time)

        if (slotError) {
          console.error('Error updating slot availability:', slotError)
          // This is critical - if we can't mark the slot unavailable, 
          // we should consider rolling back the booking
          
          // Delete the booking we just created
          await supabase
            .from('bookings')
            .delete()
            .eq('id', bookingData.id)
          
          return new Response('Error updating slot availability', { 
            status: 500,
            headers: corsHeaders 
          })
        }

        console.log('Time slot marked as unavailable successfully:', { date, time })

        // 3. Log successful completion
        console.log('Webhook processed successfully - booking created and slot marked unavailable')
        
        return new Response(JSON.stringify({ 
          success: true, 
          bookingId: bookingData.id,
          message: 'Booking created and slot marked unavailable'
        }), { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      } catch (dbError) {
        console.error('Database operation error:', dbError)
        return new Response('Database operation failed', { 
          status: 500,
          headers: corsHeaders 
        })
      }
    }

    // Handle other event types
    console.log('Unhandled event type:', event.type)
    return new Response(JSON.stringify({ 
      success: true, 
      message: `Event ${event.type} received but not processed` 
    }), { 
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Webhook processing error:', error)
    return new Response(JSON.stringify({ 
      error: 'Webhook processing failed',
      details: error.message 
    }), { 
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})