import React, { useState, useEffect } from 'react';
import { X, User, Calendar, Edit2, Save, X as Cancel, Clock, RotateCcw, BookOpen } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import { useAsyncOperation } from '../hooks/useAsyncOperation';
import RescheduleModal from './RescheduleModal';
import CancelModal from './CancelModal';

interface UserDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenServiceSelection: () => void;
  initialTab?: 'profile' | 'bookings';
}

const UserDashboard: React.FC<UserDashboardProps> = ({ isOpen, onClose, onOpenServiceSelection, initialTab = 'profile' }) => {
  try {
    console.log('UserDashboard: Component rendering started');
    
    const userContext = useUser();
    console.log('UserDashboard: User context loaded:', userContext);
    
    const { user, bookings, signOut, updateProfile } = userContext;
    console.log('UserDashboard: Destructured context values:', { user, bookings: bookings?.length });
    
    const [activeTab, setActiveTab] = useState<'profile' | 'bookings'>(initialTab);
    const [isEditing, setIsEditing] = useState(false);
    const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState<any>(null);
    const [editData, setEditData] = useState({
      firstName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      city: '',
      province: '',
      country: ''
    });

    console.log('UserDashboard: State initialized');

    // Helper function to safely convert time
    const convertTo24Hour = (time12h: string): string => {
      try {
        if (!time12h || typeof time12h !== 'string') {
          console.log('convertTo24Hour: Invalid time input:', time12h);
          return '00:00:00';
        }
        
        const [time, modifier] = time12h.split(' ');
        if (!time || !modifier) {
          console.log('convertTo24Hour: Invalid time format parts:', { time, modifier, original: time12h });
          return '00:00:00';
        }
        
        let [hours, minutes] = time.split(':');
        if (!hours || !minutes) {
          console.log('convertTo24Hour: Invalid hours/minutes:', { hours, minutes, original: time12h });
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
        console.error('convertTo24Hour: Error converting time:', error, 'Input:', time12h);
        return '00:00:00';
      }
    };

    // Helper function to safely check if cancellation is allowed
    const canCancelSession = (booking: any): boolean => {
      try {
        console.log('canCancelSession: Checking booking:', booking);
        
        if (!booking || typeof booking !== 'object') {
          console.log('canCancelSession: Invalid booking object');
          return false;
        }
        
        if (!booking.date || !booking.time || typeof booking.date !== 'string' || typeof booking.time !== 'string') {
          console.log('canCancelSession: Invalid booking date/time:', { date: booking.date, time: booking.time });
          return false;
        }
        
        const sessionDateTime = new Date(`${booking.date}T${convertTo24Hour(booking.time)}`);
        
        // Check if the date is valid
        if (isNaN(sessionDateTime.getTime())) {
          console.error('canCancelSession: Invalid date/time for booking:', booking);
          return false;
        }
        
        const now = new Date();
        const diffInMs = sessionDateTime.getTime() - now.getTime();
        const diffInHours = diffInMs / (1000 * 60 * 60);
        
        console.log('canCancelSession: Time difference in hours:', diffInHours);
        return diffInHours >= 2;
      } catch (error) {
        console.error('canCancelSession: Error checking cancellation eligibility:', error);
        return false;
      }
    };

    // Helper function to safely format booking dates
    const formatBookingDate = (dateString: string): string => {
      try {
        if (!dateString || typeof dateString !== 'string') {
          console.log('formatBookingDate: Invalid date string:', dateString);
          return 'Unknown';
        }
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
          console.log('formatBookingDate: Invalid date object from:', dateString);
          return 'Invalid Date';
        }
        return date.toLocaleDateString();
      } catch (error) {
        console.error('formatBookingDate: Error formatting date:', error);
        return 'Unknown';
      }
    };

    // Update edit data when user changes
    useEffect(() => {
      try {
        console.log('UserDashboard: useEffect for user data triggered');
        if (user && typeof user === 'object') {
          console.log('UserDashboard: Setting edit data from user:', user);
          setEditData({
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            phoneNumber: user.phoneNumber || '',
            email: user.email || '',
            city: user.city || '',
            province: user.province || '',
            country: user.country || ''
          });
        }
      } catch (error) {
        console.error('UserDashboard: Error in user useEffect:', error);
      }
    }, [user]);

    // Update active tab when initialTab prop changes
    useEffect(() => {
      try {
        console.log('UserDashboard: Setting active tab to:', initialTab);
        setActiveTab(initialTab);
      } catch (error) {
        console.error('UserDashboard: Error setting active tab:', error);
      }
    }, [initialTab]);

    // Add refresh button functionality
    const handleRefreshBookings = async () => {
      try {
        console.log('UserDashboard: Manual refresh triggered');
        window.dispatchEvent(new CustomEvent('forceBookingsRefresh'));
      } catch (error) {
        console.error('UserDashboard: Error refreshing bookings:', error);
      }
    };
    // Initialize sign out operation
    const signOutOperation = useAsyncOperation(async () => {
      console.log('signOutOperation: Starting sign out');
      await signOut();
      console.log('signOutOperation: Sign out completed');
      return true;
    }, { timeout: 10000 });

    const handleSaveProfile = async () => {
      try {
        console.log('handleSaveProfile: Starting profile save');
        if (!user) {
          console.error('handleSaveProfile: No user available for profile update');
          return;
        }

        const result = await updateProfile(editData);
        if (result && result.success) {
          setIsEditing(false);
          console.log('handleSaveProfile: Profile saved successfully');
        } else {
          const errorMessage = result?.error || 'Unknown error occurred';
          console.error('handleSaveProfile: Profile update failed:', errorMessage);
          alert(`Profile update failed: ${errorMessage}`);
        }
      } catch (error) {
        console.error('handleSaveProfile: Error saving profile:', error);
        alert('Failed to save profile. Please try again.');
      }
    };

    const handleCancelEdit = () => {
      try {
        console.log('handleCancelEdit: Cancelling edit mode');
        if (user) {
          setEditData({
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            phoneNumber: user.phoneNumber || '',
            email: user.email || '',
            city: user.city || '',
            province: user.province || '',
            country: user.country || ''
          });
        }
        setIsEditing(false);
      } catch (error) {
        console.error('handleCancelEdit: Error cancelling edit:', error);
        setIsEditing(false);
      }
    };

    const handleSignOut = async () => {
      try {
        // Prevent any event bubbling
        if (event) {
          event.preventDefault();
          event.stopPropagation();
        }
        
        console.log('handleSignOut: Starting sign out process');
        
        const result = await signOutOperation.run();
        
        console.log('handleSignOut: Sign out result:', result);
        
        if (result) {
          // Close modal immediately after successful sign out
          console.log('handleSignOut: Closing dashboard');
          onClose();
        }
      } catch (error) {
        console.error('handleSignOut: Error signing out:', error);
        // Close modal even on error to prevent stuck state
        console.log('handleSignOut: Closing dashboard due to error');
        onClose();
      }
    };

    const handleBookClass = () => {
      try {
        console.log('handleBookClass: Opening service selection');
        onClose(); // Close the dashboard first
        onOpenServiceSelection(); // Then open the service selection modal
      } catch (error) {
        console.error('handleBookClass: Error opening service selection:', error);
      }
    };

    const getStatusColor = (status: string) => {
      try {
        if (!status || typeof status !== 'string') {
          console.log('getStatusColor: Invalid status:', status);
          return 'bg-gray-100 text-gray-800';
        }
        
        switch (status.toLowerCase()) {
          case 'upcoming': return 'bg-blue-100 text-blue-800';
          case 'completed': return 'bg-green-100 text-green-800';
          case 'cancelled': return 'bg-red-100 text-red-800';
          default: return 'bg-gray-100 text-gray-800';
        }
      } catch (error) {
        console.error('getStatusColor: Error getting status color:', error);
        return 'bg-gray-100 text-gray-800';
      }
    };

    const getServiceTitle = (serviceType: string) => {
      try {
        if (!serviceType || typeof serviceType !== 'string') {
          console.log('getServiceTitle: Invalid serviceType:', serviceType);
          return 'French Class';
        }
        
        switch (serviceType.toLowerCase()) {
          case 'individual': return 'Individual French Class';
          case 'group': return 'Group French Class';
          case 'exam': return 'French Exam Preparation';
          case 'corporate': return 'Corporate Training';
          default: 
            console.log('getServiceTitle: Unknown serviceType:', serviceType);
            return 'French Class';
        }
      } catch (error) {
        console.error('getServiceTitle: Error getting service title:', error);
        return 'French Class';
      }
    };

    const handleReschedule = (booking: any) => {
      try {
        console.log('handleReschedule: Starting reschedule for booking:', booking);
        
        if (!booking || !booking.id || typeof booking.id !== 'string') {
          console.error('handleReschedule: Invalid booking data:', booking);
          alert('Invalid booking data. Please refresh the page and try again.');
          return;
        }
        
        setSelectedBooking(booking);
        setIsRescheduleModalOpen(true);
        console.log('handleReschedule: Reschedule modal opened');
      } catch (error) {
        console.error('handleReschedule: Error opening reschedule modal:', error);
        alert('Error opening reschedule dialog. Please try again.');
      }
    };

    const handleCancel = (booking: any) => {
      try {
        console.log('handleCancel: Starting cancel for booking:', booking);
        
        if (!booking || !booking.id || typeof booking.id !== 'string') {
          console.error('handleCancel: Invalid booking data:', booking);
          alert('Invalid booking data. Please refresh the page and try again.');
          return;
        }
        
        setSelectedBooking(booking);
        setIsCancelModalOpen(true);
        console.log('handleCancel: Cancel modal opened');
      } catch (error) {
        console.error('handleCancel: Error opening cancel modal:', error);
        alert('Error opening cancel dialog. Please try again.');
      }
    };

    // Early return if modal is not open or user is not available
    if (!isOpen) {
      console.log('UserDashboard: Modal not open, returning null');
      return null;
    }
    
    if (!user) {
      console.log('UserDashboard: No user available, returning null');
      return null;
    }

    console.log('UserDashboard: About to render dashboard');

    // Safely process bookings
    let safeBookings: any[] = [];
    try {
      if (Array.isArray(bookings)) {
        safeBookings = bookings.filter(booking => {
          try {
            return booking && 
                   typeof booking === 'object' && 
                   booking.id && 
                   typeof booking.id === 'string' &&
                   booking.id.length > 0;
          } catch (error) {
            console.error('Error filtering booking:', error, booking);
            return false;
          }
        });
        console.log('UserDashboard: Safe bookings count:', safeBookings.length);
      } else {
        console.log('UserDashboard: Bookings is not an array:', typeof bookings);
        safeBookings = [];
      }
    } catch (error) {
      console.error('UserDashboard: Error processing bookings:', error);
      safeBookings = [];
    }

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-lime-500 to-lime-600 p-6 rounded-t-2xl">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Welcome, {user?.firstName || 'User'}!
                </h2>
                <p className="text-lime-100">Manage your account and view your learning progress</p>
              </div>
              <button
                onClick={handleSignOut}
                disabled={signOutOperation.loading}
                className="bg-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {signOutOperation.loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Signing Out...
                  </div>
                ) : (
                  'Sign Out'
                )}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                  activeTab === 'profile'
                    ? 'text-lime-600 border-b-2 border-lime-600 bg-lime-50'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <User className="inline h-5 w-5 mr-2" />
                Profile
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
                  activeTab === 'bookings'
                    ? 'text-lime-600 border-b-2 border-lime-600 bg-lime-50'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Calendar className="inline h-5 w-5 mr-2" />
                My Sessions ({safeBookings.length})
              </button>
            </div>
          </div>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Profile Information</h3>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center bg-lime-500 text-white px-4 py-2 rounded-lg hover:bg-lime-600 transition-colors"
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit Profile
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={handleSaveProfile}
                      className="flex items-center bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="flex items-center bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      <Cancel className="h-4 w-4 mr-2" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* First Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.firstName}
                      onChange={(e) => setEditData({...editData, firstName: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                    />
                  ) : (
                    <p className="px-4 py-3 bg-gray-50 rounded-lg">{user?.firstName || 'Not provided'}</p>
                  )}
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.lastName}
                      onChange={(e) => setEditData({...editData, lastName: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                    />
                  ) : (
                    <p className="px-4 py-3 bg-gray-50 rounded-lg">{user?.lastName || 'Not provided'}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={editData.email}
                      onChange={(e) => setEditData({...editData, email: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                    />
                  ) : (
                    <p className="px-4 py-3 bg-gray-50 rounded-lg">{user?.email || 'Not provided'}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={editData.phoneNumber}
                      onChange={(e) => setEditData({...editData, phoneNumber: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                    />
                  ) : (
                    <p className="px-4 py-3 bg-gray-50 rounded-lg">{user?.phoneNumber || 'Not provided'}</p>
                  )}
                </div>

                {/* City */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.city}
                      onChange={(e) => setEditData({...editData, city: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                    />
                  ) : (
                    <p className="px-4 py-3 bg-gray-50 rounded-lg">{user?.city || 'Not provided'}</p>
                  )}
                </div>

                {/* Province */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Province/State</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.province}
                      onChange={(e) => setEditData({...editData, province: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                    />
                  ) : (
                    <p className="px-4 py-3 bg-gray-50 rounded-lg">{user?.province || 'Not provided'}</p>
                  )}
                </div>

                {/* Country */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.country}
                      onChange={(e) => setEditData({...editData, country: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                    />
                  ) : (
                    <p className="px-4 py-3 bg-gray-50 rounded-lg">{user?.country || 'Not provided'}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">My Sessions</h3>
                <div className="flex space-x-3">
                  <button
                    onClick={handleRefreshBookings}
                    className="flex items-center bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors font-medium"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Refresh
                  </button>
                  <button
                    onClick={handleBookClass}
                    className="flex items-center bg-lime-500 text-white px-4 py-2 rounded-lg hover:bg-lime-600 transition-colors font-medium"
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    Schedule a Class
                  </button>
                </div>
              </div>
              
              {safeBookings.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No sessions yet</h4>
                  <p className="text-gray-500 mb-6">Schedule your first French class to get started!</p>
                  <button
                    onClick={handleBookClass}
                    className="bg-lime-500 text-white font-bold px-6 py-3 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105"
                  >
                    <BookOpen className="inline h-5 w-5 mr-2" />
                    Schedule Your First Class
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {safeBookings.map((booking) => {
                    try {
                      // Enhanced validation for booking data
                      if (!booking || !booking.id || typeof booking !== 'object') {
                        console.warn('Invalid booking data in map:', booking);
                        return null;
                      }
                      
                      console.log('UserDashboard: Rendering booking:', booking.id);
                      
                      return (
                        <div key={booking.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-lg font-semibold text-gray-900">
                              {getServiceTitle(booking?.serviceType || 'individual')}
                            </h4>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking?.status || 'upcoming')}`}>
                              {((booking?.status || 'upcoming').charAt(0).toUpperCase() + (booking?.status || 'upcoming').slice(1))}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                            <div>
                              <span className="font-medium">Date:</span> {booking?.date || 'Not available'}
                            </div>
                            <div>
                              <span className="font-medium">Time:</span> {booking?.time || 'Not available'}
                            </div>
                            <div>
                              <span className="font-medium">Price:</span> {booking?.price || 'Not available'}
                            </div>
                          </div>
                          
                          {/* Action Buttons - Only show for upcoming sessions */}
                          {(booking?.status || 'upcoming') === 'upcoming' && (
                            <div className="flex flex-col sm:flex-row gap-3 mt-4">
                              <button
                                onClick={() => handleReschedule(booking)}
                                className="flex items-center justify-center bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                              >
                                <RotateCcw className="h-4 w-4 mr-2" />
                                Reschedule
                              </button>
                              
                              <button
                                onClick={() => handleCancel(booking)}
                                disabled={!canCancelSession(booking)}
                                className={`flex items-center justify-center px-4 py-2 rounded-lg transition-colors ${
                                  canCancelSession(booking)
                                    ? 'bg-red-500 text-white hover:bg-red-600'
                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                }`}
                                title={!canCancelSession(booking) ? 'Cancellation not permitted within 2 hours of session. Please reschedule.' : ''}
                              >
                                <X className="h-4 w-4 mr-2" />
                                Cancel Session
                              </button>
                            </div>
                          )}
                          
                          <div className="mt-4 text-xs text-gray-500">
                            Session booked on: {formatBookingDate(booking?.createdAt || '')}
                          </div>
                        </div>
                      );
                    } catch (error) {
                      console.error('UserDashboard: Error rendering booking:', error, booking);
                      return (
                        <div key={booking?.id || Math.random()} className="bg-red-50 rounded-lg p-4 border border-red-200">
                          <p className="text-red-800">Error displaying booking. Please refresh the page.</p>
                        </div>
                      );
                    }
                  }).filter(Boolean)}
                </div>
              )}
            </div>
          )}

          {/* Modals */}
          <RescheduleModal 
            isOpen={isRescheduleModalOpen}
            onClose={() => {
              setIsRescheduleModalOpen(false);
              setSelectedBooking(null);
            }}
            booking={selectedBooking}
          />
          
          <CancelModal 
            isOpen={isCancelModalOpen}
            onClose={() => {
              setIsCancelModalOpen(false);
              setSelectedBooking(null);
            }}
            booking={selectedBooking}
          />
        </div>
      </div>
    );
  } catch (error) {
    console.error('UserDashboard: Critical error in component:', error);
    
    // Return a safe error state instead of crashing
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
          <div className="text-red-500 mb-4">
            <X className="h-16 w-16 mx-auto" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-4">Dashboard Error</h3>
          <p className="text-gray-600 mb-6">
            There was an error loading your dashboard. Please try refreshing the page.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-lime-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-lime-600 transition-colors"
            >
              Refresh Page
            </button>
            <button
              onClick={onClose}
              className="w-full bg-gray-500 text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Close
            </button>
          </div>
          <div className="mt-4 text-xs text-gray-500">
            Error details logged to console
          </div>
        </div>
      </div>
    );
  }
};

export default UserDashboard;