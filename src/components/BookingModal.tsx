import React, { useState } from 'react';
import { X, Calendar, Clock, CreditCard, Mail, CheckCircle, Building } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import { useAsyncOperation } from '../hooks/useAsyncOperation';
import { supabase } from '../lib/supabase';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceType: 'individual' | 'group' | 'exam' | 'corporate';
}

interface BookingData {
  date: string;
  time: string;
  paymentMethod: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardholderName: string;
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
  const { addBooking } = useUser();
  const [toastError, setToastError] = useState<string | null>(null);
  const [bookingData, setBookingData] = useState<BookingData>({
    date: '',
    time: '',
    paymentMethod: 'credit',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: ''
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

  // Initialize async operations
  const addBookingOperation = useAsyncOperation(async (bookingInfo: any) => {
    const result = await addBooking(bookingInfo);
    if (!result.success) {
      throw new Error(result.error || 'Booking failed');
    }
    return result;
  });

  const corporateRequestOperation = useAsyncOperation(async (corporateInfo: any) => {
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
      throw new Error('Failed to submit your request. Please try again.');
    }
    return true;
  });

  // Show toast on error for booking
  React.useEffect(() => {
    if (addBookingOperation.error) {
      setToastError(addBookingOperation.error.message);
    }
  }, [addBookingOperation.error]);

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

  const serviceDetails = {
    individual: { title: 'Individual French Class Session', duration: '1 hr', price: 'C$40' },
    group: { title: 'Group French Class Session', duration: '1 hr 30 min', price: 'C$200', note: 'Requires a minimum of 3 persons and a maximum of 5 persons. Only one person can register on behalf of the group.' },
    exam: { title: 'French Exam Preparation', duration: '1 hr', price: 'C$100' },
    corporate: { title: 'Corporate Team Training Request', duration: 'Varies', price: 'Price varies' }
  };

  const availableTimes = [
    '09:00 AM', '10:30 AM', '12:00 PM', '01:30 PM', '03:00 PM', '04:30 PM', '06:00 PM', '07:30 PM'
  ];

  const handleDateTimeSelection = () => {
    if (bookingData.date && bookingData.time) {
      setCurrentStep('payment');
    }
  };

  const handlePayment = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const result = await addBookingOperation.run({
      serviceType,
      date: bookingData.date,
      time: bookingData.time,
      price: service.price,
      status: 'upcoming'
    });
    
    if (result) {
      setCurrentStep('confirmation');
    }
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
      time: '',
      paymentMethod: 'credit',
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      cardholderName: ''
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
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {availableTimes.map((time) => (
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

            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
                <input
                  type="text"
                  value={bookingData.cardholderName}
                  onChange={(e) => setBookingData({...bookingData, cardholderName: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                <input
                  type="text"
                  value={bookingData.cardNumber}
                  onChange={(e) => setBookingData({...bookingData, cardNumber: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                  placeholder="1234 5678 9012 3456"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                  <input
                    type="text"
                    value={bookingData.expiryDate}
                    onChange={(e) => setBookingData({...bookingData, expiryDate: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                    placeholder="MM/YY"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                  <input
                    type="text"
                    value={bookingData.cvv}
                    onChange={(e) => setBookingData({...bookingData, cvv: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none"
                    placeholder="123"
                  />
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Cancellation Policy</h4>
                <p className="text-sm text-gray-600">
                  You can cancel and receive a full refund if done 2+ hours before the scheduled time. Cancellation within 2 hours is not advised because there will be no refund; please reschedule instead.
                </p>
              </div>

              <button
                type="button"
                onClick={handlePayment}
                disabled={addBookingOperation.loading}
                className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {addBookingOperation.loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Processing Payment...
                  </div>
                ) : (
                  `Pay ${service.price}`
                )}
              </button>
            </form>
          </div>
        )}

        {/* Confirmation */}
        {currentStep === 'confirmation' && (
          <div className="p-6 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Payment Successful!</h3>
            
            <div className="bg-green-50 p-6 rounded-lg mb-6">
              <h4 className="font-bold text-green-800 mb-4">Class Details</h4>
              <div className="space-y-2 text-green-700">
                <p><strong>Date:</strong> {bookingData.date}</p>
                <p><strong>Time:</strong> {bookingData.time}</p>
                <p><strong>Zoom Link:</strong> Will be sent via email</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-4">
                <Mail className="h-5 w-5 text-gray-500" />
                <span className="text-gray-600">Confirmation email sent with all details</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button className="bg-blue-500 text-white font-medium py-3 px-6 rounded-lg hover:bg-blue-600 transition-colors">
                  Add to Google Calendar
                </button>
                <button className="bg-orange-500 text-white font-medium py-3 px-6 rounded-lg hover:bg-orange-600 transition-colors">
                  Add to Outlook Calendar
                </button>
              </div>

              <button
                onClick={handleClose}
                className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 mt-6"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingModal;