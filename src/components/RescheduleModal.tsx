import React, { useState, useCallback } from 'react';
import { X, Calendar, Clock, CheckCircle } from 'lucide-react';
import { useUser, Booking } from '../contexts/UserContext';
import { useAsyncOperation } from '../hooks/useAsyncOperation';
import { serviceDetails, ServiceType, generateUniversalStartTimes } from '../utils/bookingUtils';
import { supabase } from '../lib/supabase';

interface RescheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
}

const RescheduleModal: React.FC<RescheduleModalProps> = ({ isOpen, onClose, booking }) => { // Keep booking prop
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const { updateBooking, availableSlots, fetchAvailableSlots } = useUser();

  // Fetch available slots when date changes
  React.useEffect(() => {
    if (newDate && booking) {
      fetchAvailableSlots(); // Fetch all slots when date changes
    }
  }, [newDate, booking, fetchAvailableSlots]);

  // Get filtered time slots for the current service type and date
  const getFilteredTimeSlots = useCallback(() => {
    if (!booking || !newDate) return [];

    // Get universal start times
    const universalStartTimes = generateUniversalStartTimes();
    
    // Filter to only show available slots for the selected date
    const relevantSlots = availableSlots.filter(slot => 
      slot.date === newDate && 
      slot.is_available
    );

    // Return only the universal start times that are available
    return universalStartTimes.filter(time => 
      relevantSlots.some(slot => slot.time === time)
    );
  }, [booking, newDate, availableSlots]);

  const filteredTimeSlots = getFilteredTimeSlots();

  // Initialize update booking operation
  const updateBookingOperation = useAsyncOperation(async (bookingId: string, updateData: any) => {
    console.log('updateBookingOperation: Starting reschedule');
    const result = await updateBooking(bookingId, updateData);
    if (!result.success) {
      throw new Error(result.error || 'Failed to reschedule booking');
    }
    return result;
  });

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

  const handleReschedule = async () => {
    // Prevent any event bubbling
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    if (!booking?.id || !newDate || !newTime) return;

    try {
      console.log('=== STARTING RESCHEDULE PROCESS ===');
      console.log('Original booking:', { date: booking.date, time: booking.time });
      console.log('New booking:', { date: newDate, time: newTime });
      
      // Step 1: Make the original slot available again
      console.log('Step 1: Making original slot available...');
      const { error: originalSlotError } = await supabase
        .from('available_slots')
        .update({ is_available: true })
        .eq('date', booking.date || '')
        .eq('time', booking.time || '');

      if (originalSlotError) {
        console.error('Error making original slot available:', originalSlotError);
        throw new Error('Failed to free up original time slot');
      }
      console.log('✅ Original slot made available');

      // Step 2: Mark the new slot as unavailable
      console.log('Step 2: Marking new slot unavailable...');
      const { error: newSlotError } = await supabase
        .from('available_slots')
        .update({ is_available: false })
        .eq('date', newDate)
        .eq('time', newTime);

      if (newSlotError) {
        console.error('Error marking new slot unavailable:', newSlotError);
        // Rollback: make original slot unavailable again
        await supabase
          .from('available_slots')
          .update({ is_available: false })
          .eq('date', booking.date || '')
          .eq('time', booking.time || '');
        throw new Error('Failed to reserve new time slot');
      }
      console.log('✅ New slot marked unavailable');

      // Step 3: Update the booking record
      console.log('Step 3: Updating booking record...');
      const result = await updateBookingOperation.run(booking.id, {
        date: newDate,
        time: newTime
      });

      if (result) {
        console.log('✅ Booking record updated successfully');
        
        // Step 4: Refresh all data to update the UI
        console.log('Step 4: Refreshing all data...');
        await fetchAvailableSlots();
        
        // Force refresh admin data if user is admin
        window.dispatchEvent(new CustomEvent('forceAdminRefresh'));
        
        // Force refresh user bookings
        window.dispatchEvent(new CustomEvent('forceBookingsRefresh'));
        
        console.log('=== RESCHEDULE PROCESS COMPLETED ===');
        setIsSuccess(true);
      } else {
        throw new Error('Failed to update booking record');
      }
    } catch (error) {
      console.error('Failed to reschedule:', error);
      // Show error to user
      alert(`Reschedule failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleClose = () => {
    setNewDate('');
    setNewTime('');
    setIsSuccess(false);
    onClose();
  };

  if (!isOpen || !booking) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-t-2xl">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
          <h2 className="text-2xl font-bold text-white mb-2">Reschedule Session</h2>
          <p className="text-blue-100">{getServiceTitle(booking?.serviceType || 'individual')}</p>
        </div>

        {!isSuccess ? (
          <div className="p-6">
            {/* Current Session Info */}
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Current Session</h3>
              <p className="text-gray-600">Date: {booking?.date || 'Not available'}</p>
              <p className="text-gray-600">Time: {booking?.time || 'Not available'}</p>
            </div>

            {/* Policy */}
            <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-2">Rescheduling Policy</h4>
              <p className="text-blue-700 text-sm">
                You can reschedule your session at any time. There are no restrictions on when you can reschedule.
              </p>
            </div>

            {/* New Date Selection */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <Calendar className="inline h-4 w-4 mr-1" />
                  Select New Date
                </label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <Clock className="inline h-4 w-4 mr-1" />
                  Select New Time (EST) - Duration: {booking?.serviceType && serviceDetails[booking.serviceType as ServiceType] ? serviceDetails[booking.serviceType as ServiceType].duration : '1 hr'}
                </label>
                {filteredTimeSlots.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">No time slots available</p>
                    <p className="text-gray-400 text-sm">Admin hasn't made any slots available for this date</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto">
                    {filteredTimeSlots.map(timeSlot => (
                      <button
                        key={timeSlot}
                        type="button"
                        onClick={() => setNewTime(timeSlot)}
                        className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                          newTime === timeSlot
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-green-300 bg-green-50 text-green-700 hover:border-blue-300 hover:bg-blue-50'
                        }`}
                      >
                        {timeSlot}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Service Duration Info */}
              {booking?.serviceType && serviceDetails[booking.serviceType as ServiceType] && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h4 className="font-medium text-blue-800 mb-2">Session Information</h4>
                  <div className="space-y-1 text-blue-700 text-sm">
                    <p><strong>Duration:</strong> {serviceDetails[booking.serviceType as ServiceType].duration}</p>
                    <p><strong>Time Zone:</strong> Eastern Standard Time (EST)</p>
                    <p><strong>Note:</strong> Once rescheduled, this time slot becomes unavailable for all class types</p>
                  </div>
                </div>
              )}

              <button
                onClick={handleReschedule}
                disabled={!newDate || !newTime || updateBookingOperation.loading}
                className="w-full bg-blue-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {updateBookingOperation.loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Rescheduling...
                  </div>
                ) : (
                  'Confirm Reschedule'
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Success Screen */
          <div className="p-6 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Session Rescheduled!</h3>
            
            <div className="bg-green-50 p-6 rounded-lg mb-6">
              <h4 className="font-bold text-green-800 mb-4">New Session Details</h4>
              <div className="space-y-2 text-green-700">
                <p><strong>Date:</strong> {newDate || 'Not available'}</p>
                <p><strong>Time:</strong> {newTime || 'Not available'}</p>
                <p><strong>Zoom Link:</strong> Will be sent via email</p>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              A confirmation email has been sent with your updated session details.
            </p>

            <button
              onClick={handleClose}
              className="w-full bg-blue-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RescheduleModal;