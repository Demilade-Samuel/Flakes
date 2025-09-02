import React, { useState, useEffect } from 'react';
import { Calendar, Users, BookOpen, Building, ChevronDown, Menu, X, User, Shield } from 'lucide-react';
import { useUser } from './contexts/UserContext';
import AuthModal from './components/AuthModal';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import ServiceSelectionModal from './components/ServiceSelectionModal';
import BookingModal from './components/BookingModal';
import OurStorySection from './components/OurStorySection';
import UnderstandingJourneySection from './components/UnderstandingJourneySection';
import ContactUsSection from './components/ContactUsSection';
import PaymentSuccess from './components/PaymentSuccess';
import PaymentCancelled from './components/PaymentCancelled';

function App() {
  const { user, isAdmin, isLoading } = useUser();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUserDashboardOpen, setIsUserDashboardOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isServiceSelectionOpen, setIsServiceSelectionOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedServiceType, setSelectedServiceType] = useState<'individual' | 'group' | 'exam' | 'corporate'>('individual');
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServicesDropdownOpen, setIsServicesDropdownOpen] = useState(false);
  const [initialDashboardTab, setInitialDashboardTab] = useState<'profile' | 'bookings'>('profile');

  // Check for URL parameters on component mount and when URL changes
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    
    if (tab === 'bookings' && user) {
      setInitialDashboardTab('bookings');
      setIsUserDashboardOpen(true);
      // Clear the query parameter from the URL after processing
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [user, window.location.search]);

  // Handle payment success/cancelled routes
  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/payment-success') {
      // Don't render the main app, PaymentSuccess component will handle this
      return;
    }
    if (path === '/payment-cancelled') {
      // Don't render the main app, PaymentCancelled component will handle this
      return;
    }
  }, []);

  // Check if we're on payment pages
  const isPaymentPage = window.location.pathname === '/payment-success' || window.location.pathname === '/payment-cancelled';

  if (isPaymentPage) {
    if (window.location.pathname === '/payment-success') {
      return <PaymentSuccess />;
    }
    if (window.location.pathname === '/payment-cancelled') {
      return <PaymentCancelled />;
    }
  }

  const handleOpenUserDashboard = (tab: 'profile' | 'bookings' = 'profile') => {
    setInitialDashboardTab(tab);
    setIsUserDashboardOpen(true);
  };

  const handleCloseUserDashboard = () => {
    setIsUserDashboardOpen(false);
    setInitialDashboardTab('profile'); // Reset for next open
  };

  const handleBookClass = () => {
    if (!user) {
      setAuthModalMode('signup');
      setIsAuthModalOpen(true);
    } else {
      setIsServiceSelectionOpen(true);
    }
  };

  const handleSelectService = (serviceType: 'individual' | 'group' | 'exam' | 'corporate') => {
    setSelectedServiceType(serviceType);
    setIsServiceSelectionOpen(false);
    setIsBookingModalOpen(true);
  };

  const handleSignUpSuccessAndBook = () => {
    setIsAuthModalOpen(false);
    setTimeout(() => {
      setIsServiceSelectionOpen(true);
    }, 100);
  };

  const handleCorporateRequest = () => {
    setSelectedServiceType('corporate');
    setIsServiceSelectionOpen(false);
    setIsBookingModalOpen(true);
  };

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (isMobileMenuOpen && !target.closest('.mobile-menu-content') && !target.closest('.mobile-menu-button')) {
        setIsMobileMenuOpen(false);
      }
      if (isServicesDropdownOpen && !target.closest('.services-dropdown') && !target.closest('.services-dropdown-button')) {
        setIsServicesDropdownOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isMobileMenuOpen, isServicesDropdownOpen]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
    return () => document.body.classList.remove('modal-open');
  }, [isMobileMenuOpen]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm shadow-lg z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flakeservices Logo" 
                className="h-10 w-auto mr-3"
              />
              <span className="text-xl font-bold text-gray-900">Flakeservices</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <button
                className="text-gray-700 hover:text-lime-600 font-medium transition-colors"
              >
                Home
              </button>
              
              <button
                onClick={() => {
                  const ourStorySection = document.getElementById('our-story-section');
                  if (ourStorySection) {
                    ourStorySection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="text-gray-700 hover:text-lime-600 font-medium transition-colors"
              >
                About
              </button>
              
              {/* Services Dropdown */}
              <div className="relative services-dropdown">
                <button
                  onClick={() => setIsServicesDropdownOpen(!isServicesDropdownOpen)}
                  className="services-dropdown-button flex items-center text-gray-700 hover:text-lime-600 font-medium transition-colors"
                >
                  Services
                  <ChevronDown className={`ml-1 h-4 w-4 transition-transform ${isServicesDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isServicesDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 dropdown-menu">
                    <button
                      onClick={() => {
                        setIsServicesDropdownOpen(false);
                        handleBookClass();
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-lime-50 transition-colors"
                    >
                      <div className="font-medium text-gray-900">French Language Classes</div>
                      <div className="text-sm text-gray-500">Individual, group, and exam prep</div>
                    </button>
                    <button
                      onClick={() => {
                        setIsServicesDropdownOpen(false);
                        handleCorporateRequest();
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-lime-50 transition-colors"
                    >
                      <div className="font-medium text-gray-900">Corporate Training</div>
                      <div className="text-sm text-gray-500">Professional team training</div>
                    </button>
                    <button
                      onClick={() => {
                        setIsServicesDropdownOpen(false);
                        const trSection = document.getElementById('tr-services-section');
                        if (trSection) {
                          trSection.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-lime-50 transition-colors"
                    >
                      <div className="font-medium text-gray-900">Total Rewards Consulting</div>
                      <div className="text-sm text-gray-500">HR consulting services</div>
                    </button>
                  </div>
                )}
              </div>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  const contactSection = document.querySelector('.bg-cover.bg-center.bg-no-repeat');
                  if (contactSection) {
                    contactSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="text-gray-700 hover:text-lime-600 font-medium transition-colors"
              >
                Contact
              </a>

              {/* User Actions */}
              {user ? (
                <div className="flex items-center space-x-4">
                  {isAdmin && (
                    <button
                      onClick={() => setIsAdminDashboardOpen(true)}
                      className="flex items-center bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors font-medium"
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Admin
                    </button>
                  )}
                  <button
                    onClick={() => handleOpenUserDashboard('profile')}
                    className="flex items-center bg-lime-500 text-white px-4 py-2 rounded-lg hover:bg-lime-600 transition-colors font-medium"
                  >
                    <User className="h-4 w-4 mr-2" />
                    {user.firstName}
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => {
                      setAuthModalMode('signin');
                      setIsAuthModalOpen(true);
                    }}
                    className="bg-white text-gray-700 border border-gray-300 px-6 py-2 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setAuthModalMode('signup');
                      setIsAuthModalOpen(true);
                    }}
                    className="bg-lime-500 text-white px-6 py-2 rounded-lg hover:bg-lime-600 transition-colors font-medium"
                  >
                    Get Started
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden mobile-menu-button text-gray-700 hover:text-lime-600 transition-colors"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mobile-menu-overlay">
            <div className="mobile-menu-content bg-white border-t border-gray-200 px-4 py-6 space-y-4">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  const ourStorySection = document.getElementById('our-story-section');
                  if (ourStorySection) {
                    ourStorySection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="block w-full text-left text-gray-700 hover:text-lime-600 font-medium py-2 transition-colors"
              >
                About
              </button>
              
              <div className="border-t border-gray-200 pt-4">
                <p className="text-sm font-medium text-gray-500 mb-2">Services</p>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleBookClass();
                  }}
                  className="block w-full text-left text-gray-700 hover:text-lime-600 py-2 transition-colors"
                >
                  French Language Classes
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleCorporateRequest();
                  }}
                  className="block w-full text-left text-gray-700 hover:text-lime-600 py-2 transition-colors"
                >
                  Corporate Training
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    const trSection = document.getElementById('tr-services-section');
                    if (trSection) {
                      trSection.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="block w-full text-left text-gray-700 hover:text-lime-600 py-2 transition-colors"
                >
                  Total Rewards Consulting
                </button>
              </div>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  const contactSection = document.querySelector('.bg-cover.bg-center.bg-no-repeat');
                  if (contactSection) {
                    contactSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="block w-full text-left text-gray-700 hover:text-lime-600 font-medium py-2 transition-colors"
              >
                Contact
              </button>

              {user ? (
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  {isAdmin && (
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setIsAdminDashboardOpen(true);
                      }}
                      className="flex items-center w-full bg-red-500 text-white px-4 py-3 rounded-lg hover:bg-red-600 transition-colors font-medium"
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Admin Dashboard
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleOpenUserDashboard('profile');
                    }}
                    className="flex items-center w-full bg-lime-500 text-white px-4 py-3 rounded-lg hover:bg-lime-600 transition-colors font-medium"
                  >
                    <User className="h-4 w-4 mr-2" />
                    My Account
                  </button>
                </div>
              ) : (
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setAuthModalMode('signin');
                      setIsAuthModalOpen(true);
                    }}
                    className="block w-full text-left text-gray-700 hover:text-lime-600 font-medium py-2 transition-colors"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      setAuthModalMode('signup');
                      setIsAuthModalOpen(true);
                    }}
                    className="w-full bg-lime-500 text-white px-6 py-3 rounded-lg hover:bg-lime-600 transition-colors font-medium"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>


      {/* Main Content */}
      <>
        {/* Hero Section */}
        <div 
          className="relative min-h-screen bg-cover bg-center bg-no-repeat flex items-center"
          style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('https://images.pexels.com/photos/3184433/pexels-photo-3184433.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')`
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
            <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-16">
              {/* First Section - Workforce */}
              <div className="text-center">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 whitespace-nowrap">
                  Motivate & Engage Your <span className="text-blue-400">Workforce</span>
                </h1>
                <p className="text-lg sm:text-xl md:text-2xl mb-8 max-w-4xl mx-auto leading-relaxed px-4 text-gray-200">
                  with business-oriented and simplified Total Rewards (TR) strategy
                </p>
                <button
                  onClick={() => {
                    const trSection = document.getElementById('tr-services-section');
                    if (trSection) {
                      trSection.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="bg-blue-500 text-white font-bold px-8 py-4 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 shadow-lg text-lg flex items-center mx-auto"
                >
                  <BookOpen className="h-5 w-5 mr-2" />
                  Explore TR Services
                </button>
              </div>

              {/* Second Section - French Language */}
              <div className="text-center">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 whitespace-nowrap">
                  Unlock Your <span className="text-lime-400">French Language</span> Skills
                </h1>
                <div className="space-y-4 mb-8 max-w-4xl mx-auto px-4">
                  <p className="text-lg sm:text-xl md:text-2xl text-gray-200">
                    Have you just migrated to a French-speaking city, province or country?
                  </p>
                  <p className="text-lg sm:text-xl md:text-2xl text-gray-200">
                    Are you looking to grow your career in a French-speaking work environment?
                  </p>
                  <p className="text-lg sm:text-xl md:text-2xl text-lime-300 font-medium">
                    At Flake Services, learn French language at your pace, convenience, ability and affordability.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center px-4">
                  <button
                    onClick={() => {
                      setAuthModalMode('signin');
                      setIsAuthModalOpen(true);
                    }}
                    className="bg-white text-gray-800 font-bold px-8 py-4 rounded-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg text-lg border border-gray-300"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setAuthModalMode('signup');
                      setIsAuthModalOpen(true);
                    }}
                    className="bg-lime-500 text-white font-bold px-8 py-4 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 shadow-lg text-lg"
                  >
                    Sign Up Free
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Our Story Section */}
        <OurStorySection />

        {/* We Understand Your Journey Section */}
        <UnderstandingJourneySection onStartFrenchJourney={handleBookClass} />

        {/* French Language Services Section */}
        <div className="py-16 sm:py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 px-4">
                French Language <span className="text-lime-500">Services</span>
              </h2>
              <div className="w-24 h-1 bg-lime-500 mx-auto mb-6"></div>
              <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto px-4">
                Choose from our comprehensive range of French language learning options, designed to meet your specific needs and schedule.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {/* Individual Classes */}
              <div className="bg-white rounded-xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-t-4 border-lime-500">
                <div className="text-center">
                  <div className="bg-lime-100 p-4 rounded-full w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                    <User className="h-8 w-8 text-lime-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Individual Sessions</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    One-on-one personalized training sessions tailored to your specific language goals and needs.
                  </p>
                  <div className="text-3xl font-bold text-lime-600 mb-6">C$1</div>
                  <button
                    onClick={() => handleSelectService('individual')}
                    className="w-full bg-lime-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105"
                  >
                    Book Individual
                  </button>
                </div>
              </div>

              {/* Group Classes */}
              <div className="bg-white rounded-xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-t-4 border-blue-500">
                <div className="text-center">
                  <div className="bg-blue-100 p-4 rounded-full w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Group Sessions</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    Interactive group sessions that foster engagement and collaborative learning.
                  </p>
                  <div className="text-3xl font-bold text-blue-600 mb-6">C$200</div>
                  <button
                    onClick={() => handleSelectService('group')}
                    className="w-full bg-blue-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105"
                  >
                    Book Group
                  </button>
                </div>
              </div>

              {/* Exam Preparation */}
              <div className="bg-white rounded-xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-t-4 border-yellow-500">
                <div className="text-center">
                  <div className="bg-yellow-100 p-4 rounded-full w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                    <BookOpen className="h-8 w-8 text-yellow-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Exam Preparation</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    Specialized preparation support for French language exams and certifications.
                  </p>
                  <div className="text-3xl font-bold text-yellow-600 mb-6">C$100</div>
                  <button
                    onClick={() => handleSelectService('exam')}
                    className="w-full bg-yellow-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-yellow-600 transition-all duration-300 transform hover:scale-105"
                  >
                    Book Exam Prep
                  </button>
                </div>
              </div>

              {/* Corporate Training */}
              <div className="bg-white rounded-xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border-t-4 border-gray-600">
                <div className="text-center">
                  <div className="bg-gray-100 p-4 rounded-full w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                    <Building className="h-8 w-8 text-gray-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Corporate Training</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    Professional French language services for corporate executives and teams.
                  </p>
                  <div className="text-3xl font-bold text-gray-600 mb-6">Custom</div>
                  <button
                    onClick={() => handleSelectService('corporate')}
                    className="w-full bg-gray-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-700 transition-all duration-300 transform hover:scale-105"
                  >
                    Request Quote
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Total Rewards Services Section */}
        <div id="tr-services-section" className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 px-4">
                Total Rewards <span className="text-blue-600">Consulting</span>
              </h2>
              <div className="w-24 h-1 bg-blue-600 mx-auto mb-6"></div>
              <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed px-4">
                Comprehensive Total Rewards consulting services to help businesses of all sizes optimize their workforce engagement, compensation strategies, and employee benefits programs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {/* Compensation Strategy */}
              <div className="bg-blue-50 rounded-xl p-6 sm:p-8 border border-blue-200 hover:shadow-lg transition-all duration-300">
                <div className="text-center">
                  <div className="bg-blue-500 text-white p-4 rounded-lg mb-6 inline-block">
                    <Calendar className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Compensation Strategy</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Develop competitive compensation frameworks that attract and retain top talent while aligning with your business objectives.
                  </p>
                </div>
              </div>

              {/* Benefits Design */}
              <div className="bg-green-50 rounded-xl p-6 sm:p-8 border border-green-200 hover:shadow-lg transition-all duration-300">
                <div className="text-center">
                  <div className="bg-green-500 text-white p-4 rounded-lg mb-6 inline-block">
                    <Users className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Benefits Design</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Create comprehensive benefits packages that support employee wellbeing and enhance your total rewards offering.
                  </p>
                </div>
              </div>

              {/* Workforce Engagement */}
              <div className="bg-purple-50 rounded-xl p-6 sm:p-8 border border-purple-200 hover:shadow-lg transition-all duration-300">
                <div className="text-center">
                  <div className="bg-purple-500 text-white p-4 rounded-lg mb-6 inline-block">
                    <BookOpen className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Workforce Engagement</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Implement strategies to boost employee motivation, satisfaction, and overall organizational performance.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center mt-12">
              <a
                href="mailto:reachout@flakeservices.com"
                className="inline-block bg-blue-600 text-white font-bold px-8 py-4 rounded-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Get TR Consulting Quote
              </a>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <ContactUsSection />
      </>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onSignUpSuccessAndBook={handleSignUpSuccessAndBook}
      />

      <UserDashboard
        isOpen={isUserDashboardOpen}
        onClose={handleCloseUserDashboard}
        onOpenServiceSelection={() => setIsServiceSelectionOpen(true)}
        initialTab={initialDashboardTab}
      />

      <AdminDashboard
        isOpen={isAdminDashboardOpen}
        onClose={() => setIsAdminDashboardOpen(false)}
      />

      <ServiceSelectionModal
        isOpen={isServiceSelectionOpen}
        onClose={() => setIsServiceSelectionOpen(false)}
        onSelectService={handleSelectService}
      />

      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        serviceType={selectedServiceType}
      />
    </div>
  );
}

export default App;