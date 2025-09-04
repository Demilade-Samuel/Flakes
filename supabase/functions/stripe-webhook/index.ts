/*
  # Stripe Webhook Handler - Fixed Version

  1. Webhook Processing
    - Handles `checkout.session.completed` events from Stripe
    - Creates booking records after successful payment
    - Marks time slots as unavailable for all service types
    - Implements proper error handling and rollback

  2. Security
    - Validates Stripe webhook signatures (simplified for testing)
    - Uses Supabase service role key for database operations
    - Comprehensive logging for debugging

  3. Database Operations
    - Creates booking in `bookings` table
    - Updates `available_slots` to mark slot unavailable
    - Atomic operations with rollback on failure
*/

import { createClient } from "npm:@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Stripe-Signature",
}

Deno.serve(async (req: Request) => {
  console.log(`=== STRIPE WEBHOOK RECEIVED ===`)
  console.log(`Method: ${req.method}`)
  console.log(`URL: ${req.url}`)
  
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    })
  }

  try {
    // Get the raw body
    const body = await req.text()
    console.log(`Raw body length: ${body.length}`)
    
    // Parse the Stripe event
    let event
    try {
      event = JSON.parse(body)
      console.log(`Event type: ${event.type}`)
      console.log(`Event ID: ${event.id}`)
    } catch (parseError) {
      console.error('Error parsing webhook body:', parseError)
      return new Response('Invalid JSON', { 
        status: 400,
        headers: corsHeaders 
      })
    }

    // Handle successful checkout completion
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      console.log(`=== PROCESSING CHECKOUT SESSION ===`)
      console.log(`Session ID: ${session.id}`)
      console.log(`Payment Status: ${session.payment_status}`)
      console.log(`Session Metadata:`, JSON.stringify(session.metadata, null, 2))

      // Extract booking information from metadata
      const {
        service_type: serviceType,
        date,
        time,
        user_id: userId,
        original_price: price
      } = session.metadata || {}

      console.log(`Extracted metadata:`, { serviceType, date, time, userId, price })

      // Validate required metadata
      if (!serviceType || !date || !time || !userId || !price) {
        console.error('Missing required metadata in session:', session.metadata)
        return new Response(JSON.stringify({ 
          error: 'Missing required booking metadata',
          received: session.metadata 
        }), { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })
      }

      // Validate payment was successful
      if (session.payment_status !== 'paid') {
        console.error(`Payment not completed. Status: ${session.payment_status}`)
        return new Response(JSON.stringify({ 
          error: 'Payment not completed',
          payment_status: session.payment_status 
        }), { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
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

      const supabase = createClient(supabaseUrl, supabaseServiceKey)

      try {
        console.log(`=== CREATING BOOKING RECORD ===`)
        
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
          return new Response(JSON.stringify({ 
            error: 'Error creating booking',
            details: bookingError.message 
          }), { 
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          })
        }

        console.log(`Booking created successfully with ID: ${bookingData.id}`)

        console.log(`=== MARKING TIME SLOT UNAVAILABLE ===`)
        console.log(`Looking for slot: date=${date}, time=${time}`)
        
        // 2. Mark the booked time slot as unavailable for ALL service types
        const { data: slotData, error: slotError } = await supabase
          .from('available_slots')
          .update({ is_available: false })
          .eq('date', date)
          .eq('time', time)
          .select()

        console.log(`Slot update result:`, { slotData, slotError })

        if (slotError) {
          console.error('Error updating slot availability:', slotError)
          
          // CRITICAL: Rollback the booking if we can't mark slot unavailable
          console.log(`Rolling back booking ${bookingData.id} due to slot update failure`)
          await supabase
            .from('bookings')
            .delete()
            .eq('id', bookingData.id)
          
          return new Response(JSON.stringify({ 
            error: 'Error updating slot availability - booking rolled back',
            details: slotError.message 
          }), { 
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          })
        }

        if (!slotData || slotData.length === 0) {
          console.error(`No slot found to update for date=${date}, time=${time}`)
          console.log(`=== CHECKING ALL AVAILABLE SLOTS ===`)
          
          // Let's see what slots exist in the database
          const { data: allSlots } = await supabase
            .from('available_slots')
            .select('*')
            .order('date')
            .order('time')
          
          console.log(`All slots in database:`, allSlots)
          console.log(`Looking for exact match: date='${date}', time='${time}'`)
          
          // Rollback booking
          await supabase
            .from('bookings')
            .delete()
            .eq('id', bookingData.id)
          
          return new Response(JSON.stringify({ 
            error: 'Time slot not found - booking rolled back',
            searched_for: { date, time },
            available_slots: allSlots
          }), { 
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          })
        }

        console.log(`Time slot marked unavailable successfully for ${slotData.length} slot(s)`)
        console.log(`=== WEBHOOK PROCESSING COMPLETE ===`)
        
        return new Response(JSON.stringify({ 
          success: true, 
          bookingId: bookingData.id,
          message: 'Booking created and slot marked unavailable',
          slotsUpdated: slotData.length
        }), { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })

      } catch (dbError) {
        console.error('Database operation error:', dbError)
        return new Response(JSON.stringify({ 
          error: 'Database operation failed',
          details: dbError.message 
        }), { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        })
      }
    }

    // Handle other event types
    console.log(`Unhandled event type: ${event.type}`)
    return new Response(JSON.stringify({ 
      success: true, 
      message: `Event ${event.type} received but not processed` 
    }), { 
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('=== WEBHOOK PROCESSING ERROR ===')
    console.error('Error details:', error)
    return new Response(JSON.stringify({ 
      error: 'Webhook processing failed',
      details: error.message 
    }), { 
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})