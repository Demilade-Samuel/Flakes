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
  const { user, bookings, signOut, updateProfile } = useUser();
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

  // Helper function to safely convert time
  const convertTo24Hour = (time12h: string): string => {
    try {
      if (!time12h || typeof time12h !== 'string') {
        console.log('Invalid time input for conversion:', time12h);
        return '00:00:00';
      }
      
      const [time, modifier] = time12h.split(' ');
      if (!time || !modifier) {
        console.log('Invalid time format parts:', { time, modifier, original: time12h });
        return '00:00:00';
      }
      
      let [hours, minutes] = time.split(':');
      if (!hours || !minutes) {
        console.log('Invalid hours/minutes:', { hours, minutes, original: time12h });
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

  // Helper function to safely check if cancellation is allowed
  const canCancelSession = (booking: any): boolean => {
    try {
      if (!booking || !booking.date || !booking.time || typeof booking.date !== 'string' || typeof booking.time !== 'string') {
        console.log('Invalid booking data for cancellation check:', booking);
        return false;
      }
      
      const sessionDateTime = new Date(`${booking.date}T${convertTo24Hour(booking.time)}`);
      
      // Check if the date is valid
      if (isNaN(sessionDateTime.getTime())) {
        console.error('Invalid date/time for booking:', booking);
        return false;
      }
      
      const now = new Date();
      const diffInMs = sessionDateTime.getTime() - now.getTime();
      const diffInHours = diffInMs / (1000 * 60 * 60);
      
      return diffInHours >= 2;
    } catch (error) {
      console.error('Error checking cancellation eligibility:', error);
      return false;
    }
  };

  // Helper function to safely format booking dates
  const formatBookingDate = (dateString: string): string => {
    try {
      if (!dateString || typeof dateString !== 'string') {
        console.log('Invalid date string for formatting:', dateString);
        return 'Unknown';
      }
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        console.log('Invalid date object created from:', dateString);
        return 'Invalid Date';
      }
      return date.toLocaleDateString();
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Unknown';
    }
  };

  // Update edit data when user changes
  useEffect(() => {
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
  }, [user]);

  // Update active tab when initialTab prop changes
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Initialize sign out operation
  const signOutOperation = useAsyncOperation(async () => {
    console.log('signOutOperation: Starting sign out');
    await signOut();
    console.log('signOutOperation: Sign out completed');
    return true;
  }, { timeout: 10000 });

  const handleSaveProfile = async () => {
    if (!user) {
      console.error('No user available for profile update');
      return;
    }

    try {
      const result = await updateProfile(editData);
      if (result && result.success) {
        setIsEditing(false);
      } else {
        const errorMessage = result?.error || 'Unknown error occurred';
        alert(`Profile update failed: ${errorMessage}`);
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile. Please try again.');
    }
  };

  const handleCancelEdit = () => {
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
  };

  const handleSignOut = async () => {
    // Prevent any event bubbling
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    console.log('handleSignOut: Starting sign out process');
    
    try {
      const result = await signOutOperation.run();
      
      console.log('handleSignOut: Sign out result:', result);
      
      if (result) {
        // Close modal immediately after successful sign out
        console.log('handleSignOut: Closing dashboard');
        onClose();
      }
    } catch (error) {
      console.error('Error signing out:', error);
      // Close modal even on error to prevent stuck state
      console.log('handleSignOut: Closing dashboard due to error');
      onClose();
    }
  };

  const handleBookClass = () => {
    onClose(); // Close the dashboard first
    onOpenServiceSelection(); // Then open the service selection modal
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getServiceTitle = (serviceType: string) => {
    if (!serviceType || typeof serviceType !== 'string') {
      console.log('Invalid serviceType for title:', serviceType);
      return 'French Class';
    }
    if (!serviceType || typeof serviceType !== 'string') return 'French Class';
    switch (serviceType) {
      case 'individual': return 'Individual French Class';
      case 'group': return 'Group French Class';
      case 'exam': return 'French Exam Preparation';
      case 'corporate': return 'Corporate Training';
      default: return 'French Class';
    }
  };

  const handleReschedule = (booking: any) => {
    if (!booking || !booking.id || typeof booking.id !== 'string') {
      console.error('Invalid booking data for reschedule:', booking);
      return;
    }
    setSelectedBooking(booking);
    setIsRescheduleModalOpen(true);
  };

  const handleCancel = (booking: any) => {
    if (!booking || !booking.id || typeof booking.id !== 'string') {
      console.error('Invalid booking data for cancel:', booking);
      return;
    }
    setSelectedBooking(booking);
    setIsCancelModalOpen(true);
  };

  // Early return if modal is not open or user is not available
  if (!isOpen || !user) return null;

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
              My Sessions ({Array.isArray(bookings) ? bookings.filter(b => b?.id).length : 0})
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
              <button
                onClick={handleBookClass}
                className="flex items-center bg-lime-500 text-white px-4 py-2 rounded-lg hover:bg-lime-600 transition-colors font-medium"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                Schedule a Class
              </button>
            </div>
            
            {!Array.isArray(bookings) || bookings.filter(b => b?.id).length === 0 ? (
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
                {bookings
                  .filter(booking => booking && booking.id && typeof booking.id === 'string')
                  .map((booking) => {
                  // Enhanced validation for booking data
                  if (!booking || !booking.id || typeof booking !== 'object') {
                    console.warn('Invalid booking data:', booking);
                    return null;
                  }
                  
                  return (
                    <div key={booking.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-900">
                          {getServiceTitle(booking?.serviceType || 'individual')}
                        </h4>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking?.status || 'upcoming')}`}>
                          {(booking?.status || 'upcoming').charAt(0).toUpperCase() + (booking?.status || 'upcoming').slice(1)}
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
};

export default UserDashboard;