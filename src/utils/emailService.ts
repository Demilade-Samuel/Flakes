// Email service functions using backend API
// Calls the send-email edge function instead of Mailtrap directly

/**
 * Send welcome email to new users
 */
export async function sendWelcomeEmail(user: { email: string; firstName: string; lastName?: string }) {
  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl) {
      throw new Error('Supabase URL not configured');
    }

    const response = await fetch(`${supabaseUrl}/functions/v1/send-email`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "welcome",
        user: {
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName
        }
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to send welcome email');
    }

    const result = await response.json();
    console.log("Welcome email sent:", result);
    return response;
  } catch (error) {
    console.error("Error sending welcome email:", error);
    throw error;
  }
}

/**
 * Send booking confirmation email
 */
export async function sendBookingEmail(
  user: { email: string; firstName: string; lastName?: string }, 
  booking: { 
    serviceType: string; 
    date: string; 
    time: string; 
    price: string;
    id: string;
  }
) {
  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl) {
      throw new Error('Supabase URL not configured');
    }

    const response = await fetch(`${supabaseUrl}/functions/v1/send-email`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "booking",
        user: {
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName
        },
        booking: {
          serviceType: booking.serviceType,
          date: booking.date,
          time: booking.time,
          price: booking.price,
          id: booking.id
        }
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to send booking email');
    }

    const result = await response.json();
    console.log("Booking email sent:", result);
    return response;
  } catch (error) {
    console.error("Error sending booking email:", error);
    throw error;
  }
}

/**
 * Send reschedule confirmation email
 */
export async function sendRescheduleEmail(
  user: { email: string; firstName: string; lastName?: string }, 
  booking: { 
    serviceType: string; 
    date: string; 
    time: string; 
    price: string;
    id: string;
  },
  oldDate: string,
  oldTime: string
) {
  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl) {
      throw new Error('Supabase URL not configured');
    }

    const response = await fetch(`${supabaseUrl}/functions/v1/send-email`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "reschedule",
        user: {
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName
        },
        booking: {
          serviceType: booking.serviceType,
          date: booking.date,
          time: booking.time,
          price: booking.price,
          id: booking.id
        },
        oldDate: oldDate,
        oldTime: oldTime
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to send reschedule email');
    }

    const result = await response.json();
    console.log("Reschedule email sent:", result);
    return response;
  } catch (error) {
    console.error("Error sending reschedule email:", error);
    throw error;
  }
}

/**
 * Send cancellation confirmation email
 */
export async function sendCancelEmail(
  user: { email: string; firstName: string; lastName?: string }, 
  booking: { 
    serviceType: string; 
    date: string; 
    time: string; 
    price: string;
    id: string;
  }
) {
  try {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl) {
      throw new Error('Supabase URL not configured');
    }

    const response = await fetch(`${supabaseUrl}/functions/v1/send-email`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "cancel",
        user: {
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName
        },
        booking: {
          serviceType: booking.serviceType,
          date: booking.date,
          time: booking.time,
          price: booking.price,
          id: booking.id
        }
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to send cancel email');
    }

    const result = await response.json();
    console.log("Cancel email sent:", result);
    return response;
  } catch (error) {
    console.error("Error sending cancel email:", error);
    throw error;
  }
}