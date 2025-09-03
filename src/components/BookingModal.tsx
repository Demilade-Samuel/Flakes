import React, { useState } from 'react';
import { X, Calendar, Clock, CreditCard, Mail, CheckCircle, Building, Loader } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import { useAsyncOperation } from '../hooks/useAsyncOperation';
import { supabase } from '../lib/supabase';
import { createCheckoutSession } from '../lib/stripe';
import { serviceDetails, ServiceType } from '../utils/bookingUtils';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceType: 'individual' | 'group' | 'exam' | 'corporate';
}

interface BookingData {
  date: string;
  time: string;
}

interface CorporateFormData {
  companyName: string;
  fullAddress: string;
  industry: string;
  website: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  requestDetails: string;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, serviceType }) => {
  const [currentStep, setCurrentStep] = useState<'calendar' | 'payment' | 'confirmation' | 'corporate'>('calendar');
  const { user, availableSlots, fetchAvailableSlots } = useUser();
  const [toastError, setToastError] = useState<string | null>(null);
  const [bookingData, setBookingData] = useState<BookingData>({
    date: '',
    time: ''
  });
  const [corporateData, setCorporateData] = useState<CorporateFormData>({
    companyName: '',
    fullAddress: '',
    industry: '',
    website: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    requestDetails: ''
  });

  // Fetch available slots when date changes
  React.useEffect(() => {
    if (bookingData.date && serviceType !== 'corporate') {
      fetchAvailableSlots(serviceType, bookingData.date);
    }
  }, [bookingData.date, serviceType, fetchAvailableSlots]);

  // Initialize Stripe checkout operation
  const stripeCheckoutOperation = useAsyncOperation(async () => {
    console.log('stripeCheckoutOperation: Starting checkout');
    if (!user) {
      throw new Error('User not authenticated');
    }

    const checkoutData = {
      serviceType,
      date: bookingData.date,
      time: bookingData.time,
      price: service.price,
      userId: user.id,
      userEmail: user.email
    };

    const { checkoutUrl } = await createCheckoutSession(checkoutData);
    
    console.log('stripeCheckoutOperation: Checkout session created, redirecting');
    // Redirect to Stripe Checkout
    window.location.href = checkoutUrl;
    
    return { success: true };
  }, { timeout: 15000 });

  const corporateRequestOperation = useAsyncOperation(async (corporateInfo: any) => {
    console.log('corporateRequestOperation: Submitting request');
    const { error } = await supabase
      .from('corporate_requests')
      .insert({
        company_name: corporateInfo.companyName,
        full_address: corporateInfo.fullAddress,
        industry: corporateInfo.industry,
        website: corporateInfo.website,
        contact_name: corporateInfo.contactName,
        contact_email: corporateInfo.contactEmail,
        contact_phone: corporateInfo.contactPhone,
        request_details: corporateInfo.requestDetails
      });

    if (error) {
      console.error('corporateRequestOperation: Database error:', error);
      throw new Error('Failed to submit your request. Please try again.');
    }
    console.log('corporateRequestOperation: Request submitted successfully');
    return true;
  }, { timeout: 10000 });

  // Show toast on error for Stripe checkout
  React.useEffect(() => {
    if (stripeCheckoutOperation.error) {
      setToastError(stripeCheckoutOperation.error.message);
    }
  }, [stripeCheckoutOperation.error]);

  // Show toast on error for corporate request
  React.useEffect(() => {
    if (corporateRequestOperation.error) {
      setToastError(corporateRequestOperation.error.message);
    }
  }, [corporateRequestOperation.error]);

  // Auto-hide toast after 4s
  React.useEffect(() => {
    if (toastError) {
      const timer = setTimeout(() => setToastError(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastError]);

  const handleDateTimeSelection = () => {
    if (bookingData.date && bookingData.time) {
      setCurrentStep('payment');
    }
  };

  const handlePayment = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Initiate Stripe checkout
    await stripeCheckoutOperation.run();
  };

  const handleCorporateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    

    const result = await corporateRequestOperation.run(corporateData);
    
    if (result) {
      alert('Your corporate training request has been sent successfully! We will contact you within 24 hours.');
      onClose();
    }
  };

  const resetModal = () => {
    setCurrentStep(serviceType === 'corporate' ? 'corporate' : 'calendar');
    setBookingData({
      date: '',
      time: ''
    });
    setCorporateData({
      companyName: '',
      fullAddress: '',
      industry: '',
      website: '',
      contactName: '',
      contactEmail: '',
      contactPhone: '',
      requestDetails: ''
    });
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  if (!isOpen) return null;

  const service = serviceDetails[serviceType];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-lime-500 to-lime-600 p-6 rounded-t-2xl">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
          <h2 className="text-2xl font-bold text-white mb-2">{service.title}</h2>
          <div className="flex items-center text-lime-100 space-x-4">
            <span className="flex items-center">
              <Clock className="h-4 w-4 mr-1" />
              {service.duration}
            </span>
            <span className="text-2xl font-bold">{service.price}</span>
          </div>
          {service.note && (
            <p className="text-lime-100 text-sm mt-2">{service.note}</p>
          )}
        </div>

        {/* Corporate Form */}
        {serviceType === 'corporate' && (
          <form onSubmit={handleCorporateSubmit} className="p-6 space-y-4">
            <div className="text-center mb-6">
              <Building className="h-12 w-12 text-lime-500 mx-auto mb-4" />
              <p className="text-gray-600">
                Contact us for further discussion and planning. Fill out the form below and we'll get back to you within 24 hours.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                <input
                  type="text"
                  value={corporateData.companyName}
                  onChange={(e) => setCorporateData({...corporateData, companyName: e.target.value})}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                <input
                  type="text"
                  value={corporateData.industry}
                  onChange={(e) => setCorporateData({...corporateData, industry: e.target.value})}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Address</label>
              <input
                type="text"
                value={corporateData.fullAddress}
                onChange={(e) => setCorporateData({...corporateData, fullAddress: e.target.value})}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Company Website</label>
              <input
                type="url"
                value={corporateData.website}
                onChange={(e) => setCorporateData({...corporateData, website: e.target.value})}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                placeholder="https://www.example.com"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Name</label>
                <input
                  type="text"
                  value={corporateData.contactName}
                  onChange={(e) => setCorporateData({...corporateData, contactName: e.target.value})}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Phone</label>
                <input
                  type="tel"
                  value={corporateData.contactPhone}
                  onChange={(e) => setCorporateData({...corporateData, contactPhone: e.target.value})}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email</label>
              <input
                type="email"
                value={corporateData.contactEmail}
                onChange={(e) => setCorporateData({...corporateData, contactEmail: e.target.value})}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Details of Request (250 characters max)
              </label>
              <textarea
                value={corporateData.requestDetails}
                onChange={(e) => setCorporateData({...corporateData, requestDetails: e.target.value.slice(0, 250)})}
                required
                maxLength={250}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none resize-none"
                placeholder="Please describe your corporate French training needs..."
              />
              <div className="text-right text-sm text-gray-500 mt-1">
                {corporateData.requestDetails.length}/250 characters
              </div>
            </div>

            <button
              type="submit"
              disabled={corporateRequestOperation.loading}
              className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mt-6"
            >
              {corporateRequestOperation.loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Sending Request...
                </div>
              ) : (
                'Submit Corporate Training Request'
              )}
            </button>
          </form>
        )}

        {/* Error Toast - Top Right */}
        {toastError && (
          <div className="fixed top-6 right-6 z-[9999] transform transition-all duration-500 translate-x-0 opacity-100 animate-slide-in-right flex items-center bg-red-50 border border-red-200 rounded-lg p-4 shadow-lg min-w-[260px] max-w-xs">
            <div className="h-5 w-5 text-red-500 mr-3 flex-shrink-0">⚠️</div>
            <span className="text-red-800 text-sm font-medium flex-1">{toastError}</span>
            <button onClick={() => setToastError(null)} className="ml-2 text-red-400 hover:text-red-600 focus:outline-none">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Calendar Selection */}
        {serviceType !== 'corporate' && currentStep === 'calendar' && (
          <div className="p-6">
            <div className="text-center mb-6">
              <Calendar className="h-12 w-12 text-lime-500 mx-auto mb-4" />
              <p className="text-gray-600">
                Easily make your tuition payment online to secure your spot in our French language classes. Our secure payment system ensures your information is safe.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Select Date</label>
                <input
                  type="date"
                  value={bookingData.date}
                  onChange={(e) => setBookingData({...bookingData, date: e.target.value})}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Select Time</label>
                {availableSlots.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">No time slots available</p>
                    <p className="text-gray-400 text-sm">Please select a different date or contact us</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-60 overflow-y-auto">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setBookingData({...bookingData, time: slot.time})}
                        className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                          bookingData.time === slot.time
                            ? 'border-lime-500 bg-lime-50 text-lime-700'
                            : 'border-green-300 bg-green-50 text-green-700 hover:border-lime-300 hover:bg-lime-50'
                        }`}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Service Duration Info */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">Session Information</h4>
                <div className="space-y-1 text-blue-700 text-sm">
                  <p><strong>Duration:</strong> {serviceDetails[serviceType].duration}</p>
                  <p><strong>Time Zone:</strong> Eastern Standard Time (EST)</p>
                  {serviceDetails[serviceType].note && (
                    <p><strong>Note:</strong> {serviceDetails[serviceType].note}</p>
                  )}
                </div>
              </div>

              <button
                onClick={handleDateTimeSelection}
                disabled={!bookingData.date || !bookingData.time}
                className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                Continue to Payment
              </button>
            </div>
          </div>
        )}

        {/* Payment Form */}
        {currentStep === 'payment' && (
          <div className="p-6">
            <div className="text-center mb-6">
              <CreditCard className="h-12 w-12 text-lime-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Secure Payment</h3>
              <div className="bg-lime-50 p-4 rounded-lg">
                <p className="text-lime-800 font-medium">
                  {serviceDetails[serviceType].title} - {bookingData.date} at {bookingData.time}
                </p>
                <p className="text-2xl font-bold text-lime-600 mt-2">{serviceDetails[serviceType].price}</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Stripe Payment Info */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">Secure Payment with Stripe</h4>
                <p className="text-blue-700 text-sm">
                  You'll be redirected to Stripe's secure checkout page to complete your payment. 
                  Stripe is trusted by millions of businesses worldwide for secure payment processing.
                </p>
              </div>

              {/* Cancellation Policy */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Cancellation Policy</h4>
                <p className="text-sm text-gray-600">
                  You can cancel and receive a full refund if done 2+ hours before the scheduled time. Cancellation within 2 hours is not advised because there will be no refund; please reschedule instead.
                </p>
              </div>

              <button
                type="button"
                onClick={handlePayment}
                disabled={stripeCheckoutOperation.loading}
                className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {stripeCheckoutOperation.loading ? (
                  <div className="flex items-center justify-center">
                    <Loader className="animate-spin h-5 w-5 mr-2" />
                    Redirecting to Stripe...
                  </div>
                ) : (
                  <>
                    <CreditCard className="inline h-4 w-4 mr-2" />
                    Pay {serviceDetails[serviceType].price} with Stripe
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default BookingModal;
                    <button
                      key={time}
                      type="button"
                      onClick={() => setBookingData({...bookingData, time})}
                      className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                        bookingData.time === time
                          ? 'border-lime-500 bg-lime-50 text-lime-700'
                          : 'border-gray-300 hover:border-lime-300 hover:bg-lime-50'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleDateTimeSelection}
                disabled={!bookingData.date || !bookingData.time}
                className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                Continue to Payment
              </button>
            </div>
          </div>
        )}

        {/* Payment Form */}
        {currentStep === 'payment' && (
          <div className="p-6">
            <div className="text-center mb-6">
              <CreditCard className="h-12 w-12 text-lime-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Secure Payment</h3>
              <div className="bg-lime-50 p-4 rounded-lg">
                <p className="text-lime-800 font-medium">
                  {service.title} - {bookingData.date} at {bookingData.time}
                </p>
                <p className="text-2xl font-bold text-lime-600 mt-2">{service.price}</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Stripe Payment Info */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">Secure Payment with Stripe</h4>
                <p className="text-blue-700 text-sm">
                  You'll be redirected to Stripe's secure checkout page to complete your payment. 
                  Stripe is trusted by millions of businesses worldwide for secure payment processing.
                </p>
              </div>

              {/* Cancellation Policy */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Cancellation Policy</h4>
                <p className="text-sm text-gray-600">
                  You can cancel and receive a full refund if done 2+ hours before the scheduled time. Cancellation within 2 hours is not advised because there will be no refund; please reschedule instead.
                </p>
              </div>

              <button
                type="button"
                onClick={handlePayment}
                disabled={stripeCheckoutOperation.loading}
                className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {stripeCheckoutOperation.loading ? (
                  <div className="flex items-center justify-center">
                    <Loader className="animate-spin h-5 w-5 mr-2" />
                    Redirecting to Stripe...
                  </div>
                ) : (
                  <>
                    <CreditCard className="inline h-4 w-4 mr-2" />
                    Pay {service.price} with Stripe
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default BookingModal;