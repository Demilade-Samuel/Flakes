import React, { useState } from 'react';
import { X, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { useUser, Booking } from '../contexts/UserContext';
import { useAsyncOperation } from '../hooks/useAsyncOperation';

interface CancelModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
}

const CancelModal: React.FC<CancelModalProps> = ({ isOpen, onClose, booking }) => {
  const [isSuccess, setIsSuccess] = useState(false);
  const { cancelBooking } = useUser();

  // Initialize cancel booking operation
  const cancelBookingOperation = useAsyncOperation(async (bookingId: string) => {
    console.log('cancelBookingOperation: Starting cancellation');
    const result = await cancelBooking(bookingId);
    if (!result.success) {
      throw new Error(result.error || 'Cancellation failed');
    }
    console.log('cancelBookingOperation: Cancellation completed');
    return result;
  }, { timeout: 10000 });

  const getServiceTitle = (serviceType: string) => {
    if (!serviceType || typeof serviceType !== 'string') return 'French Class';
    switch (serviceType) {
      case 'individual': return 'Individual French Class';
      case 'group': return 'Group French Class';
      case 'exam': return 'French Exam Preparation';
      case 'corporate': return 'Corporate Training';
      default: return 'French Class';
    }
  };

  const getTimeUntilSession = () => {
    if (!booking?.date || !booking?.time) return { hours: 0, canCancel: false };
      if (!booking || !booking.date || !booking.time || typeof booking.date !== 'string' || typeof booking.time !== 'string') {
        console.log('Invalid booking data for cancellation check:', booking);
        return false;
      }
    try {
      const sessionDateTime = new Date(`${booking.date}T${convertTo24Hour(booking.time)}`);
      
      if (isNaN(sessionDateTime.getTime())) {
        return { hours: 0, canCancel: false };
      }
      
      const now = new Date();
      const diffInMs = sessionDateTime.getTime() - now.getTime();
      const diffInHours = diffInMs / (1000 * 60 * 60);
      
      return {
        hours: Math.max(0, diffInHours),
        canCancel: diffInHours >= 2
      };
    } catch (error) {
      console.error('Error calculating time until session:', error);
      return { hours: 0, canCancel: false };
    }
  };

  const convertTo24Hour = (time12h: string) => {
    if (!time12h || typeof time12h !== 'string') {
      console.log('Invalid time format for conversion:', time12h);
      return '00:00:00';
    }
    
    try {
      const [time, modifier] = time12h.split(' ');
      if (!time || !modifier) {
        console.log('Invalid time parts:', { time, modifier });
        return '00:00:00';
      }
      
      let [hours, minutes] = time.split(':');
      if (!hours || !minutes) {
        console.log('Invalid hours/minutes:', { hours, minutes });
        return '00:00:00';
      }
      
      if (hours === '12') {
        hours = '00';
      }
      if (modifier === 'PM') {
        hours = (parseInt(hours, 10) + 12).toString();
      }
      return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}:00`;
    } catch (error) {
      console.error('Error converting time:', error, 'Input:', time12h);
      return '00:00:00';
    }
  };

  const handleCancel = async () => {
    // Prevent any event bubbling
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    if (!booking?.id) return;

    const result = await cancelBookingOperation.run(booking.id);

    if (result) {
      setIsSuccess(true);
      
      // Force refresh all data after cancellation
      window.dispatchEvent(new CustomEvent('forceBookingsRefresh'));
      window.dispatchEvent(new CustomEvent('forceAdminRefresh'));
    }
  };

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  };

  if (!isOpen || !booking) return null;

  const { hours } = getTimeUntilSession();

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-red-500 to-red-600 p-6 rounded-t-2xl">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
          <h2 className="text-2xl font-bold text-white mb-2">Cancel Session</h2>
          <p className="text-red-100">{getServiceTitle(booking?.serviceType || 'individual')}</p>
        </div>

        {!isSuccess ? (
          <div className="p-6">
            {/* Session Info */}
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Session Details</h3>
              <p className="text-gray-600">Date: {booking?.date || 'Not available'}</p>
              <p className="text-gray-600">Time: {booking?.time || 'Not available'}</p>
              <p className="text-gray-600">Price: {booking?.price || 'Not available'}</p>
            </div>

            {/* Time Until Session */}
            <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-200">
              <div className="flex items-center mb-2">
                <Clock className="h-5 w-5 text-blue-600 mr-2" />
                <h4 className="font-medium text-blue-800">Time Until Session</h4>
              </div>
              <p className="text-blue-700">
                {hours >= 1 
                  ? `${Math.floor(hours)} hours and ${Math.floor((hours % 1) * 60)} minutes`
                  : hours > 0 
                    ? `${Math.floor(hours * 60)} minutes`
                    : 'Session time has passed'
                }
              </p>
            </div>

            {/* Cancellation Policy */}
            <div className="bg-green-50 border-green-200 p-4 rounded-lg mb-6 border">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-green-600 mt-0.5 mr-3" />
                <div>
                  <h4 className="font-medium text-green-800 mb-2">
                    Cancellation Policy
                  </h4>
                  <p className="text-sm text-green-700">
                    You can cancel and receive a full refund if done 2+ hours before the scheduled time. 
                    Cancellations within 2 hours are not permitted; please reschedule instead.
                  </p>
                  
                  <div className="mt-3 p-3 bg-green-100 rounded-lg">
                    <p className="text-green-800 font-medium text-sm">
                      ✓ You are eligible for a full refund since you're cancelling more than 2 hours in advance.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Warning */}
            <div className="bg-red-50 p-4 rounded-lg mb-6 border border-red-200">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 mr-3" />
                <div>
                  <h4 className="font-medium text-red-800 mb-1">Confirm Cancellation</h4>
                  <p className="text-red-700 text-sm">
                    This action cannot be undone. Are you sure you want to cancel this session?
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleCancel}
                disabled={cancelBookingOperation.loading}
                className="w-full bg-red-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-red-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {cancelBookingOperation.loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Cancelling...
                  </div>
                ) : (
                  'Confirm Cancellation & Refund'
                )}
              </button>
              
              <button
                onClick={handleClose}
                className="w-full bg-gray-500 text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Keep Session
              </button>
            </div>
          </div>
        ) : (
          /* Success Screen */
          <div className="p-6 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Session Cancelled</h3>
            
            <div className="bg-green-50 p-6 rounded-lg mb-6">
              <h4 className="font-bold text-green-800 mb-4">Cancellation Confirmed</h4>
              <div className="space-y-2 text-green-700">
                <p><strong>Session:</strong> {getServiceTitle(booking?.serviceType || 'individual')}</p>
                <p><strong>Original Date:</strong> {booking?.date || 'Not available'}</p>
                <p><strong>Original Time:</strong> {booking?.time || 'Not available'}</p>
                <p><strong>Refund:</strong> Full refund will be processed within 3-5 business days</p>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              A confirmation email has been sent. Your refund will be processed within 3-5 business days.
            </p>

            <button
              onClick={handleClose}
              className="w-full bg-green-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-green-600 transition-all duration-300 transform hover:scale-105"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CancelModal;