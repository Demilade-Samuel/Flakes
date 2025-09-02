import React, { useState, useEffect } from 'react';
import { BookOpen, User, Shield, Instagram, Users, Calendar, Building, Mail, Phone, Clock, Menu, X, ChevronDown } from 'lucide-react';
import { useUser } from './contexts/UserContext';
import AuthModal from './components/AuthModal';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import ServiceSelectionModal from './components/ServiceSelectionModal';
import BookingModal from './components/BookingModal';
import AboutPage from './components/AboutPage';
import PaymentSuccess from './components/PaymentSuccess';
import PaymentCancelled from './components/PaymentCancelled';
import ContactUsSection from './components/ContactUsSection';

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServicesDropdownOpen, setIsServicesDropdownOpen] = useState(false);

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

  const handleExploreTRServices = () => {
    // Close any open modals/pages first
    setIsAboutPageOpen(false);
    setIsMobileMenuOpen(false);
    setIsServicesDropdownOpen(false);
    
    // Small delay to ensure page transition
    setTimeout(() => {
      const trSection = document.getElementById('tr-services-section');
      if (trSection) {
        trSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleExploreTRServicesOld = () => {
    const trSection = document.getElementById('tr-services-section');
    if (trSection) {
      trSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleContactScroll = () => {
    // Close any open modals/pages first
    setIsAboutPageOpen(false);
    setIsAuthModalOpen(false);
    setIsUserDashboardOpen(false);
    setIsAdminDashboardOpen(false);
    setIsServiceSelectionOpen(false);
    setIsBookingModalOpen(false);
    setIsMobileMenuOpen(false);
    
    // Small delay to ensure page transition, then scroll to contact
    setTimeout(() => {
      const contactSection = document.getElementById('contact-section');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleServicesScroll = () => {
    // Close any open modals/pages first
    setIsAboutPageOpen(false);
    setIsAuthModalOpen(false);
    setIsUserDashboardOpen(false);
    setIsAdminDashboardOpen(false);
    setIsServiceSelectionOpen(false);
    setIsBookingModalOpen(false);
    setIsMobileMenuOpen(false);
    setIsServicesDropdownOpen(false);
    
    // Small delay to ensure page transition, then scroll to services
    setTimeout(() => {
      const servicesSection = document.getElementById('french-services-section');
      if (servicesSection) {
        servicesSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleHomeNavigation = () => {
    // Close any open modals/pages first
    setIsAboutPageOpen(false);
    setIsAuthModalOpen(false);
    setIsUserDashboardOpen(false);
    setIsAdminDashboardOpen(false);
    setIsServiceSelectionOpen(false);
    setIsBookingModalOpen(false);
    setIsMobileMenuOpen(false);
    
    // Small delay to ensure page transition, then scroll to top
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const handleContactScrollOld = () => {
    const contactSection = document.getElementById('contact-section');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  const handleHomeScrollOld = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsMobileMenuOpen(false);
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
      <nav className="bg-white/95 backdrop-blur-sm shadow-sm fixed top-0 left-0 right-0 z-[999999]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <button 
                onClick={handleHomeNavigation}
                className="flex items-center hover:opacity-80 transition-opacity"
              >
                <img 
                  src="/flakes_logo-removebg-preview.png" 
                  alt="Flake Services Logo" 
                  className="h-10 w-10 mr-3"
                />
                <span className="text-xl font-bold text-gray-900">Flakeservices</span>
              </button>
            </div>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-8">
              <button 
                onClick={handleHomeNavigation}
                className="text-gray-700 hover:text-lime-600 font-medium transition-colors"
              >
                Home
              </button>
              
              {/* Services Dropdown */}
              <div 
                className="relative"
                onMouseEnter={() => setIsServicesDropdownOpen(true)}
                onMouseLeave={() => setIsServicesDropdownOpen(false)}
              >
                <button
                  className="flex items-center text-gray-700 hover:text-lime-600 font-medium transition-colors"
                >
                  Services
                  <ChevronDown className="h-4 w-4 ml-1" />
                </button>
                
                {/* Dropdown Menu */}
                {isServicesDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <button
                      onClick={handleExploreTRServices}
                      className="w-full text-left px-4 py-3 text-gray-700 hover:bg-lime-50 hover:text-lime-600 transition-colors"
                    >
                      <div>
                        <div className="font-medium">Total Rewards (TR) Consulting Services</div>
                        <div className="text-sm text-gray-500">HR consulting for workforce engagement</div>
                      </div>
                    </button>
                    <button
                      onClick={handleServicesScroll}
                      className="w-full text-left px-4 py-3 text-gray-700 hover:bg-lime-50 hover:text-lime-600 transition-colors"
                    >
                      <div>
                        <div className="font-medium">French Language Services</div>
                        <div className="text-sm text-gray-500">Individual, group, exam prep & corporate classes</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
              
              <button
                onClick={() => setIsAboutPageOpen(true)}
                className="text-gray-700 hover:text-lime-600 font-medium transition-colors"
              >
                About
              </button>
              <button
                onClick={handleContactScroll}
                className="text-gray-700 hover:text-lime-600 font-medium transition-colors"
              >
                Contact
              </button>
            </div>

            {/* User Actions */}
            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-3">
                  {isAdmin && (
                    <button
                      onClick={() => setIsAdminDashboardOpen(true)}
                      className="flex items-center bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Admin
                    </button>
                  )}
                  <button
                    onClick={() => setIsUserDashboardOpen(true)}
                    className="flex items-center bg-lime-500 text-white px-4 py-2 rounded-lg hover:bg-lime-600 transition-colors"
                  >
                    <User className="h-4 w-4 mr-2" />
                    My Account
                  </button>
                  <button
                    onClick={handleBookClass}
                    className="bg-blue-500 text-white font-bold px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Book a French Class
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleSignIn}
                    className="bg-gray-500 text-white font-medium px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={handleBookClass}
                    className="bg-lime-500 text-white font-bold px-4 py-2 rounded-lg hover:bg-lime-600 transition-colors"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Hamburger clicked, current state:', isMobileMenuOpen);
                  setIsMobileMenuOpen(true);
                }}
                className="text-gray-700 hover:text-lime-600 transition-colors"
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999999] md:hidden"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Overlay clicked, closing menu');
              setIsMobileMenuOpen(false);
            }}
          >
            <div 
              className="bg-white h-full w-full overflow-y-auto flex flex-col"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Menu content clicked, preventing close');
              }}
            >
              {/* Mobile Menu Header */}
              <div className="bg-gradient-to-r from-lime-500 to-lime-600 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <img 
                      src="/flakes_logo-removebg-preview.png" 
                      alt="Flake Services Logo" 
                      className="h-8 w-8 mr-3"
                    />
                    <span className="text-xl font-bold text-white">Flakeservices</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('Close button clicked');
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-white hover:text-gray-200 transition-colors"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Mobile Menu Content */}
              <div className="p-6 space-y-6 flex-grow">
                {/* Navigation Links */}
                <div className="space-y-4">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleHomeNavigation();
                    }}
                    className="w-full text-left text-lg font-medium text-gray-700 hover:text-lime-600 transition-colors py-3 border-b border-gray-200"
                  >
                    Home
                  </button>
                  
                  {/* Services Expandable Section */}
                  <details className="w-full border-b border-gray-200">
                    <summary className="w-full text-left text-lg font-medium text-gray-700 hover:text-lime-600 transition-colors py-3 cursor-pointer flex items-center justify-between">
                      Services
                      <ChevronDown className="h-4 w-4" />
                    </summary>
                    <div className="pl-4 pb-3 space-y-2">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleExploreTRServices();
                        }}
                        className="w-full text-left text-base font-medium text-gray-600 hover:text-lime-600 transition-colors py-2"
                      >
                        Total Rewards (TR) Consulting Services
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleServicesScroll();
                        }}
                        className="w-full text-left text-base font-medium text-gray-600 hover:text-lime-600 transition-colors py-2"
                      >
                        French Language Services
                      </button>
                    </div>
                  </details>
                  
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsAboutPageOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full text-left text-lg font-medium text-gray-700 hover:text-lime-600 transition-colors py-3 border-b border-gray-200"
                  >
                    About
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleContactScroll();
                    }}
                    className="w-full text-left text-lg font-medium text-gray-700 hover:text-lime-600 transition-colors py-3 border-b border-gray-200"
                  >
                    Contact
                  </button>
                </div>

                {/* User Actions */}
                <div className="space-y-4 pt-6">
                  {user ? (
                    <div className="space-y-3">
                      {isAdmin && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setIsAdminDashboardOpen(true);
                            setIsMobileMenuOpen(false);
                          }}
                          className="w-full flex items-center justify-center bg-red-500 text-white px-4 py-3 rounded-lg hover:bg-red-600 transition-colors"
                        >
                          <Shield className="h-4 w-4 mr-2" />
                          Admin Dashboard
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsUserDashboardOpen(true);
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-center bg-lime-500 text-white px-4 py-3 rounded-lg hover:bg-lime-600 transition-colors"
                      >
                        <User className="h-4 w-4 mr-2" />
                        My Account
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleBookClass();
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full bg-blue-500 text-white font-bold px-4 py-3 rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        Book a French Class
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleSignIn();
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full bg-gray-500 text-white font-medium px-4 py-3 rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        Sign In
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleBookClass();
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full bg-lime-500 text-white font-bold px-4 py-3 rounded-lg hover:bg-lime-600 transition-colors"
                      >
                        Get Started
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <div 
        className="relative overflow-y-auto md:overflow-hidden min-h-[calc(100vh-64px)] md:min-h-screen bg-cover bg-center bg-no-repeat pt-20 z-10"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')`
        }}
      >
        {/* First Hero Section - Total Rewards */}
        <div className="flex md:items-center md:justify-center md:min-h-[50vh] px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-white max-w-7xl w-full">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 sm:mb-6 leading-tight">
              <span>Motivate & Engage Your <span className="text-blue-400">Workforce</span></span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-6 sm:mb-8 text-gray-200 px-4">
              with business-oriented and simplified Total Rewards (TR) strategy
            </p>
            <button 
              onClick={handleExploreTRServices}
              className="bg-blue-500 text-white font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
            >
              <BookOpen className="inline h-5 w-5 mr-2" />
              Explore TR Services
            </button>
          </div>
        </div>

        {/* Second Hero Section - French Language */}
        <div className="flex md:items-center md:justify-center md:min-h-[50vh] px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-white max-w-7xl w-full">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 sm:mb-6 leading-tight">
              <span>Unlock Your <span className="text-lime-400">French Language</span> Skills</span>
            </h1>
            <div className="space-y-3 sm:space-y-4 text-sm sm:text-base md:text-lg lg:text-xl text-gray-200 mb-6 sm:mb-8 px-4">
              <p>Have you just migrated to a French-speaking city, province or country?</p>
              <p>Are you looking to grow your career in a French-speaking work environment?</p>
              <p className="text-lime-200 font-medium">
                At Flake Services, learn French language at your pace, convenience, ability and affordability.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
              {!user && (
                <>
                  <button
                    onClick={handleSignIn}
                    className="bg-white text-gray-800 font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={handleBookClass}
                    className="bg-lime-500 text-white font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
                  >
                    Sign Up Free
                  </button>
                </>
              )}
              {user && (
                <button
                  onClick={handleBookClass}
                  className="bg-lime-500 text-white font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
                >
                  Book a French Class
                </button>
              )}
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
              <div className="text-base sm:text-lg text-gray-700 leading-relaxed">
                <p>
                  We have engaged many business owners whose businesses are struggling with workforce motivation 
                  and engagement, thus negatively impacting productivity and profitability. Some businesses do not have 
                  TR policies/processes/tools while others have complex sales commission/bonus not understood by the 
                  workforce and in turn does not drive the desired business growth.
                </p>
              </div>

              {/* Community Challenges Paragraph */}
              <div className="text-base sm:text-lg text-gray-700 leading-relaxed">
                <p className="mb-4 sm:mb-6">
                  At the community level for language integration, we have interacted with individuals and families who 
                  relocated to Canada and settled in cities where French is the official language which posed the following 
                  challenges for them:
                </p>

                {/* Challenges List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-sm sm:text-base text-gray-700">Difficulty finding suitable jobs</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-sm sm:text-base text-gray-700">Communication barriers</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-sm sm:text-base text-gray-700">Long waiting lists for free French classes</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-sm sm:text-base text-gray-700">Limited hospital services access in French</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-sm sm:text-base text-gray-700">Blocked career progression</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full"></div>
                    <span className="text-sm sm:text-base text-gray-700">Stress of PR language exam requirement</span>
                  </div>
                </div>
              </div>

              {/* Conclusion Paragraph */}
              <div className="text-base sm:text-lg text-gray-700 leading-relaxed">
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
          <div className="bg-lime-500 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-12 text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-8 sm:mb-12">
              We Understand Your Journey
            </h2>
            
            <div className="space-y-6 sm:space-y-8 text-sm sm:text-base md:text-lg lg:text-xl text-white leading-relaxed text-left">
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
            
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center mt-8 sm:mt-12">
              <button 
                onClick={handleExploreTRServices}
                className="bg-white text-blue-600 font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
              >
                <BookOpen className="inline h-5 w-5 mr-2" />
                Explore TR Services
              </button>
              <button
                onClick={handleBookClass}
                className="bg-white text-lime-600 font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
              >
                Start your French Language journey
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Total Rewards Consulting Services Section */}
      <div id="tr-services-section" className="bg-white py-20">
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
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900">Our Expertise</h3>
              </div>
              <p className="text-base sm:text-lg text-gray-700 leading-relaxed">
                We have a team with deep and trusted expertise of global Total Rewards (TR) strategy, philosophy, 
                tools/processes design, policies draft, programs, training and project implementation in multiple 
                industries across Americas, Asia Pacific, Europe, North Africa and Sub Sahara Africa.
              </p>
            </div>
          </div>

          {/* Services List */}
          <div className="mb-16">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 text-center mb-8 sm:mb-12 px-4">
              See below the TR consulting services that we provide:
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* Service 1 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Total Rewards Strategy and Philosophy Development and Implementation
                </h4>
              </div>

              {/* Service 2 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Job Architecture/Structure Design and Implementation
                </h4>
              </div>

              {/* Service 3 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Compensation Survey
                </h4>
              </div>

              {/* Service 4 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Pay Structure Development
                </h4>
              </div>

              {/* Service 5 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Annual Incentive Compensation Design and Implementation
                </h4>
              </div>

              {/* Service 6 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Sales Incentive Compensation Design and Implementation
                </h4>
              </div>

              {/* Service 7 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Comp 101 training for HRD/HRM/HRBPs and People Leaders
                </h4>
              </div>

              {/* Service 8 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Benefits Survey
                </h4>
              </div>

              {/* Service 9 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Benefits Plan Design and Implementation
                </h4>
              </div>

              {/* Service 10 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Benefits Strategy Development and Implementation
                </h4>
              </div>

              {/* Service 11 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Performance Development System
                </h4>
              </div>

              {/* Service 12 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Pay Equity Exercise (Quebec & Ontario)
                </h4>
              </div>

              {/* Service 13 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Total Rewards Policy Design and Guidance
                </h4>
              </div>

              {/* Service 14 */}
              <div className="border-l-4 border-blue-500 bg-blue-50 p-4 sm:p-6 rounded-lg">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  Reward and Recognition Programs Design and Implementation
                </h4>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 px-4">
              Ready to optimize/simplify/transform your Total Rewards?
            </h3>
            <p className="text-base sm:text-lg text-gray-600 mb-6 px-4">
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

      {/* French Language Services Section */}
      <div id="french-services-section" className="bg-gray-50 py-20">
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
                French Language <span className="text-lime-500">Services</span>
              </h2>
            </div>
            <div className="w-24 h-1 bg-lime-500 mx-auto mb-6"></div>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-4xl mx-auto px-4">
              Discover our comprehensive range of French language learning programs designed to 
              help you succeed in your personal and professional journey
            </p>
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-12 sm:mb-16">
            {/* Individual French Language Sessions */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="h-48 sm:h-64 bg-cover bg-center" style={{
                backgroundImage: `url('https://images.pexels.com/photos/4145190/pexels-photo-4145190.jpeg?auto=compress&cs=tinysrgb&w=800')`
              }}></div>
              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Individual French Language Sessions</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-6 leading-relaxed">
                  Our virtual individual one-on-one training sessions are tailored to meet your 
                  specific language goals and needs. Whether you're a beginner or looking to 
                  refine your skills, our experienced instructors will guide you through the process.
                </p>
                <button
                  onClick={handleBookClass}
                  className="w-full bg-lime-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105"
                >
                  SCHEDULE A SESSION
                </button>
              </div>
            </div>

            {/* Group French Language Sessions */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="h-48 sm:h-64 bg-cover bg-center" style={{
                backgroundImage: `url('https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg?auto=compress&cs=tinysrgb&w=800')`
              }}></div>
              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Group French Language Sessions</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-6 leading-relaxed">
                  At Flake Services, we strive to provide high-quality virtual French language 
                  training sessions in a group environment that fosters interaction and 
                  engagement. Our mission is to help groups achieve fluency in French for 
                  personal and professional growth wherever you live.
                </p>
                <button
                  onClick={handleBookClass}
                  className="w-full bg-blue-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105"
                >
                  SCHEDULE A SESSION
                </button>
              </div>
            </div>

            {/* Exam Preparation Support */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="h-48 sm:h-64 bg-cover bg-center" style={{
                backgroundImage: `url('https://images.pexels.com/photos/4145038/pexels-photo-4145038.jpeg?auto=compress&cs=tinysrgb&w=800')`
              }}></div>
              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Exam Preparation Support</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-6 leading-relaxed">
                  Are you planning to take or getting ready for a French language exam either 
                  for immigration or professional opportunity? Flake Services will support you 
                  in achieving your goals or dreams.
                </p>
                <button
                  onClick={handleBookClass}
                  className="w-full bg-yellow-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-yellow-600 transition-all duration-300 transform hover:scale-105"
                >
                  SCHEDULE A SESSION
                </button>
              </div>
            </div>

            {/* Corporate French Language Services */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="h-48 sm:h-64 bg-cover bg-center" style={{
                backgroundImage: `url('https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800')`
              }}></div>
              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Corporate French Language Services</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-6 leading-relaxed">
                  Flake Services provides language services to corporate executives or team 
                  members who want to improve their French speaking competencies to 
                  support business operations.
                </p>
                <button
                  onClick={handleBookClass}
                  className="w-full bg-gray-800 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-900 transition-all duration-300 transform hover:scale-105"
                >
                  TELL US YOUR NEEDS
                </button>
              </div>
            </div>
          </div>

          {/* Why Choose Our French Language Services */}
          <div className="bg-lime-500 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-12 text-center">
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-6 sm:mb-8">
              Why Choose Our French Language Services?
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 text-white">
              <div className="flex flex-col items-center">
                <div className="bg-white/20 p-4 rounded-full mb-4">
                  <User className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-lg sm:text-xl font-bold mb-3">Personalized Learning</h4>
                <p className="text-sm sm:text-base text-lime-100">
                  Tailored sessions that adapt to your learning pace, schedule, and specific goals
                </p>
              </div>
              
              <div className="flex flex-col items-center">
                <div className="bg-white/20 p-4 rounded-full mb-4">
                  <Clock className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-lg sm:text-xl font-bold mb-3">Flexible Scheduling</h4>
                <p className="text-sm sm:text-base text-lime-100">
                  Virtual sessions that fit your busy lifestyle with convenient time slots
                </p>
              </div>
              
              <div className="flex flex-col items-center">
                <div className="bg-white/20 p-4 rounded-full mb-4">
                  <BookOpen className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-lg sm:text-xl font-bold mb-3">Expert Instructors</h4>
                <p className="text-sm sm:text-base text-lime-100">
                  Learn from experienced French language professionals who understand your journey
                </p>
              </div>
            </div>
            
            <div className="mt-8 sm:mt-12">
              <button
                onClick={handleBookClass}
                className="bg-white text-lime-600 font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
              >
                Start Your French Learning Journey Today
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Us Section */}
      <div id="contact-section">
        <ContactUsSection />
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Social Media Section */}
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-lime-400 mb-4 sm:mb-6">Social Media</h3>
              <p className="text-sm sm:text-base text-gray-300 mb-4 sm:mb-6 leading-relaxed">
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
              <h3 className="text-lg sm:text-xl font-bold text-lime-400 mb-4 sm:mb-6">About Us</h3>
              <p className="text-sm sm:text-base text-gray-300 mb-4">
                Located in <span className="text-lime-400 font-medium">South Shore of Montreal, Quebec, Canada.</span>
              </p>
              <p className="text-sm sm:text-base text-gray-300 mb-4 sm:mb-6">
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
              <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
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
              <p className="text-sm text-gray-400">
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