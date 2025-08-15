import React from 'react';
import { useState } from 'react';
import { ChevronDown, Users, BookOpen, Globe, Facebook, Instagram, Mail, Phone, MessageSquare, User, LogIn, UserPlus, Shield, Briefcase, Languages, Menu, X } from 'lucide-react';
import BookingModal from './components/BookingModal';
import AuthModal from './components/AuthModal';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import ServiceSelectionModal from './components/ServiceSelectionModal';
import AboutPage from './components/AboutPage';
import PaymentSuccess from './components/PaymentSuccess';
import PaymentCancelled from './components/PaymentCancelled';
import { useUser } from './contexts/UserContext';

function App() {
  const { user, isAdmin } = useUser();
  
  // Debug admin status for troubleshooting
  if (user) {
    console.log('🔍 [ADMIN_DEBUG] User:', user.email, 'isAdmin from context:', isAdmin, 'user.isAdmin property:', user.isAdmin);
    console.log('🔍 [ADMIN_DEBUG] Should show admin button:', isAdmin);
  }
  
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [isUserDashboardOpen, setIsUserDashboardOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isServiceSelectionModalOpen, setIsServiceSelectionModalOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<'individual' | 'group' | 'exam' | 'corporate'>('individual');
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [isAboutPageOpen, setIsAboutPageOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Check if we're on payment success or cancelled pages
  const currentPath = window.location.pathname;
  const isPaymentSuccess = currentPath === '/payment-success';
  const isPaymentCancelled = currentPath === '/payment-cancelled';

  // Render payment pages if on those routes
  if (isPaymentSuccess) {
    return <PaymentSuccess />;
  }

  if (isPaymentCancelled) {
    return <PaymentCancelled />;
  }

  const scrollToServices = () => {
    const servicesSection = document.getElementById('services');
    if (servicesSection) {
      servicesSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToHRServices = () => {
    const hrServicesSection = document.getElementById('hr-services');
    if (hrServicesSection) {
      hrServicesSection.scrollIntoView({ behavior: 'smooth' });
    }
    setServicesDropdownOpen(false);
  };

  const scrollToFrenchServices = () => {
    const frenchServicesSection = document.getElementById('services');
    if (frenchServicesSection) {
      frenchServicesSection.scrollIntoView({ behavior: 'smooth' });
    }
    setServicesDropdownOpen(false);
  };

  const scrollToAbout = () => {
    setIsAboutPageOpen(true);
  };

  const openBookingModal = (serviceType: 'individual' | 'group' | 'exam' | 'corporate') => {
    if (!user) {
      // User not signed in, prompt them to sign up first
      setAuthMode('signup');
      setIsAuthModalOpen(true);
    } else {
      // User is signed in, proceed with booking
      setSelectedService(serviceType);
      setIsBookingModalOpen(true);
    }
  };

  const openAuthModal = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleSignUpSuccessAndBook = () => {
    setIsAuthModalOpen(false);
    setIsServiceSelectionModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flakeservices Logo" 
                className="h-8 w-8 mr-2"
              />
              <span className="ml-2 text-xl font-bold text-gray-900">Flakeservices</span>
            </div>
            <div className="hidden lg:flex items-center space-x-6">
              <a href="#home" className="text-gray-700 hover:text-lime-500 transition-colors">Home</a>
              
              {/* Services Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setServicesDropdownOpen(!servicesDropdownOpen);
                  }}
                  className="flex items-center text-gray-700 hover:text-lime-500 transition-colors"
                >
                  Services
                  <ChevronDown className={`ml-1 h-4 w-4 transition-transform ${servicesDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {servicesDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <a
                      href="#hr-services"
                      onClick={scrollToHRServices}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center transition-colors"
                    >
                      <Briefcase className="h-5 w-5 text-blue-500 mr-3" />
                      <div>
                        <div className="font-medium text-gray-900 underline">TR Services</div>
                        <div className="text-sm text-gray-500">Total Rewards consulting</div>
                      </div>
                    </a>
                    <a
                      href="#services"
                      onClick={scrollToFrenchServices}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center transition-colors"
                    >
                      <Languages className="h-5 w-5 text-lime-500 mr-3" />
                      <div>
                        <div className="font-medium text-gray-900 underline">French Language Sessions</div>
                        <div className="text-sm text-gray-500">Individual & group classes</div>
                      </div>
                    </a>
                  </div>
                )}
              </div>

              {/* About Link */}
              <button
                onClick={scrollToAbout}
                className="text-gray-700 hover:text-lime-500 transition-colors"
              >
                About
              </button>
              
              <a href="#contact" className="text-gray-700 hover:text-lime-500 transition-colors">Contact</a>
              
              {user ? (
                <div className="flex items-center space-x-4">
                  <span className="text-gray-700">Welcome, {user.firstName}!</span>
                  {isAdmin && (
                    <button
                      onClick={() => setIsAdminDashboardOpen(true)}
                      className="bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 transition-colors flex items-center text-sm"
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Admin
                    </button>
                  )}
                  <button
                    onClick={() => setIsUserDashboardOpen(true)}
                    className="bg-lime-500 text-white px-3 py-2 rounded-lg hover:bg-lime-600 transition-colors text-sm"
                  >
                    My Account
                  </button>
                </div>
              ) : null}
            </div>

            {/* Mobile menu button */}
            <div className="lg:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-gray-700 hover:text-lime-500 transition-colors p-2"
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-200">
            <div className="px-4 py-2 space-y-1">
              <a 
                href="#home" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-gray-700 hover:text-lime-500 hover:bg-gray-50 rounded-md transition-colors"
              >
                Home
              </a>
              
              {/* Mobile Services Section */}
              <div className="px-3 py-2">
                <p className="text-gray-900 font-medium mb-2">Services</p>
                <div className="pl-4 space-y-1">
                  <a
                    href="#hr-services"
                    onClick={() => {
                      scrollToHRServices();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center px-3 py-2 text-gray-600 hover:text-blue-500 hover:bg-gray-50 rounded-md transition-colors"
                  >
                    <Briefcase className="h-4 w-4 mr-2" />
                    TR Services
                  </a>
                  <a
                    href="#services"
                    onClick={() => {
                      scrollToFrenchServices();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center px-3 py-2 text-gray-600 hover:text-lime-500 hover:bg-gray-50 rounded-md transition-colors"
                  >
                    <Languages className="h-4 w-4 mr-2" />
                    French Language Sessions
                  </a>
                </div>
              </div>
              
              <button
                onClick={() => {
                  scrollToAbout();
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-lime-500 hover:bg-gray-50 rounded-md transition-colors"
              >
                About
              </button>
              
              <a 
                href="#contact" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-gray-700 hover:text-lime-500 hover:bg-gray-50 rounded-md transition-colors"
              >
                Contact
              </a>
              
              {/* Mobile User Actions */}
              {user ? (
                <div className="border-t border-gray-200 pt-2 mt-2">
                  <p className="px-3 py-2 text-gray-600 text-sm">Welcome, {user.firstName}!</p>
                  {isAdmin && (
                    <button
                      onClick={() => {
                        setIsAdminDashboardOpen(true);
                        setIsMobileMenuOpen(false);
                      }}
                      className="flex items-center w-full px-3 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Admin Dashboard
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setIsUserDashboardOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center w-full px-3 py-2 text-lime-600 hover:bg-lime-50 rounded-md transition-colors"
                  >
                    <User className="h-4 w-4 mr-2" />
                    My Account
                  </button>
                </div>
              ) : (
                <div className="border-t border-gray-200 pt-2 mt-2 space-y-1">
                  <button
                    onClick={() => {
                      openAuthModal('signin');
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center w-full px-3 py-2 text-lime-600 hover:bg-lime-50 rounded-md transition-colors"
                  >
                    <LogIn className="h-4 w-4 mr-2" />
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      openAuthModal('signup');
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center w-full px-3 py-2 text-lime-600 hover:bg-lime-50 rounded-md transition-colors font-medium"
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Sign Up Free
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.pexels.com/photos/4145190/pexels-photo-4145190.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" 
            alt="Online French learning class" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-lime-500/20 to-blue-500/20"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-8">
          {/* HR Services Section */}
          <div className="mb-12">
            <div className="flex items-center justify-center mb-8">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flakeservices Logo" 
                className="h-12 w-12 mr-4"
              />
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-tight">
                Motivate & Engage Your <span className="text-blue-400">Workforce</span>
              </h1>
            </div>
            
            <div className="max-w-3xl mx-auto mb-8">
              <p className="text-base sm:text-lg md:text-xl text-gray-200 mb-8 leading-relaxed">
                with business-oriented and simplified Total Rewards (TR) strategy
              </p>
            </div>

            {/* HR Services CTA */}
            <div className="mb-8">
              <button 
                onClick={scrollToHRServices}
                className="group relative px-6 sm:px-8 py-3 sm:py-4 bg-blue-500 text-white font-bold text-base sm:text-lg rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <div className="absolute inset-0 bg-blue-400 rounded-lg opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                <div className="relative flex items-center">
                  <Briefcase className="mr-2 h-5 w-5" />
                  Explore TR Services
                </div>
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="w-24 h-0.5 bg-white/30 mx-auto mb-12"></div>

          {/* French Language Section */}
          <div className="mb-12">
            <div className="flex items-center justify-center mb-8">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flakeservices Logo" 
                className="h-12 w-12 mr-4"
              />
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight">
                Unlock Your <span className="text-lime-400">French Language</span> Skills
              </h2>
            </div>
            
            <div className="max-w-3xl mx-auto mb-8">
              <p className="text-base sm:text-lg md:text-xl text-gray-200 mb-6 leading-relaxed">
                Have you just migrated to a French-speaking city, province or country?
              </p>
              <p className="text-base sm:text-lg md:text-xl text-gray-200 mb-6 leading-relaxed">
                Are you looking to grow your career in a French-speaking work environment?
              </p>
              <p className="text-sm sm:text-base md:text-lg text-lime-200 font-medium">
                At Flake Services, learn French language at your pace, convenience, ability and affordability.
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            {user ? (
              <button 
                onClick={() => setIsUserDashboardOpen(true)}
                className="group relative px-6 sm:px-8 py-3 sm:py-4 bg-lime-500 text-black font-bold text-base sm:text-lg rounded-lg hover:bg-lime-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <div className="absolute inset-0 bg-yellow-400 rounded-lg opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                <div className="relative flex items-center">
                  <User className="mr-2 h-5 w-5" />
                  My Dashboard
                </div>
              </button>
            ) : (
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openAuthModal('signin');
                  }}
                  className="px-6 sm:px-8 py-3 sm:py-4 bg-white text-lime-600 font-bold text-base sm:text-lg rounded-lg border-2 border-lime-500 hover:bg-lime-50 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center"
                >
                  <LogIn className="mr-2 h-5 w-5" />
                  Sign In
                </button>
                
                <button 
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openAuthModal('signup');
                  }}
                  className="relative px-6 sm:px-8 py-3 sm:py-4 bg-lime-500 text-black font-bold text-base sm:text-lg rounded-lg hover:bg-lime-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl animate-pulse flex items-center justify-center"
                >
                  <UserPlus className="mr-2 h-5 w-5" />
                  Sign Up Free
                  <div className="absolute inset-0 rounded-lg border-2 border-lime-300 animate-ping pointer-events-none"></div>
                </button>
              </div>
            )}

          </div>

          {/* Scroll Indicator */}
          <div onClick={scrollToServices} className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce cursor-pointer">
            <ChevronDown className="h-8 w-8 text-white" />
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section id="our-story" className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center mb-6">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flakeservices Logo" 
                className="h-12 w-12 mr-4"
              />
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900">
                Our <span className="text-lime-500">Story</span>
              </h2>
            </div>
            <div className="w-24 h-1 bg-lime-500 mx-auto rounded-full"></div>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-8 shadow-lg border-l-4 border-lime-500">
                <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-6">
                  We have engaged many business owners whose businesses are struggling with workforce motivation and engagement, thus negatively impacting productivity and profitability. Some businesses do not have TR policies/processes/tools while others have complex sales commission/bonus not understood by the workforce and in turn does not drive the desired business growth.
                </p>
                
                <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-6">
                  At the community level for language integration, we have interacted with individuals and families who relocated to Canada and settled in cities where French is the official language which posed the following challenges for them:
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-sm sm:text-base text-gray-600">Difficulty finding suitable jobs</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-sm sm:text-base text-gray-600">Communication barriers</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-sm sm:text-base text-gray-600">Long waiting lists for free French classes</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-sm sm:text-base text-gray-600">Limited hospital services access in French</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-sm sm:text-base text-gray-600">Blocked career progression</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-lime-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-sm sm:text-base text-gray-600">Stress of PR language exam requirement</span>
                  </div>
                </div>

                <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-6">
                  <strong>The owners of Flake Services have been through all the challenges outlined above.</strong> We understand the struggles of workforce engagement in business and the integration challenges faced by newcomers to French-speaking communities.
                </p>

                <p className="text-base sm:text-lg text-gray-700 leading-relaxed">
                  To support you to succeed, <strong>Flake Services was created to serve both businesses seeking HR excellence and the community of new Canadians</strong> anywhere in Canada. We help businesses build motivated workforces through strategic Total Rewards solutions, while supporting individuals to learn French language through someone who gets you, understands your background, and helps you learn at your own pace and availability.
                </p>
              </div>
            </div>
          </div>

          {/* Mission Statement */}
          <div className="mt-16">
            <div className="bg-gradient-to-r from-lime-500 to-lime-600 rounded-xl p-6 md:p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>
              
              <div className="relative z-10">
                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold mb-6 text-center">
                  We Understand Your Journey
                </h3>
                
                <div className="max-w-4xl mx-auto space-y-6">
                  <p className="text-sm sm:text-base md:text-lg leading-relaxed text-center">
                    The owners of Flake Services have been through all the challenges outlined above both as business owners and as individuals. We empathize with businesses struggling to achieve workforce motivation/engagement, high turnover, or lack of TR processes/policies/tools as well as individuals who find it hard to integrate or make head way in their new location due to French language difficulty.
                  </p>
                  
                  <p className="text-sm sm:text-base md:text-lg leading-relaxed text-center">
                    Flake Services is established to help small and medium size businesses with creative, flexible and simplified Total Rewards solutions that significantly drive employee motivation for business growth and profitability.
                  </p>
                  
                  <p className="text-sm sm:text-base md:text-lg leading-relaxed text-center">
                    We are also determined to non-French speaking individuals/families/groups minority communities across Canada to learn French language through virtual sessions that are flexible, affordable, tailored pace and culturally sensitive, which allow for quicker integration into the Canadian society.
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row justify-center gap-6 mt-8">
                  <a
                    href="mailto:reachout@flakeservices.com"
                    className="bg-white text-blue-600 font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg border-2 border-blue-200 hover:border-blue-300 flex items-center justify-center"
                  >
                    <Briefcase className="mr-2 h-5 w-5" />
                    Explore TR Services
                  </a>
                  
                  <button 
                    onClick={scrollToFrenchServices}
                    className="bg-white text-lime-600 font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg border-2 border-lime-200 hover:border-lime-300 flex items-center justify-center"
                  >
                    <Languages className="mr-2 h-5 w-5" />
                    Start your French Language journey
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HR Services Section */}
      <section id="hr-services" className="py-20 bg-gradient-to-br from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center mb-6">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flakeservices Logo" 
                className="h-12 w-12 mr-4"
              />
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900">
                Total Rewards (TR) <span className="text-blue-500">Consulting Services</span>
              </h2>
            </div>
            <div className="w-24 h-1 bg-blue-500 mx-auto rounded-full mb-6"></div>
          </div>

          <div className="max-w-6xl mx-auto">
            {/* Introduction */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border-l-4 border-blue-500 mb-12">
              <div className="flex items-center mb-6">
                <Briefcase className="h-8 w-8 text-blue-500 mr-3" />
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900">Our Expertise</h3>
              </div>
              <p className="text-base sm:text-lg text-gray-700 leading-relaxed">
                We have a team with deep and trusted expertise of global Total Rewards (TR) strategy, philosophy, tools/processes design, policies draft, programs, training and project implementation in multiple industries across Americas, Asia Pacific, Europe, North Africa and Sub Sahara Africa.
              </p>
            </div>

            {/* Services Grid */}
            <div className="mb-12">
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 text-center">
                See below the TR consulting services that we provide:
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Total Rewards Strategy */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Total Rewards Strategy and Philosophy Development and Implementation</h4>
                </div>

                {/* Job Architecture */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Job Architecture/Structure Design and Implementation</h4>
                </div>

                {/* Compensation Survey */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Compensation Survey</h4>
                </div>

                {/* Pay Structure */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Pay Structure Development</h4>
                </div>

                {/* Annual Incentive */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Annual Incentive Compensation Design and Implementation</h4>
                </div>

                {/* Sales Incentive */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Sales Incentive Compensation Design and Implementation</h4>
                </div>

                {/* Comp 101 Training */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Comp 101 training for HRD/HRM/HRBPs and People Leaders</h4>
                </div>

                {/* Benefits Survey */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Benefits Survey</h4>
                </div>

                {/* Benefits Plan Design */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Benefits Plan Design and Implementation</h4>
                </div>

                {/* Benefits Strategy */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Benefits Strategy Development and Implementation</h4>
                </div>

                {/* Performance Development */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Performance Development System</h4>
                </div>

                {/* Pay Equity */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Pay Equity Exercise (Quebec & Ontario)</h4>
                </div>

                {/* Total Rewards Policy */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Total Rewards Policy Design and Guidance</h4>
                </div>

                {/* Reward and Recognition */}
                <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-500">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3">Reward and Recognition Programs Design and Implementation</h4>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-8 text-white text-center">
              <h3 className="text-xl sm:text-2xl font-bold mb-4">Ready to optimize/simplify/transform your Total Rewards?</h3>
              <p className="text-base sm:text-lg mb-6">Contact us for a free TR Audit/Analysis</p>
              <div className="flex items-center justify-center space-x-3">
                <Mail className="h-6 w-6" />
                <a 
                  href="mailto:reachout@flakeservices.com" 
                  className="text-lg sm:text-xl font-semibold hover:text-blue-200 transition-colors underline break-all"
                >
                  reachout@flakeservices.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center mb-6">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flakeservices Logo" 
                className="h-12 w-12 mr-4"
              />
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900">
                French Language <span className="text-lime-500">Services</span>
              </h2>
            </div>
            <div className="w-24 h-1 bg-lime-500 mx-auto rounded-full mb-6"></div>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
              Discover our comprehensive range of French language learning programs designed to help you succeed in your personal and professional journey
            </p>
          </div>
          
          {/* Services Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            
            {/* Individual French Language Sessions */}
            <div className="bg-gray-50 rounded-xl p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="mb-6">
                <img 
                  src="https://images.pexels.com/photos/4145038/pexels-photo-4145038.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop" 
                  alt="One-on-one online French class" 
                  className="w-full h-48 object-cover rounded-xl"
                />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Individual French Language Sessions</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-6 leading-relaxed">
                Our virtual individual one-on-one training sessions are tailored to meet your specific language goals and needs. Whether you're a beginner or looking to refine your skills, our experienced instructors will guide you through the process.
              </p>
              <button 
                onClick={() => openBookingModal('individual')}
                className="w-full bg-lime-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105"
              >
                SCHEDULE A SESSION
              </button>
            </div>

            {/* Group French Language Sessions */}
            <div className="bg-gray-50 rounded-xl p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="mb-6">
                <img 
                  src="https://images.pexels.com/photos/4145197/pexels-photo-4145197.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop" 
                  alt="Group online French class" 
                  className="w-full h-48 object-cover rounded-xl"
                />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Group French Language Sessions</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-6 leading-relaxed">
                At Flake Services, we strive to provide high-quality virtual French language training sessions in a group environment that fosters interaction and engagement. Our mission is to help groups achieve fluency in French for personal and professional growth wherever you live.
              </p>
              <button 
                onClick={() => openBookingModal('group')}
                className="w-full bg-blue-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105"
              >
                SCHEDULE A SESSION
              </button>
            </div>

            {/* Exam Preparation Support */}
            <div className="bg-gray-50 rounded-xl p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="mb-6">
                <img 
                  src="https://images.pexels.com/photos/4145153/pexels-photo-4145153.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop" 
                  alt="French exam preparation" 
                  className="w-full h-48 object-cover rounded-xl"
                />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Exam Preparation Support</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-6 leading-relaxed">
                Are you planning to take or getting ready for a French language exam either for immigration or professional opportunity? Flake Services will support you in achieving your goals or dreams.
              </p>
              <button 
                onClick={() => openBookingModal('exam')}
                className="w-full bg-yellow-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-yellow-600 transition-all duration-300 transform hover:scale-105"
              >
                SCHEDULE A SESSION
              </button>
            </div>

            {/* Corporate French Language Services */}
            <div className="bg-gray-50 rounded-xl p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div className="mb-6">
                <img 
                  src="https://images.pexels.com/photos/4145190/pexels-photo-4145190.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop" 
                  alt="Corporate French language training" 
                  className="w-full h-48 object-cover rounded-xl"
                />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Corporate French Language Services</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-6 leading-relaxed">
                Flake Services provides language services to corporate executives or team members who want to improve their French speaking competencies to support business operations.
              </p>
              <button 
                onClick={() => openBookingModal('corporate')}
                className="w-full bg-gray-800 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-900 transition-all duration-300 transform hover:scale-105"
              >
                TELL US YOUR NEEDS
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authMode}
        onSignUpSuccessAndBook={handleSignUpSuccessAndBook}
      />

      {/* User Dashboard */}
      <UserDashboard 
        isOpen={isUserDashboardOpen} 
        onClose={() => setIsUserDashboardOpen(false)}
        onOpenServiceSelection={() => setIsServiceSelectionModalOpen(true)}
      />

      {/* Admin Dashboard */}
      <AdminDashboard 
        isOpen={isAdminDashboardOpen} 
        onClose={() => setIsAdminDashboardOpen(false)}
      />

      {/* Service Selection Modal */}
      <ServiceSelectionModal 
        isOpen={isServiceSelectionModalOpen} 
        onClose={() => setIsServiceSelectionModalOpen(false)}
        onSelectService={openBookingModal}
      />

      {/* Booking Modal */}
      <BookingModal 
        isOpen={isBookingModalOpen} 
        onClose={() => setIsBookingModalOpen(false)}
        serviceType={selectedService}
      />

      {/* About Page */}
      <AboutPage 
        isOpen={isAboutPageOpen} 
        onClose={() => setIsAboutPageOpen(false)}
      />

      {/* Contact Us Section */}
      <section id="contact" className="relative py-20 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop" 
            alt="Person writing and contacting support" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/60"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-lime-500/10 to-blue-500/10"></div>
        </div>
        
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center mb-6">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flakeservices Logo" 
                className="h-12 w-12 mr-4"
              />
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900">
                <span className="text-white">Contact </span><span className="text-lime-400">Us</span>
              </h2>
            </div>
            <div className="w-24 h-1 bg-lime-400 mx-auto rounded-full mb-6"></div>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
              <span className="text-gray-200 whitespace-nowrap">Have questions about our French language services? We'd love to hear from you!</span>
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-2xl p-4 sm:p-6 lg:p-8">
              <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); }}>
                {/* First Row - Full Name and Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="inline h-4 w-4 mr-1" />
                      Full Name*
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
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
                      name="email"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                      placeholder="Enter your email address"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="inline h-4 w-4 mr-1" />
                    Phone number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                    placeholder="Enter your phone number"
                  />
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    <MessageSquare className="inline h-4 w-4 mr-1" />
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200 resize-none"
                    placeholder="Tell us about your French learning goals..."
                  ></textarea>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
            
            {/* Social Media Section */}
            <div>
              <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 text-lime-400">Social Media</h3>
              <p className="text-sm sm:text-base text-gray-300 mb-4 sm:mb-6">
                Follow us for HR Workforce motivation and French learning tips, success stories, and community updates
              </p>
              <div className="flex space-x-4">
                {/* Facebook */}
                <a 
                  href="https://facebook.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center w-12 h-12 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all duration-300 transform hover:scale-110 shadow-lg hover:shadow-xl"
                >
                  <Facebook className="h-6 w-6" />
                </a>
                
                {/* Instagram */}
                <a 
                  href="https://instagram.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 text-white rounded-full hover:from-purple-700 hover:via-pink-700 hover:to-orange-600 transition-all duration-300 transform hover:scale-110 shadow-lg hover:shadow-xl"
                >
                  <Instagram className="h-6 w-6" />
                </a>
              </div>
            </div>

            {/* About Us Section */}
            <div>
              <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 text-lime-400">About Us</h3>
              <div className="space-y-4">
                <p className="text-sm sm:text-base text-gray-300">
                  Located in <span className="text-lime-400 font-semibold">South Shore of Montreal, Quebec, Canada</span>.
                </p>
                
                <p className="text-sm sm:text-base text-gray-300">
                  Powered by <span className="text-lime-400 font-semibold">Sliike Community Project</span>
                </p>
                
                {/* Company Branding */}
                <div className="pt-6">
                  <div className="flex items-center mb-3">
                    <img 
                      src="/flakes_logo-removebg-preview.png" 
                      alt="Flakeservices Logo" 
                      className="h-8 w-8 mr-2"
                    />
                    <span className="ml-2 text-lg font-bold">Flakeservices</span>
                  </div>
                  <p className="text-gray-400 text-xs sm:text-sm">
                    Stimulating workforce engagement and empowering French language enthusiasts worldwide
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Footer Bottom */}
          <div className="border-t border-gray-700 mt-8 sm:mt-12 pt-4 sm:pt-6">
            <div className="flex flex-col items-center text-gray-400 text-sm">
              <img 
                src="/flakes_logo-removebg-preview.png" 
                alt="Flakeservices Logo" 
                className="h-8 sm:h-10 w-8 sm:w-10 mb-2 sm:mb-3 opacity-70"
              />
              <p className="text-xs sm:text-sm">&copy; {new Date().getFullYear()} Flakeservices. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;