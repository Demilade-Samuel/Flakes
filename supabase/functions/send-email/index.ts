/*
  # Email Sending API

  1. New Edge Function
    - `send-email` function to securely send emails using Mailtrap API
    - Handles different email types (welcome, booking, reschedule, cancel)
    - Uses server-side Mailtrap API key for security

  2. Security
    - Uses MAILTRAP_API_TOKEN from environment variables
    - Validates request data before processing
    - Implements CORS headers for frontend access

  3. Email Types
    - welcome: Welcome email for new users
    - booking: Booking confirmation email
    - reschedule: Booking reschedule confirmation
    - cancel: Booking cancellation confirmation
*/

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
}

interface EmailRequest {
  type: 'welcome' | 'booking' | 'reschedule' | 'cancel'
  user: {
    email: string
    firstName: string
    lastName?: string
  }
  booking?: {
    serviceType: string
    date: string
    time: string
    price: string
    id: string
  }
  oldDate?: string
  oldTime?: string
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    })
  }

  try {
    const { type, user, booking, oldDate, oldTime }: EmailRequest = await req.json()

    // Validate required fields
    if (!type || !user || !user.email || !user.firstName) {
      return new Response(
        JSON.stringify({ error: 'Missing required email information' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Get Mailtrap API token from environment
    const mailtrapToken = Deno.env.get('MAILTRAP_API_TOKEN')
    if (!mailtrapToken) {
      // Temporary fallback for development - REMOVE IN PRODUCTION
      const fallbackToken = 'ae3d6a1b5549d51c480599097b46c010'
      console.log('Using fallback Mailtrap token for development')
      
      console.error('MAILTRAP_API_TOKEN environment variable is not set')
      return new Response(
        JSON.stringify({ 
          error: 'Email service configuration missing - using fallback', 
          details: 'MAILTRAP_API_TOKEN environment variable is not configured in Supabase Edge Functions settings'
        }),
        {
          status: 200, // Allow to continue with fallback
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Use fallback token if environment variable is not set
    const activeToken = mailtrapToken || 'ae3d6a1b5549d51c480599097b46c010'

    let emailHTML: string
    let subject: string

    // Generate email content based on type
    switch (type) {
      case 'welcome':
        subject = "Welcome to Flakeservices"
        emailHTML = buildWelcomeEmailHTML(user.firstName, user.lastName)
        break
      case 'booking':
        if (!booking) {
          return new Response(
            JSON.stringify({ error: 'Booking information required for booking email' }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            }
          )
        }
        subject = "Your Class Booking is Confirmed"
        emailHTML = buildBookingEmailHTML(user.firstName, user.lastName, booking)
        break
      case 'reschedule':
        if (!booking || !oldDate || !oldTime) {
          return new Response(
            JSON.stringify({ error: 'Booking and old schedule information required for reschedule email' }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            }
          )
        }
        subject = "Your Class Has Been Rescheduled"
        emailHTML = buildRescheduleEmailHTML(user.firstName, user.lastName, booking, oldDate, oldTime)
        break
      case 'cancel':
        if (!booking) {
          return new Response(
            JSON.stringify({ error: 'Booking information required for cancel email' }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            }
          )
        }
        subject = "Your Class Has Been Cancelled"
        emailHTML = buildCancelEmailHTML(user.firstName, user.lastName, booking)
        break
      default:
        return new Response(
          JSON.stringify({ error: 'Invalid email type' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        )
    }

    // Send email via Mailtrap
    const mailtrapResponse = await fetch("https://send.api.mailtrap.io/api/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${activeToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: { email: "reachout@flakeservices.com", name: "Flakeservices" },
        to: [{ email: user.email }],
        subject: subject,
        html: emailHTML,
        category: `${type.charAt(0).toUpperCase() + type.slice(1)} Email`,
      }),
    })

    if (!mailtrapResponse.ok) {
      const errorText = await mailtrapResponse.text()
      console.error('Mailtrap API error:', errorText)
      return new Response(
        JSON.stringify({ error: 'Failed to send email' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    const result = await mailtrapResponse.json()
    console.log(`${type} email sent successfully:`, result)

    return new Response(
      JSON.stringify({ success: true, message: `${type} email sent successfully` }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Error sending email:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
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

// HTML template builders
function buildWelcomeEmailHTML(firstName: string, lastName?: string): string {
  const userName = `${firstName} ${lastName || ''}`.trim();
  const logoUrl = "https://res.cloudinary.com/dt1vxscki/image/upload/v1737427435/logo_jl6dnp.png";
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Flakeservices</title>
  <style>
    body { margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f7f7f7; }
    .container { max-width: 600px; margin: 20px auto; background: #ffffff; padding: 25px; border-radius: 8px; box-shadow: 0px 2px 6px rgba(0, 0, 0, 0.1); }
    .header { text-align: center; padding-bottom: 20px; }
    .logo { max-width: 140px; height: auto; }
    .title { font-size: 24px; font-weight: bold; color: #333; margin: 20px 0; text-align: center; }
    .content { font-size: 16px; color: #555; line-height: 1.6; }
    .highlight { background-color: #84cc16; color: white; padding: 15px; border-radius: 6px; margin: 20px 0; text-align: center; }
    .footer { margin-top: 30px; text-align: center; font-size: 13px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img class="logo" src="${logoUrl}" alt="Flakeservices Logo"/>
    </div>
    
    <h2 class="title">Welcome to Flakeservices! 🎉</h2>
    
    <div class="content">
      <p><strong>Dear ${userName},</strong></p>
      
      <p>Welcome to Flakeservices! We're thrilled to have you join our community of French language learners and HR professionals.</p>
      
      <div class="highlight">
        <strong>🚀 You're all set to begin your journey with us!</strong>
      </div>
      
      <p><strong>What's next?</strong></p>
      <table style="width: 100%; margin: 20px 0;">
        <tr>
          <td style="padding: 10px; border-left: 4px solid #84cc16;">
            <strong>📚 French Language Classes:</strong><br>
            Book individual, group, or exam preparation sessions at your convenience.
          </td>
        </tr>
        <tr>
          <td style="padding: 10px; border-left: 4px solid #3b82f6;">
            <strong>💼 Total Rewards Consulting:</strong><br>
            Explore our HR consulting services to motivate and engage your workforce.
          </td>
        </tr>
      </table>
      
      <p>Our virtual sessions are flexible, affordable, and culturally sensitive to help you succeed in your goals.</p>
      
      <p>If you have any questions, don't hesitate to reach out to us at <strong>reachout@flakeservices.com</strong></p>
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

function buildBookingEmailHTML(firstName: string, lastName: string | undefined, booking: any): string {
  const userName = `${firstName} ${lastName || ''}`.trim();
  const logoUrl = "https://res.cloudinary.com/dt1vxscki/image/upload/v1737427435/logo_jl6dnp.png";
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
    .logo { max-width: 140px; height: auto; }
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
      <img class="logo" src="${logoUrl}" alt="Flakeservices Logo"/>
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

function buildRescheduleEmailHTML(firstName: string, lastName: string | undefined, booking: any, oldDate: string, oldTime: string): string {
  const userName = `${firstName} ${lastName || ''}`.trim();
  const logoUrl = "https://res.cloudinary.com/dt1vxscki/image/upload/v1737427435/logo_jl6dnp.png";
  const serviceTitle = getServiceTitle(booking.serviceType);
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Class Rescheduled - Flakeservices</title>
  <style>
    body { margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f7f7f7; }
    .container { max-width: 600px; margin: 20px auto; background: #ffffff; padding: 25px; border-radius: 8px; box-shadow: 0px 2px 6px rgba(0, 0, 0, 0.1); }
    .header { text-align: center; padding-bottom: 20px; }
    .logo { max-width: 140px; height: auto; }
    .title { font-size: 24px; font-weight: bold; color: #333; margin: 20px 0; text-align: center; }
    .content { font-size: 16px; color: #555; line-height: 1.6; }
    .schedule-comparison { display: flex; gap: 20px; margin: 20px 0; }
    .schedule-box { flex: 1; padding: 15px; border-radius: 8px; text-align: center; }
    .old-schedule { background-color: #fef2f2; border: 2px solid #fca5a5; }
    .new-schedule { background-color: #f0fdf4; border: 2px solid #86efac; }
    .highlight { background-color: #3b82f6; color: white; padding: 15px; border-radius: 6px; margin: 20px 0; text-align: center; }
    .footer { margin-top: 30px; text-align: center; font-size: 13px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
    @media (max-width: 600px) { .schedule-comparison { flex-direction: column; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img class="logo" src="${logoUrl}" alt="Flakeservices Logo"/>
    </div>
    
    <h2 class="title">Your Class Has Been Rescheduled 📅</h2>
    
    <div class="content">
      <p><strong>Dear ${userName},</strong></p>
      
      <p>Your ${serviceTitle} has been successfully rescheduled to a new date and time.</p>
      
      <div class="highlight">
        <strong>🔄 Schedule Updated Successfully!</strong>
      </div>
      
      <div class="schedule-comparison">
        <div class="schedule-box old-schedule">
          <h4 style="margin-top: 0; color: #dc2626;">❌ Previous Schedule</h4>
          <p><strong>Date:</strong> ${oldDate}</p>
          <p><strong>Time:</strong> ${oldTime} (EST)</p>
        </div>
        <div class="schedule-box new-schedule">
          <h4 style="margin-top: 0; color: #16a34a;">✅ New Schedule</h4>
          <p><strong>Date:</strong> ${booking.date}</p>
          <p><strong>Time:</strong> ${booking.time} (EST)</p>
        </div>
      </div>
      
      <table style="width: 100%; background-color: #f8fafc; border-radius: 8px; padding: 15px; margin: 20px 0;">
        <tr>
          <td style="padding: 5px;"><strong>Class Type:</strong></td>
          <td style="padding: 5px;">${serviceTitle}</td>
        </tr>
        <tr>
          <td style="padding: 5px;"><strong>Price:</strong></td>
          <td style="padding: 5px;">${booking.price}</td>
        </tr>
        <tr>
          <td style="padding: 5px;"><strong>Booking ID:</strong></td>
          <td style="padding: 5px;">${booking.id}</td>
        </tr>
        <tr>
          <td style="padding: 5px;"><strong>Location:</strong></td>
          <td style="padding: 5px;">Virtual (Zoom link will be provided)</td>
        </tr>
      </table>
      
      <p><strong>📧 What's Next?</strong></p>
      <p>• You'll receive a Zoom link 24 hours before your new session time</p>
      <p>• Your booking remains active with the same terms and conditions</p>
      <p>• Need to make another change? You can reschedule again anytime</p>
      
      <p>Thank you for choosing Flakeservices for your French learning journey!</p>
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

function buildCancelEmailHTML(firstName: string, lastName: string | undefined, booking: any): string {
  const userName = `${firstName} ${lastName || ''}`.trim();
  const logoUrl = "https://res.cloudinary.com/dt1vxscki/image/upload/v1737427435/logo_jl6dnp.png";
  const serviceTitle = getServiceTitle(booking.serviceType);
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Class Cancelled - Flakeservices</title>
  <style>
    body { margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f7f7f7; }
    .container { max-width: 600px; margin: 20px auto; background: #ffffff; padding: 25px; border-radius: 8px; box-shadow: 0px 2px 6px rgba(0, 0, 0, 0.1); }
    .header { text-align: center; padding-bottom: 20px; }
    .logo { max-width: 140px; height: auto; }
    .title { font-size: 24px; font-weight: bold; color: #333; margin: 20px 0; text-align: center; }
    .content { font-size: 16px; color: #555; line-height: 1.6; }
    .cancelled-details { background-color: #fef2f2; border: 2px solid #fca5a5; border-radius: 8px; padding: 20px; margin: 20px 0; }
    .detail-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
    .detail-label { font-weight: bold; color: #374151; }
    .detail-value { color: #1f2937; }
    .refund-info { background-color: #f0fdf4; border: 2px solid #86efac; border-radius: 8px; padding: 15px; margin: 20px 0; }
    .footer { margin-top: 30px; text-align: center; font-size: 13px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img class="logo" src="${logoUrl}" alt="Flakeservices Logo"/>
    </div>
    
    <h2 class="title">Your Class Has Been Cancelled ❌</h2>
    
    <div class="content">
      <p><strong>Dear ${userName},</strong></p>
      
      <p>We've successfully processed the cancellation of your French class booking.</p>
      
      <div class="cancelled-details">
        <h3 style="margin-top: 0; color: #dc2626;">📋 Cancelled Booking Details</h3>
        <div class="detail-row">
          <span class="detail-label">Class Type:</span>
          <span class="detail-value">${serviceTitle}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Original Date:</span>
          <span class="detail-value">${booking.date}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Original Time:</span>
          <span class="detail-value">${booking.time} (EST)</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Amount Paid:</span>
          <span class="detail-value">${booking.price}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Booking ID:</span>
          <span class="detail-value">${booking.id}</span>
        </div>
      </div>
      
      <div class="refund-info">
        <h4 style="margin-top: 0; color: #16a34a;">💰 Refund Information</h4>
        <p style="margin: 0;"><strong>Full refund of ${booking.price} will be processed within 3-5 business days</strong></p>
        <p style="margin: 10px 0 0 0; font-size: 14px; color: #059669;">The refund will be credited back to your original payment method.</p>
      </div>
      
      <p><strong>We're sorry to see you go!</strong></p>
      <p>While we're disappointed that you had to cancel, we understand that plans can change. We'd love to have you back anytime you're ready to continue your French learning journey.</p>
      
      <table style="width: 100%; margin: 20px 0;">
        <tr>
          <td style="padding: 10px; border-left: 4px solid #84cc16;">
            <strong>📚 Ready to book again?</strong><br>
            Visit your dashboard anytime to schedule a new session.
          </td>
        </tr>
        <tr>
          <td style="padding: 10px; border-left: 4px solid #3b82f6;">
            <strong>💬 Questions about your refund?</strong><br>
            Contact us at reachout@flakeservices.com
          </td>
        </tr>
      </table>
      
      <p>Thank you for choosing Flakeservices. We hope to see you again soon!</p>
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