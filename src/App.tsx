import React, { useState, useEffect } from 'react';
import { useRef } from 'react';
import { Calendar, Users, BookOpen, Building, ChevronDown, Menu, X, User, Shield, ClipboardList } from 'lucide-react';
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
import Footer from './components/Footer';
import AboutPage from './components/AboutPage';

function App() {
  const { user, isAdmin, isLoading } = useUser();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAboutPageOpen, setIsAboutPageOpen] = useState(false);
  const [isUserDashboardOpen, setIsUserDashboardOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isServiceSelectionOpen, setIsServiceSelectionOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedServiceType, setSelectedServiceType] = useState<'individual' | 'group' | 'exam' | 'corporate'>('individual');
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [isNewMobileMenuOpen, setIsNewMobileMenuOpen] = useState(false);
  const [isServicesDropdownOpen, setIsServicesDropdownOpen] = useState(false);
  const [initialDashboardTab, setInitialDashboardTab] = useState<'profile' | 'bookings'>('profile');
  const mobileMenuRef = useRef<HTMLDivElement>(null);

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

  // Force refresh data when returning from payment
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && user) {
        // Page became visible again - might be returning from payment
        console.log('App: Page became visible, checking for data refresh');
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('forceBookingsRefresh'));
        }, 1000);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user]);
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
    // Check if user is authenticated first
    if (!user) {
      // User not signed in - prompt them to sign up
      setAuthModalMode('signup');
      setIsAuthModalOpen(true);
      setIsServiceSelectionOpen(false);
    } else {
      // User is signed in - proceed with service selection
      setSelectedServiceType(serviceType);
      setIsServiceSelectionOpen(false);
      setIsBookingModalOpen(true);
    }
  };

  const handleSignUpSuccessAndBook = () => {
    setIsAuthModalOpen(false);
    setTimeout(() => {
      setIsServiceSelectionOpen(true);
    }, 100);
  };

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (isServicesDropdownOpen && !target.closest('.services-dropdown') && !target.closest('.services-dropdown-button')) {
        setIsServicesDropdownOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isServicesDropdownOpen]);

  // New click-outside detection for mobile menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node) && isNewMobileMenuOpen) {
        setIsNewMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isNewMobileMenuOpen]);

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
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center hover:opacity-80 transition-opacity"
            >
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flakeservices Logo" 
                className="h-10 w-auto mr-3"
              />
              <span className="text-xl font-bold text-gray-900">Flakeservices</span>
            </button>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="text-gray-700 hover:text-lime-600 font-medium transition-colors"
              >
                Home
              </button>
              
              <button
                onClick={() => {
                  setIsAboutPageOpen(true);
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
                        const frenchSection = document.getElementById('french-services-section');
                        if (frenchSection) {
                          frenchSection.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-lime-50 transition-colors"
                    >
                      <div className="font-medium text-gray-900">French Language Services</div>
                      <div className="text-sm text-gray-500">Individual, group, and exam prep classes</div>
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
                      <div className="font-bold text-gray-900">Total Rewards (TR) Consulting Services</div>
                      <div className="text-sm text-gray-500">Consulting for workforce engagement</div>
                    </button>
                  </div>
                )}
              </div>

              <a
                href="#contact-us-section"
                onClick={(e) => {
                  e.preventDefault();
                  const contactSection = document.getElementById('contact-us-section');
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
              onClick={() => setIsNewMobileMenuOpen(!isNewMobileMenuOpen)}
              className="md:hidden mobile-menu-button text-gray-700 hover:text-lime-600 transition-colors"
            >
              {isNewMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* New Mobile Menu - Inside nav */}
          {isNewMobileMenuOpen && (
            <div 
              ref={mobileMenuRef}
              className="absolute top-full left-0 right-0 bg-white shadow-lg border-t border-gray-200 z-50 md:hidden"
            >
              <div className="px-4 py-6 space-y-4">
                <button
                  onClick={() => {
                    setIsNewMobileMenuOpen(false);
                    setIsAboutPageOpen(true);
                  }}
                  className="w-full text-left text-gray-700 hover:text-lime-600 font-medium py-4 px-4 rounded-lg hover:bg-lime-50 transition-colors border-b border-gray-100"
                >
                  About
                </button>
                
                <div className="space-y-2">
                  <p className="text-sm font-bold text-gray-900 px-4 py-2">Services</p>
                  <button
                    onClick={() => {
                      setIsNewMobileMenuOpen(false);
                      const frenchSection = document.getElementById('french-services-section');
                      if (frenchSection) {
                        frenchSection.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="w-full text-left text-gray-700 hover:text-lime-600 py-3 px-8 rounded-lg hover:bg-lime-50 transition-colors"
                  >
                    French Language Classes
                  </button>
                  <button
                    onClick={() => {
                      setIsNewMobileMenuOpen(false);
                      const trSection = document.getElementById('tr-services-section');
                      if (trSection) {
                        trSection.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="w-full text-left text-gray-700 hover:text-lime-600 py-3 px-8 rounded-lg hover:bg-lime-50 transition-colors"
                  >
                    Total Rewards Consulting
                  </button>
                </div>

                <button
                  onClick={() => {
                    setIsNewMobileMenuOpen(false);
                    const contactSection = document.getElementById('contact-us-section');
                    if (contactSection) {
                      contactSection.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="w-full text-left text-gray-700 hover:text-lime-600 font-medium py-4 px-4 rounded-lg hover:bg-lime-50 transition-colors border-b border-gray-100"
                >
                  Contact
                </button>

                {user ? (
                  <div className="pt-4 space-y-3">
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setIsNewMobileMenuOpen(false);
                          setIsAdminDashboardOpen(true);
                        }}
                        className="w-full bg-red-500 text-white px-6 py-4 rounded-lg hover:bg-red-600 transition-colors font-medium text-center flex items-center justify-center"
                      >
                        <Shield className="h-5 w-5 mr-2" />
                        Admin Dashboard
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setIsNewMobileMenuOpen(false);
                        handleOpenUserDashboard('profile');
                      }}
                      className="w-auto bg-lime-500 text-white px-6 py-4 rounded-lg hover:bg-lime-600 transition-colors font-medium text-center flex items-center justify-center"
                    >
                      <User className="h-5 w-5 mr-2" />
                      My Account
                    </button>
                  </div>
                ) : (
                  <div className="pt-4 space-y-3">
                    <button
                      onClick={() => {
                        setIsNewMobileMenuOpen(false);
                        setAuthModalMode('signin');
                        setIsAuthModalOpen(true);
                      }}
                      className="w-full bg-gray-100 text-gray-700 hover:text-lime-600 font-medium py-4 px-6 rounded-lg hover:bg-lime-50 transition-colors text-center"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => {
                        setIsNewMobileMenuOpen(false);
                        setAuthModalMode('signup');
                        setIsAuthModalOpen(true);
                      }}
                      className="w-full bg-lime-500 text-white px-6 py-4 rounded-lg hover:bg-lime-600 transition-colors font-medium text-center"
                    >
                      Sign Up
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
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
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 sm:mb-6 px-4 leading-tight">
                  Motivate & Engage Your <span className="text-blue-400">Workforce</span>
                </h1>
                <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-6 sm:mb-8 max-w-4xl mx-auto leading-relaxed px-4 text-gray-200">
                  with business-oriented and simplified Total Rewards (TR) strategy
                </p>
                <button
                  onClick={() => {
                    const trSection = document.getElementById('tr-services-section');
                    if (trSection) {
                      trSection.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="bg-blue-500 text-white font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 shadow-lg text-base sm:text-lg flex items-center mx-auto"
                >
                  <BookOpen className="h-5 w-5 mr-2" />
                  Explore TR Services
                </button>
              </div>

              {/* Second Section - French Language */}
              <div className="text-center">
                <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold mb-4 sm:mb-6 px-4 leading-tight">
                  Unlock Your <span className="text-lime-400">French Language</span> Skills
                </h1>
                <div className="mb-6 sm:mb-8 max-w-4xl mx-auto px-4 space-y-2 sm:space-y-3">
                  <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-200 leading-relaxed text-center">
                    Have you just migrated to a French-speaking city, province or country?
                  </p>
                  <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-200 leading-relaxed text-center">
                    Are you looking to grow your career in a French-speaking work environment?
                  </p>
                  <p className="text-sm sm:text-base md:text-lg lg:text-xl text-lime-300 font-medium leading-relaxed text-center">
                    At Flake Services, learn French language at your pace, convenience, ability and affordability.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4 max-w-md sm:max-w-none mx-auto">
                  {!user && (
                    <>
                      <button
                        onClick={() => {
                          setAuthModalMode('signin');
                          setIsAuthModalOpen(true);
                        }}
                        className="bg-white text-gray-800 font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg text-base sm:text-lg border border-gray-300"
                      >
                        Sign In
                      </button>
                      <button
                        onClick={() => {
                          setAuthModalMode('signup');
                          setIsAuthModalOpen(true);
                        }}
                        className="bg-lime-500 text-white font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 shadow-lg text-base sm:text-lg"
                      >
                        Sign Up Free
                      </button>
                    </>
                  )}
                  {user && (
                    <button
                      onClick={() => handleOpenUserDashboard('profile')}
                      className="flex items-center justify-center w-auto bg-lime-500 text-white px-4 py-3 rounded-lg hover:bg-lime-600 transition-colors font-medium"
                    >
                      <User className="h-5 w-5 mr-2" />
                      My Account
                    </button>
                  )}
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
        <div id="french-services-section" className="py-16 sm:py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 px-4">
                French Language <span className="text-lime-500">Services</span>
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto px-4">
                Choose from our comprehensive range of French language learning options, designed to meet your specific needs and schedule.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
              {/* Individual Classes */}
              <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden">
                <img 
                  src="https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
                  alt="Individual French Language Sessions"
                  className="rounded-t-xl object-cover h-48 w-full"
                />
                <div className="p-6 sm:p-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Individual French Language Sessions</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    Our virtual individual one-on-one training sessions are tailored to meet your specific language goals and needs. Whether you're a beginner or looking to refine your skills, our experienced instructors will guide you through the process.
                  </p>
                  <button
                    onClick={() => handleSelectService('individual')}
                    className="w-full bg-lime-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105"
                  >
                    SCHEDULE A SESSION
                  </button>
                </div>
              </div>

              {/* Group Classes */}
              <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden">
                <img 
                  src="https://images.pexels.com/photos/3184433/pexels-photo-3184433.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
                  alt="Group French Language Sessions"
                  className="rounded-t-xl object-cover h-48 w-full"
                />
                <div className="p-6 sm:p-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Group French Language Sessions</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    At Flake Services, we strive to provide high-quality virtual French language training sessions in a group environment that fosters interaction and engagement. Our mission is to help groups achieve fluency in French for personal and professional growth wherever you live.
                  </p>
                  <button
                    onClick={() => handleSelectService('group')}
                    className="w-full bg-blue-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105"
                  >
                    SCHEDULE A SESSION
                  </button>
                </div>
              </div>

              {/* Exam Preparation */}
              <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden">
                <img 
                  src="https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
                  alt="Exam Preparation Support"
                  className="rounded-t-xl object-cover h-48 w-full"
                />
                <div className="p-6 sm:p-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Exam Preparation Support</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    Are you planning to take or getting ready for a French language exam either for immigration or professional opportunity? Flake Services will support you in achieving your goals or dreams.
                  </p>
                  <button
                    onClick={() => handleSelectService('exam')}
                    className="w-full bg-yellow-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-yellow-600 transition-all duration-300 transform hover:scale-105"
                  >
                    SCHEDULE A SESSION
                  </button>
                </div>
              </div>

              {/* Corporate French Language Services */}
              <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden">
                <img 
                  src="https://images.pexels.com/photos/3184360/pexels-photo-3184360.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
                  alt="Corporate French Language Services"
                  className="rounded-t-xl object-cover h-48 w-full"
                />
                <div className="p-6 sm:p-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Corporate French Language Services</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    Flake Services provides language services to corporate executives who want to improve their French speaking competencies to support business operations.
                  </p>
                  <button
                    onClick={() => handleSelectService('corporate')}
                    className="w-full bg-gray-800 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-900 transition-all duration-300 transform hover:scale-105"
                  >
                    TELL US YOUR NEEDS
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
              <div className="flex items-center justify-center mb-4">
                <div className="text-lime-500 mr-3">
                  <svg className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"/>
                    <path d="M19 15L20.09 18.26L24 19L20.09 19.74L19 23L17.91 19.74L14 19L17.91 18.26L19 15Z"/>
                    <path d="M5 15L6.09 18.26L10 19L6.09 19.74L5 23L3.91 19.74L0 19L3.91 18.26L5 15Z"/>
                  </svg>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900">
                  Total Rewards (TR) <span className="text-blue-500 border-b-4 border-blue-500">Consulting Services</span>
                </h2>
              </div>
            </div>

            {/* Our Expertise Section */}
            <div className="border-l-4 border-blue-500 bg-blue-50 pl-8 p-6 mb-12 rounded-r-lg">
              <div className="flex items-center mb-4">
                <div className="bg-blue-500 text-white p-3 rounded-lg mr-4">
                  <ClipboardList className="h-6 w-6" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Our Expertise</h3>
              </div>
              <p className="text-lg text-gray-700 leading-relaxed">
                We have a team with deep and trusted expertise of global Total Rewards (TR) strategy, philosophy, tools/processes design, policies draft, programs, training and project implementation in multiple industries across Americas, Asia Pacific, Europe, North Africa and Sub Sahara Africa.
              </p>
            </div>

            {/* Services Introduction */}
            <div className="text-center mb-12">
              <p className="text-xl font-semibold text-gray-900">
                See below the TR consulting services that we provide:
              </p>
            </div>

            {/* TR Services Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {/* Service Item 1 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Total Rewards Strategy and Philosophy Development and Implementation
                </h3>
              </div>

              {/* Service Item 2 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Job Architecture/Structure Design and Implementation
                </h3>
              </div>

              {/* Service Item 3 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Compensation Survey
                </h3>
              </div>

              {/* Service Item 4 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Pay Structure Development
                </h3>
              </div>

              {/* Service Item 5 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Annual Incentive Compensation Design and Implementation
                </h3>
              </div>

              {/* Service Item 6 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Sales Incentive Compensation Design and Implementation
                </h3>
              </div>

              {/* Service Item 7 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Comp 101 training for HRD/HRM/HRBPs and People Leaders
                </h3>
              </div>

              {/* Service Item 8 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Benefits Survey
                </h3>
              </div>

              {/* Service Item 9 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Benefits Plan Design and Implementation
                </h3>
              </div>

              {/* Service Item 10 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Benefits Strategy Development and Implementation
                </h3>
              </div>

              {/* Service Item 11 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Performance Development System
                </h3>
              </div>

              {/* Service Item 12 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Pay Equity Exercise (Quebec & Ontario)
                </h3>
              </div>

              {/* Service Item 13 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Total Rewards Policy Design and Guidance
                </h3>
              </div>

              {/* Service Item 14 */}
              <div className="bg-blue-50 border-l-4 border-blue-500 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
                <h3 className="text-lg font-bold text-gray-900">
                  Reward and Recognition Programs Design and Implementation
                </h3>
              </div>
            </div>

            {/* Call to Action */}
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Ready to optimize/simplify/transform your Total Rewards?
              </h3>
              <p className="text-lg text-gray-600">
                Contact us for a TR Audit/Analysis/Enquiry: <a href="mailto:reachout@flakeservices.com" className="text-blue-600 hover:text-blue-800 underline">reachout@flakeservices.com</a>
              </p>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <ContactUsSection />

        {/* Footer */}
        <Footer />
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

      <AboutPage
        isOpen={isAboutPageOpen}
        onClose={() => setIsAboutPageOpen(false)}
      />
    </div>
  );
}

export default App;