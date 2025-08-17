import React, { useState, useEffect } from 'react';
import { BookOpen, User, Shield, Instagram, Users, Calendar, Building, Mail, Phone } from 'lucide-react';
import { useUser } from './contexts/UserContext';
import AuthModal from './components/AuthModal';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import ServiceSelectionModal from './components/ServiceSelectionModal';
import BookingModal from './components/BookingModal';
import AboutPage from './components/AboutPage';
import PaymentSuccess from './components/PaymentSuccess';
import PaymentCancelled from './components/PaymentCancelled';

function App() {
  const { user, isAdmin, isLoading } = useUser();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUserDashboardOpen, setIsUserDashboardOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isServiceSelectionOpen, setIsServiceSelectionOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isAboutPageOpen, setIsAboutPageOpen] = useState(false);
  const [selectedServiceType, setSelectedServiceType] = useState<'individual' | 'group' | 'exam' | 'corporate'>('individual');
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');

  // Check URL for payment status
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    const cancelled = urlParams.get('cancelled');
    
    if (sessionId) {
      // Show payment success page
      return;
    }
    
    if (cancelled) {
      // Show payment cancelled page
      return;
    }
  }, []);

  // Check if we're on payment success or cancelled pages
  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get('session_id');
  const cancelled = urlParams.get('cancelled');

  if (sessionId) {
    return <PaymentSuccess />;
  }

  if (cancelled) {
    return <PaymentCancelled />;
  }

  const handleServiceSelection = (serviceType: 'individual' | 'group' | 'exam' | 'corporate') => {
    setSelectedServiceType(serviceType);
    setIsServiceSelectionOpen(false);
    setIsBookingModalOpen(true);
  };

  const handleSignUpSuccessAndBook = () => {
    setIsAuthModalOpen(false);
    setIsServiceSelectionOpen(true);
  };

  const handleBookClass = () => {
    if (user) {
      setIsServiceSelectionOpen(true);
    } else {
      setAuthModalMode('signup');
      setIsAuthModalOpen(true);
    }
  };

  const handleSignIn = () => {
    setAuthModalMode('signin');
    setIsAuthModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-lime-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-lime-50 to-green-50">
      {/* Navigation */}
      <nav className="bg-white/95 backdrop-blur-sm shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flake Services Logo" 
                className="h-10 w-10 mr-3"
              />
              <span className="text-xl font-bold text-gray-900">Flakeservices</span>
            </div>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-8">
              <button className="text-gray-700 hover:text-lime-600 font-medium transition-colors">
                Home
              </button>
              <div className="relative group">
                <button className="text-gray-700 hover:text-lime-600 font-medium transition-colors flex items-center">
                  Services
                  <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
              <button
                onClick={() => setIsAboutPageOpen(true)}
                className="text-gray-700 hover:text-lime-600 font-medium transition-colors"
              >
                About
              </button>
              <button className="text-gray-700 hover:text-lime-600 font-medium transition-colors">
                Contact
              </button>
            </div>

            {/* User Actions */}
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-3">
                  {isAdmin && (
                    <button
                      onClick={() => setIsAdminDashboardOpen(true)}
                      className="flex items-center bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <Shield className="h-4 w-4 mr-1" />
                      Admin
                    </button>
                  )}
                  <button
                    onClick={() => setIsUserDashboardOpen(true)}
                    className="flex items-center bg-lime-500 text-white px-4 py-2 rounded-lg hover:bg-lime-600 transition-colors"
                  >
                    <User className="h-4 w-4 mr-2" />
                    {user.firstName}
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleSignIn}
                    className="text-gray-700 hover:text-lime-600 font-medium transition-colors"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={handleBookClass}
                    className="bg-lime-500 text-white px-4 py-2 rounded-lg hover:bg-lime-600 transition-colors font-medium"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div 
        className="relative overflow-hidden min-h-screen bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')`
        }}
      >
        {/* First Hero Section - Total Rewards */}
        <div className="flex items-center justify-center min-h-[50vh] px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white max-w-4xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold mb-6 whitespace-nowrap">
              Motivate & Engage Your <span className="text-blue-400">Workforce</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-gray-200">
              with business-oriented and simplified Total Rewards (TR) strategy
            </p>
            <button className="bg-blue-500 text-white font-bold px-8 py-4 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 shadow-lg">
              <BookOpen className="inline h-5 w-5 mr-2" />
              Explore TR Services
            </button>
          </div>
        </div>

        {/* Second Hero Section - French Language */}
        <div className="flex items-center justify-center min-h-[50vh] px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white max-w-4xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold mb-6 whitespace-nowrap">
              Unlock Your <span className="text-lime-400">French Language</span> Skills
            </h1>
            <div className="space-y-4 text-lg md:text-xl text-gray-200 mb-8">
              <p>Have you just migrated to a French-speaking city, province or country?</p>
              <p>Are you looking to grow your career in a French-speaking work environment?</p>
              <p className="text-lime-200 font-medium">
                At Flake Services, learn French language at your pace, convenience, ability and affordability.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleSignIn}
                className="bg-white text-gray-800 font-bold px-8 py-4 rounded-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Sign In
              </button>
              <button
                onClick={handleBookClass}
                className="bg-lime-500 text-white font-bold px-8 py-4 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Sign Up Free
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Our Story Section */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center mb-4">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flake Services Logo" 
                className="h-8 w-8 mr-3"
              />
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
                Our <span className="text-lime-500">Story</span>
              </h2>
            </div>
            <div className="w-24 h-1 bg-lime-500 mx-auto"></div>
          </div>

          {/* Story Content */}
          <div className="max-w-5xl mx-auto">
            <div className="border-l-4 border-lime-500 pl-8 space-y-8">
              {/* Business Challenges Paragraph */}
              <div className="text-lg text-gray-700 leading-relaxed">
                <p>
                  We have engaged many business owners whose businesses are struggling with workforce motivation 
                  and engagement, thus negatively impacting productivity and profitability. Some businesses do not have 
                  TR policies/processes/tools while others have complex sales commission/bonus not understood by the 
                  workforce and in turn does not drive the desired business growth.
                </p>
              </div>

              {/* Community Challenges Paragraph */}
              <div className="text-lg text-gray-700 leading-relaxed">
                <p className="mb-6">
                  At the community level for language integration, we have interacted with individuals and families who 
                  relocated to Canada and settled in cities where French is the official language which posed the following 
                  challenges for them:
                </p>

                {/* Challenges List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-gray-700">Difficulty finding suitable jobs</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-gray-700">Communication barriers</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-gray-700">Long waiting lists for free French classes</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-gray-700">Limited hospital services access in French</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-gray-700">Blocked career progression</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-gray-700">Stress of PR language exam requirement</span>
                  </div>
                </div>
              </div>

              {/* Conclusion Paragraph */}
              <div className="text-lg text-gray-700 leading-relaxed">
                <p className="mb-4">
                  <strong className="text-gray-900">The owners of Flake Services have been through all the challenges outlined above.</strong> We understand 
                  the struggles of workforce engagement in business and the integration challenges faced by newcomers to 
                  French-speaking communities.
                </p>
                <p>
                  To support you to succeed, Flake Services was created to serve both businesses seeking HR excellence and 
                  the community of new Canadians anywhere in Canada. We help businesses build motivated workforces through 
                  strategic Total Rewards solutions, while supporting individuals to learn French language through someone 
                  who gets you, understands your background, and helps you learn at your own pace and availability.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* We Understand Your Journey Section */}
      <div className="bg-white py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-lime-500 rounded-3xl p-12 text-center">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-12">
              We Understand Your Journey
            </h2>
            
            <div className="space-y-8 text-lg md:text-xl text-white leading-relaxed text-justify">
              <p>
                The owners of Flake Services have been through all the challenges outlined above both as business owners and 
                as individuals. We empathize with businesses struggling to achieve workforce motivation/engagement, high 
                turnover, or lack of TR processes/policies/tools as well as individuals who find it hard to integrate or make head 
                way in their new location due to French language difficulty.
              </p>
              
              <p>
                Flake Services is established to help small and medium size businesses with creative, flexible and simplified Total 
                Rewards solutions that significantly drive employee motivation for business growth and profitability.
              </p>
              
              <p>
                We are also determined to non-French speaking individuals/families/groups minority communities across 
                Canada to learn French language through virtual sessions that are flexible, affordable, tailored pace and 
                culturally sensitive, which allow for quicker integration into the Canadian society.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center mt-12">
              <button className="bg-white text-blue-600 font-bold px-8 py-4 rounded-lg hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 shadow-lg">
                <BookOpen className="inline h-5 w-5 mr-2" />
                Explore TR Services
              </button>
              <button
                onClick={handleBookClass}
                className="bg-white text-lime-600 font-bold px-8 py-4 rounded-lg hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Start your French Language journey
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Total Rewards Consulting Services Section */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center mb-4">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flake Services Logo" 
                className="h-8 w-8 mr-3"
              />
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
                Total Rewards (TR) <span className="text-blue-500">Consulting Services</span>
              </h2>
            </div>
            <div className="w-24 h-1 bg-blue-500 mx-auto"></div>
          </div>

          {/* Our Expertise Section */}
          <div className="mb-16">
            <div className="border-l-4 border-blue-500 pl-8">
              <div className="flex items-center mb-6">
                <div className="bg-blue-500 text-white p-3 rounded-lg mr-4">
                  <Building className="h-6 w-6" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Our Expertise</h3>
              </div>
              <p className="text-lg text-gray-700 leading-relaxed text-justify">
                We have a team with deep and trusted expertise of global Total Rewards (TR) strategy, philosophy, 
                tools/processes design, policies draft, programs, training and project implementation in multiple 
                industries across Americas, Asia Pacific, Europe, North Africa and Sub Sahara Africa.
              </p>
            </div>
          </div>

          {/* Services List */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-gray-900 text-center mb-12">
              See below the TR consulting services that we provide:
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Service 1 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Total Rewards Strategy and Philosophy Development and Implementation
                </h4>
              </div>

              {/* Service 2 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Job Architecture/Structure Design and Implementation
                </h4>
              </div>

              {/* Service 3 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Compensation Survey
                </h4>
              </div>

              {/* Service 4 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Pay Structure Development
                </h4>
              </div>

              {/* Service 5 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Annual Incentive Compensation Design and Implementation
                </h4>
              </div>

              {/* Service 6 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Sales Incentive Compensation Design and Implementation
                </h4>
              </div>

              {/* Service 7 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Comp 101 training for HRD/HRM/HRBPs and People Leaders
                </h4>
              </div>

              {/* Service 8 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Benefits Survey
                </h4>
              </div>

              {/* Service 9 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Benefits Plan Design and Implementation
                </h4>
              </div>

              {/* Service 10 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Benefits Strategy Development and Implementation
                </h4>
              </div>

              {/* Service 11 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Performance Development System
                </h4>
              </div>

              {/* Service 12 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Pay Equity Exercise (Quebec & Ontario)
                </h4>
              </div>

              {/* Service 13 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Total Rewards Policy Design and Guidance
                </h4>
              </div>

              {/* Service 14 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-lg">
                  Reward and Recognition Programs Design and Implementation
                </h4>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to optimize/simplify/transform your Total Rewards?
            </h3>
            <p className="text-lg text-gray-600 mb-6">
              Contact us for a free TR Audit/Analysis: 
              <a 
                href="mailto:reachout@flakeservices.com" 
                className="text-blue-500 hover:text-blue-600 font-semibold ml-2"
              >
                reachout@flakeservices.com
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Contact Us Section */}
      <div 
        className="relative py-20 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')`
        }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <div className="text-lime-400 mr-3">
                <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"/>
                </svg>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-white">
                Contact <span className="text-lime-400">Us</span>
              </h2>
            </div>
            <div className="w-24 h-1 bg-lime-400 mx-auto mb-6"></div>
            <p className="text-xl text-white">
              Have questions about our French language services? We'd love to hear from you!
            </p>
          </div>

          {/* Contact Form */}
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-8 shadow-2xl">
            <form className="space-y-6">
              {/* Full Name and Email */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="inline h-4 w-4 mr-1" />
                    Full Name*
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="inline h-4 w-4 mr-1" />
                    Email address*
                  </label>
                  <input
                    type="email"
                    placeholder="Enter your email address"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="inline h-4 w-4 mr-1" />
                  Phone number
                </label>
                <input
                  type="tel"
                  placeholder="Enter your phone number"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <BookOpen className="inline h-4 w-4 mr-1" />
                  Description
                </label>
                <textarea
                  rows={5}
                  placeholder="Tell us about your French learning goals..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200 resize-none"
                ></textarea>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-lime-500 text-white font-bold py-4 px-8 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Social Media Section */}
            <div>
              <h3 className="text-xl font-bold text-lime-400 mb-6">Social Media</h3>
              <p className="text-gray-300 mb-6 leading-relaxed">
                Follow us for HR Workforce motivation and French learning tips, success stories, 
                and community updates
              </p>
              <div className="flex space-x-4">
                <a
                  href="#"
                  className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all duration-300 transform hover:scale-110"
                >
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a
                  href="https://www.instagram.com/flake_services/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-110"
                >
                  <Instagram className="h-6 w-6" />
                </a>
              </div>
            </div>

            {/* About Us Section */}
            <div>
              <h3 className="text-xl font-bold text-lime-400 mb-6">About Us</h3>
              <p className="text-gray-300 mb-4">
                Located in <span className="text-lime-400 font-medium">South Shore of Montreal, Quebec, Canada.</span>
              </p>
              <p className="text-gray-300 mb-6">
                Powered by <span className="text-lime-400 font-medium">Silike Community Project</span>
              </p>
              
              <div className="flex items-center mb-4">
                <img 
                  src="/flakes_logo-removebg-preview.png" 
                  alt="Flake Services Logo" 
                  className="h-6 w-6 mr-3"
                />
                <span className="text-xl font-bold text-white">Flakeservices</span>
              </div>
              <p className="text-gray-300 leading-relaxed">
                Stimulating workforce engagement and empowering French language enthusiasts worldwide
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-700 mt-12 pt-8">
            <div className="text-center">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flake Services Logo" 
                className="h-8 w-8 mx-auto mb-4"
              />
              <p className="text-gray-400">
                © 2025 Flakeservices. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onSignUpSuccessAndBook={handleSignUpSuccessAndBook}
      />
      
      <UserDashboard 
        isOpen={isUserDashboardOpen} 
        onClose={() => setIsUserDashboardOpen(false)}
        onOpenServiceSelection={() => setIsServiceSelectionOpen(true)}
      />
      
      <AdminDashboard 
        isOpen={isAdminDashboardOpen} 
        onClose={() => setIsAdminDashboardOpen(false)}
      />
      
      <ServiceSelectionModal 
        isOpen={isServiceSelectionOpen}
        onClose={() => setIsServiceSelectionOpen(false)}
        onSelectService={handleServiceSelection}
      />
      
      <BookingModal 
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        serviceType={selectedServiceType}
      />
      
      <AboutPage 
        isOpen={isAboutPageOpen}
        onClose={() => setIsAboutPageOpen(false)}
      />
    </div>
  );
}

export default App;