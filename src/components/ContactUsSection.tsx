import React, { useState } from 'react';
import { User, Mail, Phone, MessageSquare, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { useAsyncOperation } from '../hooks/useAsyncOperation';

interface ContactFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  description: string;
}

const ContactUsSection: React.FC = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    fullName: '',
    email: '',
    phoneNumber: '',
    description: ''
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Simulate form submission (you can integrate with your backend later)
  const submitContactForm = useAsyncOperation(async (data: ContactFormData) => {
    console.log('submitContactForm: Submitting contact form');
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // For now, just simulate success
    // In a real implementation, you would send this to your backend
    console.log('Contact form submitted:', data);
    
    console.log('submitContactForm: Form submitted successfully');
    return { success: true };
  }, { timeout: 10000 });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const result = await submitContactForm.run(formData);
      
      if (result) {
        setMessage({
          type: 'success',
          text: 'Thank you for your message! We\'ll get back to you within 24 hours.'
        });
        
        // Reset form
        setFormData({
          fullName: '',
          email: '',
          phoneNumber: '',
          description: ''
        });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Failed to send message. Please try again or contact us directly.'
      });
    }
  };

  // Auto-hide message after 5s
  React.useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div 
      id="contact-us-section"
      className="relative py-20 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')`
      }}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 px-4">
            ✨ Contact <span className="text-lime-400">Us</span>
          </h2>
          <div className="w-24 h-1 bg-lime-400 mx-auto mb-6"></div>
          <p className="text-base sm:text-lg md:text-xl text-gray-200 px-4">
            Have questions about our services/solutions? We'd love to hear from you!
          </p>
        </div>

        {/* Contact Form */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 sm:p-8 shadow-2xl mx-4 sm:mx-0">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name and Email - Side by side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="inline h-4 w-4 mr-1" />
                  Full Name*
                </label>
                <input
                  type="text"
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  required
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500 transition-all duration-200 text-sm sm:text-base"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="inline h-4 w-4 mr-1" />
                  Email address*
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500 transition-all duration-200 text-sm sm:text-base"
                  placeholder="Enter your email address"
                />
              </div>
            </div>

            {/* Phone Number - Full width */}
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="inline h-4 w-4 mr-1" />
                Phone number
              </label>
              <input
                type="tel"
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500 transition-all duration-200 text-sm sm:text-base"
                placeholder="Enter your phone number"
              />
            </div>

            {/* Description - Full width */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                <MessageSquare className="inline h-4 w-4 mr-1" />
                Description
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={5}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-lime-500 focus:border-lime-500 transition-all duration-200 resize-none text-sm sm:text-base"
                placeholder="Tell us about your French learning goals..."
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitContactForm.loading}
              className="w-full bg-lime-500 text-white font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg text-sm sm:text-base"
            >
              {submitContactForm.loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Sending Message...
                </div>
              ) : (
                <>
                  <Send className="inline h-5 w-5 mr-2" />
                  Send Message
                </>
              )}
            </button>
          </form>

          {/* Success/Error Message */}
          {message && (
            <div className={`mt-6 p-4 rounded-lg flex items-center ${
              message.type === 'success' 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-red-50 border border-red-200'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0" />
              )}
              <span className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
                {message.text}
              </span>
            </div>
          )}
        </div>

        {/* Additional Contact Information */}
        <div className="mt-12 text-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 text-white px-4 sm:px-0">
            <div className="flex flex-col items-center">
              <Mail className="h-8 w-8 text-lime-400 mb-3" />
              <h3 className="font-bold text-base sm:text-lg mb-2">Email Us</h3>
              <a 
                href="mailto:reachout@flakeservices.com"
                className="text-sm sm:text-base text-lime-300 hover:text-lime-200 transition-colors"
              >
                reachout@flakeservices.com
              </a>
            </div>
            
            <div className="flex flex-col items-center">
              <MessageSquare className="h-8 w-8 text-lime-400 mb-3" />
              <h3 className="font-bold text-base sm:text-lg mb-2">Response Time</h3>
              <p className="text-sm sm:text-base text-lime-300">
                Within 24 hours
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUsSection;