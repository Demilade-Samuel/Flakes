import React, { useEffect, useState } from 'react';
import { CheckCircle, Calendar, Mail, ArrowLeft, Home } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const PaymentSuccess: React.FC = () => {
  const { user, refreshAdminData, fetchAvailableSlots } = useUser();
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    // Get session ID from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const sessionIdParam = urlParams.get('session_id');
    setSessionId(sessionIdParam);

    // Force refresh all data after successful payment
    const refreshData = async () => {
      try {
        console.log('PaymentSuccess: Refreshing all data after payment');
        
        // Refresh available slots first
        await fetchAvailableSlots();
        
        // If user is admin, refresh admin data
        if (user?.isAdmin) {
          await refreshAdminData();
        }
        
        // Force reload user bookings by triggering a context refresh
        window.dispatchEvent(new CustomEvent('forceBookingsRefresh'));
        
        console.log('PaymentSuccess: Data refresh completed');
      } catch (error) {
        console.error('PaymentSuccess: Error refreshing data:', error);
      }
    };

    // Delay the refresh to ensure webhook has processed
    const timeoutId = setTimeout(refreshData, 2000);
    
    return () => clearTimeout(timeoutId);
  }, [user, refreshAdminData, fetchAvailableSlots]);

  const handleGoHome = () => {
    window.location.href = '/';
  };

  const handleViewBookings = () => {
    // Navigate to home page with bookings tab parameter
    const url = new URL(window.location.origin);
    url.searchParams.set('tab', 'bookings');
    window.location.href = url.toString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-lime-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
        {/* Success Icon */}
        <div className="mb-6">
          <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
          <p className="text-gray-600">Your French class has been scheduled successfully.</p>
        </div>

        {/* Session Info */}
        {sessionId && (
          <div className="bg-green-50 p-4 rounded-lg mb-6 border border-green-200">
            <p className="text-green-800 text-sm">
              <strong>Transaction ID:</strong> {sessionId.slice(-8)}
            </p>
          </div>
        )}

        {/* Next Steps */}
        <div className="bg-blue-50 p-6 rounded-lg mb-6 border border-blue-200">
          <h3 className="font-bold text-blue-800 mb-3">What's Next?</h3>
          <div className="space-y-2 text-blue-700 text-sm">
            <div className="flex items-center">
              <Mail className="h-4 w-4 mr-2" />
              <span>Confirmation email sent with class details</span>
            </div>
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2" />
              <span>Zoom link will be provided 24 hours before class</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleViewBookings}
            className="w-full bg-lime-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105"
          >
            View My Sessions
          </button>
          
          <button
            onClick={handleGoHome}
            className="w-full bg-gray-500 text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-600 transition-colors flex items-center justify-center"
          >
            <Home className="h-4 w-4 mr-2" />
            Back to Home
          </button>
        </div>

        {/* Support Info */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Questions? Contact us at{' '}
            <a 
              href="mailto:flakehubservices@gmail.com" 
              className="text-lime-600 hover:text-lime-700 underline"
            >
               reachout@flakeservices.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;