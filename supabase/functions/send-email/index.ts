/*
  # Send Email Edge Function

  1. Email Sending Service
    - Handles transactional email sending via Brevo API
    - Supports different email types (booking confirmation, cancellation, reschedule)
    - Uses secure API key from environment variables

  2. Security
    - Validates user authentication before sending emails
    - Uses BREVO_API_KEY from Supabase secrets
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

// Template IDs for different email types (you'll need to update these with your actual Brevo template IDs)
const EMAIL_TEMPLATES = {
  booking_confirmation: 1, // Replace with your actual Brevo template ID
  booking_cancelled: 2,    // Replace with your actual Brevo template ID
  booking_rescheduled: 3,  // Replace with your actual Brevo template ID
  welcome: 4               // Replace with your actual Brevo template ID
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

    // Get Brevo API key from environment
    const brevoApiKey = Deno.env.get('BREVO_API_KEY')
    if (!brevoApiKey) {
      console.error('BREVO_API_KEY not found in environment variables')
      return new Response(
        JSON.stringify({ error: 'Email service configuration missing' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Get template ID for the email type
    const templateId = EMAIL_TEMPLATES[emailType]
    if (!templateId) {
      return new Response(
        JSON.stringify({ error: `Unsupported email type: ${emailType}` }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    console.log(`Sending ${emailType} email to ${recipientEmail} using template ${templateId}`)

    // Prepare Brevo API request
    const brevoPayload = {
      to: [
        {
          email: recipientEmail,
          name: recipientName
        }
      ],
      templateId: templateId,
      params: {
        firstName: recipientName.split(' ')[0], // Extract first name
        ...templateParams
      }
    }

    console.log('Brevo payload:', JSON.stringify(brevoPayload, null, 2))

    // Send email via Brevo API
    const brevoResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'api-key': brevoApiKey
      },
      body: JSON.stringify(brevoPayload)
    })

    const brevoResult = await brevoResponse.json()
    console.log('Brevo API response:', brevoResult)

    if (!brevoResponse.ok) {
      console.error('Brevo API error:', brevoResult)
      return new Response(
        JSON.stringify({ 
          error: 'Failed to send email',
          details: brevoResult 
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    console.log(`Email sent successfully! Message ID: ${brevoResult.messageId}`)

    return new Response(
      JSON.stringify({ 
        success: true,
        messageId: brevoResult.messageId,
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