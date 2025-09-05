/*
  # Send Email Edge Function - Mailtrap Integration

  1. Email Sending Service
    - Handles transactional email sending via Mailtrap API
    - Supports different email types (booking confirmation, cancellation, reschedule)
    - Uses secure API key from environment variables

  2. Security
    - Validates user authentication before sending emails
    - Uses MAILTRAP_API_KEY from Supabase secrets
    - Implements proper error handling and logging

  3. Email Types Supported
    - booking_confirmation: Sent after successful booking
    - booking_cancelled: Sent after booking cancellation
    - booking_rescheduled: Sent after booking reschedule
    - welcome: Sent after user registration (optional)
*/

import { createClient } from "npm:@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
}

interface EmailRequest {
  emailType: 'booking_confirmation' | 'booking_cancelled' | 'booking_rescheduled' | 'welcome'
  recipientEmail: string
  recipientName: string
  templateParams: {
    [key: string]: string | number
  }
}

// Email templates with HTML content
const EMAIL_TEMPLATES = {
  booking_confirmation: {
    subject: "Booking Confirmation - Your French Class is Scheduled!",
    getHtml: (params: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Booking Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #84cc16; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
          .booking-details { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Booking Confirmed!</h1>
          </div>
          <div class="content">
            <p>Hello ${params.firstName || 'Student'},</p>
            <p>Great news! Your French class has been successfully booked.</p>
            
            <div class="booking-details">
              <h3>📅 Session Details:</h3>
              <p><strong>Service:</strong> ${params.serviceType || 'French Class'}</p>
              <p><strong>Date:</strong> ${params.date || 'TBD'}</p>
              <p><strong>Time:</strong> ${params.time || 'TBD'} (EST)</p>
              <p><strong>Price:</strong> ${params.price || 'N/A'}</p>
            </div>
            
            <p>📧 You'll receive a Zoom link 24 hours before your class.</p>
            <p>If you need to reschedule or cancel, please do so at least 2 hours before your session.</p>
            
            <p>We're excited to help you on your French learning journey!</p>
            
            <p>Best regards,<br>The Flakeservices Team</p>
          </div>
          <div class="footer">
            <p>Questions? Contact us at reachout@flakeservices.com</p>
          </div>
        </div>
      </body>
      </html>
    `
  },
  
  booking_cancelled: {
    subject: "Booking Cancelled - Refund Processing",
    getHtml: (params: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Booking Cancelled</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ef4444; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
          .booking-details { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>❌ Booking Cancelled</h1>
          </div>
          <div class="content">
            <p>Hello ${params.firstName || 'Student'},</p>
            <p>Your French class booking has been successfully cancelled.</p>
            
            <div class="booking-details">
              <h3>📅 Cancelled Session:</h3>
              <p><strong>Service:</strong> ${params.serviceType || 'French Class'}</p>
              <p><strong>Date:</strong> ${params.date || 'TBD'}</p>
              <p><strong>Time:</strong> ${params.time || 'TBD'} (EST)</p>
              <p><strong>Refund Amount:</strong> ${params.price || 'N/A'}</p>
            </div>
            
            <p>💰 Your refund will be processed within 3-5 business days.</p>
            <p>📚 You can book a new session anytime through your dashboard.</p>
            
            <p>We hope to see you again soon!</p>
            
            <p>Best regards,<br>The Flakeservices Team</p>
          </div>
          <div class="footer">
            <p>Questions? Contact us at reachout@flakeservices.com</p>
          </div>
        </div>
      </body>
      </html>
    `
  },
  
  booking_rescheduled: {
    subject: "Booking Rescheduled - New Session Details",
    getHtml: (params: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Booking Rescheduled</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #3b82f6; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
          .booking-details { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔄 Session Rescheduled</h1>
          </div>
          <div class="content">
            <p>Hello ${params.firstName || 'Student'},</p>
            <p>Your French class has been successfully rescheduled.</p>
            
            <div class="booking-details">
              <h3>📅 New Session Details:</h3>
              <p><strong>Service:</strong> ${params.serviceType || 'French Class'}</p>
              <p><strong>New Date:</strong> ${params.newDate || 'TBD'}</p>
              <p><strong>New Time:</strong> ${params.newTime || 'TBD'} (EST)</p>
              <p><strong>Price:</strong> ${params.price || 'N/A'}</p>
            </div>
            
            <p>📧 You'll receive a Zoom link 24 hours before your new session time.</p>
            <p>Please make note of your new session date and time.</p>
            
            <p>Thank you for your flexibility!</p>
            
            <p>Best regards,<br>The Flakeservices Team</p>
          </div>
          <div class="footer">
            <p>Questions? Contact us at reachout@flakeservices.com</p>
          </div>
        </div>
      </body>
      </html>
    `
  },
  
  welcome: {
    subject: "Welcome to Flakeservices - Your French Learning Journey Begins!",
    getHtml: (params: any) => `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Welcome to Flakeservices</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #84cc16; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to Flakeservices!</h1>
          </div>
          <div class="content">
            <p>Hello ${params.firstName || 'Student'},</p>
            <p>Welcome to Flakeservices! We're thrilled to have you join our French learning community.</p>
            
            <p>🚀 <strong>What's Next?</strong></p>
            <ul>
              <li>📚 Browse our French language services</li>
              <li>📅 Schedule your first session</li>
              <li>💬 Join our supportive learning community</li>
            </ul>
            
            <p>Our experienced instructors are here to help you achieve your French language goals at your own pace.</p>
            
            <p>Ready to get started? Log in to your dashboard and book your first session!</p>
            
            <p>Bienvenue and welcome aboard!</p>
            
            <p>Best regards,<br>The Flakeservices Team</p>
          </div>
          <div class="footer">
            <p>Questions? Contact us at reachout@flakeservices.com</p>
          </div>
        </div>
      </body>
      </html>
    `
  }
}

Deno.serve(async (req: Request) => {
  console.log('=== SEND EMAIL FUNCTION CALLED ===')
  console.log(`Method: ${req.method}`)
  
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    })
  }

  try {
    // Get authorization header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Missing or invalid authorization header' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Initialize Supabase client to verify user
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: authHeader
        }
      }
    })

    // Verify the user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    console.log(`Authenticated user: ${user.email}`)

    // Parse request body
    const { emailType, recipientEmail, recipientName, templateParams }: EmailRequest = await req.json()

    // Validate required fields
    if (!emailType || !recipientEmail || !recipientName) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: emailType, recipientEmail, recipientName' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Get Mailtrap API key from environment
    const mailtrapApiKey = Deno.env.get('MAILTRAP_API_KEY')
    if (!mailtrapApiKey) {
      console.error('MAILTRAP_API_KEY not found in environment variables')
      return new Response(
        JSON.stringify({ error: 'Email service configuration missing' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Get email template
    const template = EMAIL_TEMPLATES[emailType]
    if (!template) {
      return new Response(
        JSON.stringify({ error: `Unsupported email type: ${emailType}` }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    console.log(`Sending ${emailType} email to ${recipientEmail}`)

    // Generate HTML content with template parameters
    const htmlContent = template.getHtml({
      firstName: recipientName.split(' ')[0],
      ...templateParams
    })

    // Prepare Mailtrap API request
    const mailtrapPayload = {
      from: {
        email: "noreply@flakeservices.com",
        name: "Flakeservices"
      },
      to: [
        {
          email: recipientEmail,
          name: recipientName
        }
      ],
      subject: template.subject,
      html: htmlContent,
      category: emailType
    }

    console.log('Mailtrap payload:', JSON.stringify(mailtrapPayload, null, 2))

    // Send email via Mailtrap API
    const mailtrapResponse = await fetch('https://send.api.mailtrap.io/api/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${mailtrapApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(mailtrapPayload)
    })

    const mailtrapResult = await mailtrapResponse.json()
    console.log('Mailtrap API response:', mailtrapResult)

    if (!mailtrapResponse.ok) {
      console.error('Mailtrap API error:', mailtrapResult)
      return new Response(
        JSON.stringify({ 
          error: 'Failed to send email',
          details: mailtrapResult 
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    console.log(`Email sent successfully! Message ID: ${mailtrapResult.message_id}`)

    return new Response(
      JSON.stringify({ 
        success: true,
        messageId: mailtrapResult.message_id,
        message: `${emailType} email sent successfully to ${recipientEmail}`
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('=== EMAIL SENDING ERROR ===')
    console.error('Error details:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Email sending failed',
        details: error.message 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})