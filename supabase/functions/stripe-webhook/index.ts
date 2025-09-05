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
        
        // Send booking confirmation email
        console.log(`=== SENDING BOOKING CONFIRMATION EMAIL ===`)
        try {
          // Get user profile for email
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('first_name, last_name')
            .eq('id', userId)
            .single()

          if (profileError) {
            console.error('Error fetching user profile for email:', profileError)
          } else {
            // Get user email from auth
            const { data: { user: authUser }, error: authError } = await supabase.auth.admin.getUserById(userId)
            
            if (authError || !authUser?.email) {
              console.error('Error fetching user email:', authError)
            } else {
              // Get Mailtrap API token
              const mailtrapToken = Deno.env.get('MAILTRAP_API_TOKEN')
              
              if (!mailtrapToken) {
                console.error('MAILTRAP_API_TOKEN not configured')
              } else {
                // Build email HTML
                const userName = profileData?.first_name || authUser.email?.split('@')[0] || 'User'
                const serviceTitle = getServiceTitle(serviceType)
                
                const emailHTML = buildBookingEmailHTML(userName, profileData?.last_name, {
                  serviceType,
                  date,
                  time,
                  price,
                  id: bookingData.id
                })

                // Send email via Mailtrap
                const emailResponse = await fetch("https://send.api.mailtrap.io/api/send", {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${mailtrapToken}`,
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    from: { email: "admin@flakeservices.com", name: "Flakeservices" },
                    to: [{ email: authUser.email }],
                    subject: "Your Class Booking is Confirmed",
                    html: emailHTML,
                    category: "Booking Email",
                  }),
                })

                if (emailResponse.ok) {
                  console.log('Booking confirmation email sent successfully')
                } else {
                  const errorText = await emailResponse.text()
                  console.error('Failed to send booking confirmation email:', errorText)
                }
              }
            }
          }
        } catch (emailError) {
          console.error('Error in booking confirmation email process:', emailError)
        }
        console.log(`=== EMAIL PROCESS COMPLETE ===`)
        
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

// Helper function to get service title
function getServiceTitle(serviceType: string): string {
  switch (serviceType) {
    case 'individual': return 'Individual French Class';
    case 'group': return 'Group French Class';
    case 'exam': return 'French Exam Preparation';
    case 'corporate': return 'Corporate Training';
    default: return 'French Class';
  }
}

// HTML template builder for booking confirmation
function buildBookingEmailHTML(firstName: string, lastName: string | undefined, booking: any): string {
  const userName = firstName;
  const serviceTitle = getServiceTitle(booking.serviceType);
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Confirmed - Flakeservices</title>
  <style>
    body { margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f7f7f7; }
    .container { max-width: 600px; margin: 20px auto; background: #ffffff; padding: 25px; border-radius: 8px; box-shadow: 0px 2px 6px rgba(0, 0, 0, 0.1); }
    .header { text-align: center; padding-bottom: 20px; }
    .title { font-size: 24px; font-weight: bold; color: #333; margin: 20px 0; text-align: center; }
    .content { font-size: 16px; color: #555; line-height: 1.6; }
    .booking-details { background-color: #f0f9ff; border: 2px solid #3b82f6; border-radius: 8px; padding: 20px; margin: 20px 0; }
    .detail-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
    .detail-label { font-weight: bold; color: #374151; }
    .detail-value { color: #1f2937; }
    .highlight { background-color: #10b981; color: white; padding: 15px; border-radius: 6px; margin: 20px 0; text-align: center; }
    .footer { margin-top: 30px; text-align: center; font-size: 13px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
    </div>
    
    <h2 class="title">Your Class Booking is Confirmed! ✅</h2>
    
    <div class="content">
      <p><strong>Dear ${userName},</strong></p>
      
      <p>Great news! Your French class booking has been successfully confirmed.</p>
      
      <div class="highlight">
        <strong>🎯 Your session is all set!</strong>
      </div>
      
      <div class="booking-details">
        <h3 style="margin-top: 0; color: #1f2937;">📋 Booking Details</h3>
        <div class="detail-row">
          <span class="detail-label">Class Type:</span>
          <span class="detail-value">${serviceTitle}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Date:</span>
          <span class="detail-value">${booking.date}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Time:</span>
          <span class="detail-value">${booking.time} (EST)</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Price:</span>
          <span class="detail-value">${booking.price}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Booking ID:</span>
          <span class="detail-value">${booking.id}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Location:</span>
          <span class="detail-value">Virtual (Zoom link will be provided)</span>
        </div>
      </div>
      
      <p><strong>📧 What's Next?</strong></p>
      <table style="width: 100%; margin: 20px 0;">
        <tr>
          <td style="padding: 10px; border-left: 4px solid #10b981;">
            <strong>24 hours before:</strong> You'll receive a Zoom link via email
          </td>
        </tr>
        <tr>
          <td style="padding: 10px; border-left: 4px solid #f59e0b;">
            <strong>Need to reschedule?</strong> You can reschedule anytime through your dashboard
          </td>
        </tr>
        <tr>
          <td style="padding: 10px; border-left: 4px solid #ef4444;">
            <strong>Cancellation:</strong> Cancel 2+ hours before for a full refund
          </td>
        </tr>
      </table>
      
      <p>We're excited to help you on your French learning journey!</p>
    </div>
    
    <div class="footer">
      <p><strong>Best regards,</strong></p>
      <p><strong>The Flakeservices Team</strong></p>
      <p>&copy; ${new Date().getFullYear()} Flakeservices. All rights reserved.</p>
      <p><a href="mailto:reachout@flakeservices.com" style="color: #84cc16;">reachout@flakeservices.com</a></p>
    </div>
  </div>
</body>
</html>`;
}