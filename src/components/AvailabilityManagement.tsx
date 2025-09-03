import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Trash2, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import { useAsyncOperation } from '../hooks/useAsyncOperation';
import { AvailableSlot } from '../lib/supabase';
import { generateSelectableStartTimes, serviceDetails, ServiceType, getCoveredTimes, canAccommodateSession } from '../utils/bookingUtils';

interface AvailabilityManagementProps {
  onClose: () => void;
}

const AvailabilityManagement: React.FC<AvailabilityManagementProps> = ({ onClose }) => {
  const { availableSlots, addAvailableSlot, deleteAvailableSession, fetchAvailableSlots, clearAllAvailableSlots } = useUser();
  const [selectedServiceType, setSelectedServiceType] = useState<ServiceType>('individual');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Available time options based on selected service type
  const availableTimes = generateSelectableStartTimes(selectedServiceType);

  const serviceTypes = [
    { value: 'individual' as ServiceType, label: serviceDetails.individual.title, color: 'lime' },
    { value: 'group' as ServiceType, label: serviceDetails.group.title, color: 'blue' },
    { value: 'exam' as ServiceType, label: serviceDetails.exam.title, color: 'yellow' }
  ];

  // Initialize async operations
  const addSlotOperation = useAsyncOperation(async (slotData: any) => {
    console.log('addSlotOperation: Adding slot');
    const result = await addAvailableSlot(slotData);
    if (!result.success) {
      throw new Error(result.error || 'Failed to add slot');
    }
    console.log('addSlotOperation: Slot added successfully');
    return result;
  }, { timeout: 10000 });

  const deleteSessionOperation = useAsyncOperation(async (serviceType: string, date: string, startTime: string) => {
    console.log('deleteSessionOperation: Deleting session');
    const result = await deleteAvailableSession(serviceType, date, startTime);
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete session');
    }
    console.log('deleteSessionOperation: Session deleted successfully');
    return result;
  }, { timeout: 10000 });

  const refreshSlotsOperation = useAsyncOperation(async () => {
    console.log('refreshSlotsOperation: Refreshing slots');
    await fetchAvailableSlots();
    console.log('refreshSlotsOperation: Slots refreshed successfully');
    return true;
  }, { timeout: 10000 });

  const clearAllSlotsOperation = useAsyncOperation(async () => {
    console.log('clearAllSlotsOperation: Clearing all slots');
    const result = await clearAllAvailableSlots();
    if (!result.success) {
      throw new Error(result.error || 'Failed to clear all slots');
    }
    console.log('clearAllSlotsOperation: All slots cleared successfully');
    return result;
  }, { timeout: 15000 });

  // Load slots on component mount
  useEffect(() => {
    refreshSlotsOperation.run();
  }, []);

  // Fetch slots when service type or date changes for filtered display
  useEffect(() => {
    if (selectedServiceType && selectedDate) {
      refreshSlotsOperation.run();
    }
  }, [selectedServiceType, selectedDate]);

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!selectedDate || !selectedTime) {
      setMessage({ type: 'error', text: 'Please select both date and time' });
      return;
    }

    // Skip time slot creation for corporate services
    if (selectedServiceType === 'corporate') {
      setMessage({ type: 'error', text: 'Corporate services do not use fixed time slots' });
      return;
    }

    const service = serviceDetails[selectedServiceType];
    const serviceDuration = service.durationMinutes;
    const bufferMinutes = service.bufferMinutes;
    
    // Get all 30-minute time blocks that this session would cover
    const coveredTimes = getCoveredTimes(selectedTime, serviceDuration, bufferMinutes);
    
    console.log(`Creating ${coveredTimes.length} time slots for ${selectedServiceType} session:`, coveredTimes);
    try {
      // Create all required time slots for this session
      let successCount = 0;
      let errorMessages: string[] = [];
      
      for (const timeSlot of coveredTimes) {
        try {
          const result = await addSlotOperation.run({
            service_type: selectedServiceType,
            date: selectedDate,
            time: timeSlot
          });
          
          if (result) {
            successCount++;
          }
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Unknown error';
          if (errorMsg.includes('already exists')) {
            errorMessages.push(`${timeSlot} already exists`);
          } else {
            errorMessages.push(`${timeSlot}: ${errorMsg}`);
          }
        }
      }

      if (successCount > 0) {
        if (errorMessages.length === 0) {
          setMessage({ 
            type: 'success', 
            text: `Session availability created successfully! Added ${successCount} time slots.` 
          });
        } else {
          setMessage({ 
            type: 'success', 
            text: `Partially successful: ${successCount} slots added. Some slots already existed: ${errorMessages.slice(0, 2).join(', ')}${errorMessages.length > 2 ? '...' : ''}` 
          });
        }
        setSelectedDate('');
        setSelectedTime('');
        // Refresh the slots list
        await refreshSlotsOperation.run();
      } else {
        setMessage({ 
          type: 'error', 
          text: `Failed to add session: ${errorMessages.slice(0, 2).join(', ')}${errorMessages.length > 2 ? '...' : ''}` 
        });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to add slot' });
    }
  };

  const handleDeleteSession = async (serviceType: string, date: string, startTime: string) => {
    console.log(`[DEBUG] handleDeleteSession called with raw parameters:`, { serviceType, date, startTime });
    
    // Validate date format
    if (!date || date.length < 10 || !date.includes('-')) {
      console.error(`[DEBUG] Invalid date format received: "${date}"`);
      setMessage({ type: 'error', text: `Invalid date format: "${date}". Expected YYYY-MM-DD format.` });
      return;
    }
    
    console.log(`handleDeleteSession called with: ${serviceType}, ${date}, ${startTime}`);
    
    if (!confirm(`Are you sure you want to delete the ${serviceType} session on ${date} at ${startTime}?`)) {
      return;
    }
    
    try {
      const result = await deleteSessionOperation.run(serviceType, date, startTime);
      if (result) {
        setMessage({ type: 'success', text: 'Session deleted successfully!' });
        console.log('Delete operation completed successfully');
        // Refresh the slots list to update the display
        await refreshSlotsOperation.run();
      } else {
        console.log('Delete operation returned false');
        setMessage({ type: 'error', text: 'Failed to delete session. Check console for details.' });
      }
    } catch (error) {
      console.error('Delete operation failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete session';
      setMessage({ type: 'error', text: errorMessage });
      console.error('[DEBUG] Full error object:', error);
    }
  };

  const handleClearAllSlots = async () => {
    if (!confirm('Are you sure you want to delete ALL available time slots? This action cannot be undone.')) {
      return;
    }

    try {
      const result = await clearAllSlotsOperation.run();
      if (result) {
        setMessage({ type: 'success', text: 'All available slots have been cleared successfully!' });
        setSelectedDate('');
        setSelectedTime('');
      }
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to clear all slots' });
    }
  };

  const getServiceColor = (serviceType: string) => {
    const service = serviceTypes.find(s => s.value === serviceType);
    switch (service?.color) {
      case 'lime': return 'bg-lime-100 text-lime-800 border-lime-200';
      case 'blue': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'yellow': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'gray': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getServiceLabel = (serviceType: string) => {
    return serviceTypes.find(s => s.value === serviceType)?.label || serviceType;
  };

  // Filter and group slots by the selected service type and date
  const filteredSlots = availableSlots.filter(slot => {
    const matchesServiceType = !selectedServiceType || slot.service_type === selectedServiceType;
    const matchesDate = !selectedDate || slot.date === selectedDate;
    return matchesServiceType && matchesDate;
  });

  // Get displayable session start times (only show start times of complete sessions)
  const getDisplayableSessionStarts = () => {
    const sessionStarts: { serviceType: string; date: string; startTime: string }[] = [];
    const processedSessions = new Set<string>();
    
    // Group slots by service type and date
    const groupedSlots = filteredSlots.reduce((groups: { [key: string]: AvailableSlot[] }, slot) => {
      const key = `${slot.service_type}-${slot.date}`;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(slot);
      return groups;
    }, {});

    // For each service type and date combination, find valid session start times
    Object.entries(groupedSlots).forEach(([key, slots]) => {
      const parts = key.split('-');
      const serviceType = parts[0];
      const date = parts.slice(1).join('-');
      const service = serviceDetails[serviceType as ServiceType];
      
      if (!service || serviceType === 'corporate') return;
      
      const serviceDuration = service.durationMinutes;
      const bufferMinutes = service.bufferMinutes;
      
      // Get all possible start times for this service type
      const possibleStartTimes = generateSelectableStartTimes(serviceType as ServiceType);
      
      // Check which start times have all required slots available
      possibleStartTimes.forEach(startTime => {
        const sessionKey = `${serviceType}-${date}-${startTime}`;
        if (processedSessions.has(sessionKey)) return;
        
        // Check if this start time can accommodate a full session
        if (canAccommodateSession(startTime, serviceDuration, bufferMinutes, slots)) {
          sessionStarts.push({ serviceType, date, startTime });
          processedSessions.add(sessionKey);
        }
      });
    });
    
    return sessionStarts;
  };

  const displayableSessionStarts = getDisplayableSessionStarts();

  // Group displayable sessions by date
  const groupedSessions = displayableSessionStarts.reduce((groups: { [key: string]: typeof displayableSessionStarts }, session) => {
    const date = session.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(session);
    return groups;
  }, {});

  const groupedSlots = filteredSlots.reduce((groups: { [key: string]: AvailableSlot[] }, slot) => {
    const date = slot.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(slot);
    return groups;
  }, {});

  // Sort dates
  const sortedDates = Object.keys(groupedSlots).sort();

  // Auto-hide message after 4s
  React.useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Calendar className="h-6 w-6 text-red-500 mr-2" />
          <h3 className="text-xl font-bold text-gray-900">Manage Availability</h3>
        </div>
        <button
          onClick={refreshSlotsOperation.run}
          disabled={refreshSlotsOperation.loading}
          className="flex items-center bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshSlotsOperation.loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
        <button
          onClick={handleClearAllSlots}
          disabled={clearAllSlotsOperation.loading}
          className="flex items-center bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
        >
          <Trash2 className={`h-4 w-4 mr-2 ${clearAllSlotsOperation.loading ? 'animate-spin' : ''}`} />
          {clearAllSlotsOperation.loading ? 'Clearing...' : 'Clear All Slots'}
        </button>
      </div>

      {/* Add New Slot Form */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <h4 className="text-lg font-semibold text-red-800 mb-4">Add New Available Slot</h4>
        
        <form onSubmit={handleAddSlot} className="space-y-4">
          {/* Service Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Service Type</label>
            <select
              value={selectedServiceType}
              onChange={(e) => setSelectedServiceType(e.target.value as any)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
            >
              {serviceTypes.map((service) => (
                <option key={service.value} value={service.value}>
                  {service.label}
                </option>
              ))}
            </select>
          </div>

          {/* Date Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="inline h-4 w-4 mr-1" />
              Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
              required
            />
          </div>

          {/* Time Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="inline h-4 w-4 mr-1" />
              Time (EST) - Duration: {serviceDetails[selectedServiceType].duration} + 30min buffer
            </label>
            {selectedServiceType === 'corporate' ? (
              <div className="text-center py-8 bg-gray-50 rounded-lg">
                <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">Corporate requests don't use fixed time slots</p>
                <p className="text-gray-400 text-sm">Corporate training is handled through custom requests</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-60 overflow-y-auto">
                {availableTimes.map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setSelectedTime(time)}
                    className={`p-2 text-sm rounded-lg border-2 transition-all duration-200 ${
                      selectedTime === time
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : 'border-gray-300 hover:border-red-300 hover:bg-red-50'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={addSlotOperation.loading || !selectedDate || (!selectedTime && selectedServiceType !== 'corporate')}
            className="w-full bg-red-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {addSlotOperation.loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Adding Slot...
              </div>
            ) : (
              <>
                <Plus className="inline h-4 w-4 mr-2" />
                Add Available Slot
              </>
            )}
          </button>
        </form>
      </div>

      {/* Existing Slots Display */}
      <div>
        <h4 className="text-lg font-semibold text-gray-900 mb-4">
          Current Available Slots 
          {selectedServiceType && selectedDate && (
            <span className="text-sm font-normal text-gray-600">
              {' '}for {serviceDetails[selectedServiceType].title} on {selectedDate}
            </span>
          )}
          {' '}({displayableSessionStarts.length} sessions)
        </h4>
        
        {refreshSlotsOperation.loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading slots...</p>
          </div>
        ) : Object.keys(groupedSessions).length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h5 className="text-lg font-medium text-gray-900 mb-2">
              {selectedServiceType && selectedDate 
                ? `No sessions for ${serviceDetails[selectedServiceType].title} on ${selectedDate}`
                : 'No available sessions'
              }
            </h5>
            <p className="text-gray-500">
              {selectedServiceType && selectedDate
                ? 'Select a different service type or date, or add sessions above.'
                : 'Add your first available session above to get started.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.keys(groupedSessions).sort().map((date) => (
              <div key={date} className="bg-gray-50 rounded-lg p-4">
                <h5 className="font-semibold text-gray-900 mb-3">
                  {new Date(date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })} ({date})
                </h5>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {groupedSessions[date]
                    .sort((a, b) => a.startTime.localeCompare(b.startTime))
                    .map((session) => (
                      <div
                        key={`${session.serviceType}-${session.date}-${session.startTime}`}
                        className="p-4 rounded-lg border-2 bg-green-100 border-green-300 text-green-800"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{session.startTime}</span>
                          <button
                            onClick={() => handleDeleteSession(session.serviceType, session.date, session.startTime)}
                            disabled={deleteSessionOperation.loading}
                            className="text-red-500 hover:text-red-700 transition-colors disabled:opacity-50"
                            title="Delete entire session"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-sm">{getServiceLabel(session.serviceType)}</p>
                        <p className="text-xs mt-1 text-green-700 font-medium">
                          ✓ Available Session
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Message Display */}
      {message && (
        <div className={`mt-4 p-4 rounded-lg flex items-center ${
          message.type === 'success' 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
          )}
          <span className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
            {message.text}
          </span>
        </div>
      )}

      <button
        onClick={onClose}
        className="w-full mt-6 bg-gray-500 text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-600 transition-colors"
      >
        Close
      </button>
    </div>
  );
};

export default AvailabilityManagement;