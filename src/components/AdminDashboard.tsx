import React, { useState } from 'react';
import { X, Users, Calendar, Building, Clock, Mail, Phone, Globe, MapPin, User, AlertCircle, RefreshCw, Shield, Settings, CalendarDays } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import AdminManagement from './AdminManagement';
import AvailabilityManagement from './AvailabilityManagement';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ isOpen, onClose }) => {
  const { user, allBookings, corporateRequests, isAdmin, refreshAdminData } = useUser();
  const [activeTab, setActiveTab] = useState<'all' | 'cancelled' | 'rescheduled' | 'corporate' | 'availability'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showAdminManagement, setShowAdminManagement] = useState(false);
  const [showAvailabilityManagement, setShowAvailabilityManagement] = useState(false);

  // Don't render if not admin or not open
  if (!isOpen || !user || !isAdmin) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getServiceTitle = (serviceType: string) => {
    switch (serviceType) {
      case 'individual': return 'Individual French Class';
      case 'group': return 'Group French Class';
      case 'exam': return 'French Exam Preparation';
      case 'corporate': return 'Corporate Training';
      default: return 'French Class';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Filter bookings based on active tab
  const getFilteredBookings = () => {
    switch (activeTab) {
      case 'cancelled':
        return allBookings.filter(booking => booking.status === 'cancelled');
      case 'rescheduled':
        // For now, we'll show all bookings and indicate potential reschedules
        // A more accurate approach would require a booking history table
        return allBookings.filter(booking => {
          const created = new Date(booking.createdAt);
          const now = new Date();
          // Simple heuristic: if booking was created more than 1 hour ago but is still upcoming
          // and the date is in the future, it might have been rescheduled
          return booking.status === 'upcoming' && 
                 (now.getTime() - created.getTime()) > (60 * 60 * 1000);
        });
      default:
        return allBookings;
    }
  };

  const filteredBookings = getFilteredBookings();
  const cancelledBookings = allBookings.filter(booking => booking.status === 'cancelled');

  const handleRefresh = async () => {
    console.log('handleRefresh: Starting admin data refresh');
    setIsRefreshing(true);
    try {
      await refreshAdminData();
      // Also refresh available slots to see updated availability
      console.log('handleRefresh: Refreshing available slots');
      console.log('handleRefresh: Admin data refresh completed');
    } catch (error) {
      console.error('Error refreshing admin data:', error);
    } finally {
      console.log('handleRefresh: Setting isRefreshing to false');
      setIsRefreshing(false);
    }
  };

  // Listen for admin refresh events
  React.useEffect(() => {
    const handleForceAdminRefresh = async () => {
      console.log('AdminDashboard: Force admin refresh triggered');
      setIsRefreshing(true);
      try {
        await refreshAdminData();
      } catch (error) {
        console.error('Error refreshing admin data:', error);
      } finally {
        setIsRefreshing(false);
      }
    };

    window.addEventListener('forceAdminRefresh', handleForceAdminRefresh);
    return () => window.removeEventListener('forceAdminRefresh', handleForceAdminRefresh);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-red-500 to-red-600 p-6 rounded-t-2xl">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Admin Dashboard
              </h2>
              <p className="text-red-100">Manage all bookings and corporate requests</p>
            </div>
            <div className="bg-white/20 px-4 py-2 rounded-lg">
              <p className="text-white font-medium">Welcome, {user.firstName}</p>
              <p className="text-red-100 text-sm">Administrator</p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="bg-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex overflow-x-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-shrink-0 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === 'all'
                  ? 'text-red-600 border-b-2 border-red-600 bg-red-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Users className="inline h-5 w-5 mr-2" />
              All Bookings ({allBookings.length})
            </button>
            <button
              onClick={() => setActiveTab('cancelled')}
              className={`flex-shrink-0 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === 'cancelled'
                  ? 'text-red-600 border-b-2 border-red-600 bg-red-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <AlertCircle className="inline h-5 w-5 mr-2" />
              Cancelled ({cancelledBookings.length})
            </button>
            <button
              onClick={() => setActiveTab('rescheduled')}
              className={`flex-shrink-0 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === 'rescheduled'
                  ? 'text-red-600 border-b-2 border-red-600 bg-red-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Clock className="inline h-5 w-5 mr-2" />
              Potentially Rescheduled
            </button>
            <button
              onClick={() => setActiveTab('corporate')}
              className={`flex-shrink-0 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === 'corporate'
                  ? 'text-red-600 border-b-2 border-red-600 bg-red-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Building className="inline h-5 w-5 mr-2" />
              Corporate Requests ({corporateRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('availability')}
              className={`flex-shrink-0 py-4 px-6 text-center font-medium transition-colors ${
                activeTab === 'availability'
                  ? 'text-red-600 border-b-2 border-red-600 bg-red-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <CalendarDays className="inline h-5 w-5 mr-2" />
              Manage Availability
            </button>
            <button
              onClick={() => setShowAdminManagement(true)}
              className="flex-shrink-0 py-4 px-6 text-center font-medium text-gray-500 hover:text-gray-700 transition-colors"
            >
              <Shield className="inline h-5 w-5 mr-2" />
              Manage Admins
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Bookings Tabs */}
          {activeTab !== 'corporate' && activeTab !== 'availability' && (
            <div>
              {filteredBookings.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">
                    No {activeTab === 'all' ? '' : activeTab} bookings found
                  </h4>
                  <p className="text-gray-500">
                    {activeTab === 'all' 
                      ? 'No bookings have been made yet.' 
                      : `No ${activeTab} bookings to display.`
                    }
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((booking) => (
                    <div key={booking.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-4">
                          <h4 className="text-lg font-semibold text-gray-900">
                            {getServiceTitle(booking.serviceType)}
                          </h4>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500">
                          Booked: {formatDate(booking.createdAt)}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div>
                          <span className="text-sm font-medium text-gray-600">Date & Time:</span>
                          <p className="text-gray-900">{booking.date} at {booking.time}</p>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-600">Price:</span>
                          <p className="text-gray-900 font-semibold">{booking.price}</p>
                        </div>
                        <div className="md:col-span-2">
                          <span className="text-sm font-medium text-gray-600">Student:</span>
                          <p className="text-gray-900">
                            {booking.userInfo 
                              ? `${booking.userInfo.firstName} ${booking.userInfo.lastName}`
                              : 'Loading...'
                            }
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <span className="text-sm font-medium text-gray-600">Email:</span>
                          <p className="text-gray-900">
                            {booking.userInfo?.email || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-600">Phone:</span>
                          <p className="text-gray-900">
                            {booking.userInfo?.phoneNumber || 'N/A'}
                          </p>
                        </div>
                      </div>

                      <div className="text-xs text-gray-500 bg-gray-100 p-2 rounded">
                        <strong>Booking ID:</strong> {booking.id}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Corporate Requests Tab */}
          {activeTab === 'corporate' && (
            <div>
              {corporateRequests.length === 0 ? (
                <div className="text-center py-12">
                  <Building className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No corporate requests</h4>
                  <p className="text-gray-500">No corporate training requests have been submitted yet.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {corporateRequests.map((request) => (
                    <div key={request.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-xl font-bold text-gray-900">{request.company_name}</h4>
                        <div className="text-sm text-gray-500">
                          Submitted: {formatDate(request.created_at)}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="space-y-4">
                          <div className="flex items-start space-x-3">
                            <Building className="h-5 w-5 text-gray-500 mt-0.5" />
                            <div>
                              <p className="font-medium text-gray-700">Industry</p>
                              <p className="text-gray-900">{request.industry}</p>
                            </div>
                          </div>

                          <div className="flex items-start space-x-3">
                            <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
                            <div>
                              <p className="font-medium text-gray-700">Address</p>
                              <p className="text-gray-900">{request.full_address}</p>
                            </div>
                          </div>

                          <div className="flex items-start space-x-3">
                            <Globe className="h-5 w-5 text-gray-500 mt-0.5" />
                            <div>
                              <p className="font-medium text-gray-700">Website</p>
                              <a 
                                href={request.website} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800 underline"
                              >
                                {request.website}
                              </a>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-start space-x-3">
                            <User className="h-5 w-5 text-gray-500 mt-0.5" />
                            <div>
                              <p className="font-medium text-gray-700">Contact Person</p>
                              <p className="text-gray-900">{request.contact_name}</p>
                            </div>
                          </div>

                          <div className="flex items-start space-x-3">
                            <Mail className="h-5 w-5 text-gray-500 mt-0.5" />
                            <div>
                              <p className="font-medium text-gray-700">Email</p>
                              <a 
                                href={`mailto:${request.contact_email}`}
                                className="text-blue-600 hover:text-blue-800 underline"
                              >
                                {request.contact_email}
                              </a>
                            </div>
                          </div>

                          <div className="flex items-start space-x-3">
                            <Phone className="h-5 w-5 text-gray-500 mt-0.5" />
                            <div>
                              <p className="font-medium text-gray-700">Phone</p>
                              <a 
                                href={`tel:${request.contact_phone}`}
                                className="text-blue-600 hover:text-blue-800 underline"
                              >
                                {request.contact_phone}
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-lg border">
                        <p className="font-medium text-gray-700 mb-2">Request Details:</p>
                        <p className="text-gray-900 leading-relaxed">{request.request_details}</p>
                      </div>

                      <div className="mt-4 text-xs text-gray-500 bg-gray-100 p-2 rounded">
                        <strong>Request ID:</strong> {request.id}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Availability Management Tab */}
          {activeTab === 'availability' && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <AvailabilityManagement onClose={() => setActiveTab('all')} />
            </div>
          )}
        </div>

        {/* Admin Management Modal */}
        {showAdminManagement && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <AdminManagement onClose={() => setShowAdminManagement(false)} />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;