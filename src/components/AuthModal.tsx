import React, { useState } from 'react';
import { X, User, Phone, Mail, MapPin, Globe, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import { useAsyncOperation } from '../hooks/useAsyncOperation';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
  onSignUpSuccessAndBook?: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialMode = 'signin', onSignUpSuccessAndBook }) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'success'>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [signedUp, setSignedUp] = useState(false);
  
  const { signIn, signUp } = useUser();
  
  // Initialize async operations
  const signInOperation = useAsyncOperation(async (email: string, password: string) => {
    console.log('signInOperation: Starting sign in');
    const result = await signIn(email, password);
    console.log('signInOperation: Sign in result:', result);
    if (!result.success) {
      throw new Error(result.error || 'Sign in failed');
    }
    return result;
  }, { timeout: 15000 });
  
  // Wrapper for signUpOperation that handles validation
  const signUpWithValidation = async (userData: any) => {
    console.log('signUpWithValidation: Starting validation');
    
    // Basic validation checks - handled here so errors show in UI
    if (!userData.firstName || !userData.lastName || !userData.email || !userData.password) {
      throw new Error('Please fill out all required fields');
    }
    if (userData.password !== userData.confirmPassword) {
      throw new Error('Passwords do not match');
    }
    if (userData.password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }
    
    console.log('signUpWithValidation: Validation passed, calling signUp');
    
    // Remove confirmPassword before sending to backend
    const { confirmPassword, ...signUpFields } = userData;
    const result = await signUp(signUpFields);
    
    console.log('signUpWithValidation: signUp result:', result);
    
    if (!result.success) {
      throw new Error(result.error || 'Sign up failed');
    }
    
    console.log('signUpWithValidation: Success, updating UI state');
    resetForms();
    setSignedUp(true);
    setMode('success');
    
    // Auto-close modal after success if no email verification required
    if (!result.requiresEmailVerification) {
      setTimeout(() => {
        console.log('signUpWithValidation: Auto-closing modal');
        if (onSignUpSuccessAndBook) {
          onSignUpSuccessAndBook();
        } else {
          onClose();
        }
      }, 2000);
    }
    
    return result;
  };

  // Initialize sign up operation with validation wrapper
  const signUpOperation = useAsyncOperation(signUpWithValidation, { timeout: 20000 });

  // Update mode when modal opens or initialMode changes
  React.useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  // Prevent body scroll when modal is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Sign In Form Data
  const [signInData, setSignInData] = useState({
    email: '',
    password: ''
  });

  // Sign Up Form Data
  const [signUpData, setSignUpData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    email: '',
    city: '',
    province: '',
    country: '',
    password: '',
    confirmPassword: ''
  });

  // Toast error state
  const [toastError, setToastError] = useState<string | null>(null);

  // Show toast on error for sign in
  React.useEffect(() => {
    if (signInOperation.error) {
      setToastError(signInOperation.error.message);
    }
  }, [signInOperation.error]);

  // Show toast on error for sign up
  React.useEffect(() => {
    if (signUpOperation.error) {
      setToastError(signUpOperation.error.message);
    }
  }, [signUpOperation.error]);

  // Auto-hide toast after 4s
  React.useEffect(() => {
    if (toastError) {
      const timer = setTimeout(() => setToastError(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastError]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('handleSignIn: Starting sign in process');

    const result = await signInOperation.run(signInData.email, signInData.password);
    
    console.log('handleSignIn: Sign in operation completed:', result);
    
    if (result) {
      // Close modal immediately after successful sign in
      console.log('handleSignIn: Closing modal');
      onClose();
      resetForms();
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('handleSignUp: Starting sign up process');
    // Only run validation through signUpOperation
    await signUpOperation.run(signUpData);
    console.log('handleSignUp: Sign up operation completed');
  };

  const resetForms = () => {
    setSignInData({ email: '', password: '' });
    setSignUpData({
      firstName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      city: '',
      province: '',
      country: '',
      password: '',
      confirmPassword: ''
    });
    setShowPassword(false);
    setSignedUp(false);
  };

  const handleClose = () => {
    console.log('handleClose: Resetting and closing modal');
    // Reset async operations
    signInOperation.reset();
    signUpOperation.reset();
    resetForms();
    setMode(initialMode);
    onClose();
  };

  const handleContinueToBook = () => {
    if (onSignUpSuccessAndBook) {
      resetForms();
      setMode(initialMode);
      onSignUpSuccessAndBook();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto scrollbar-hidden  auth-modal"
        data-signedup={signedUp ? "true" : "false"}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-lime-500 to-lime-600 p-6 rounded-t-2xl">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
          <h2 className="text-2xl font-bold text-white mb-2">
            {mode === 'signin' ? 'Welcome Back!' : mode === 'signup' ? 'Join Flakeservices' : 'Welcome to Flakeservices!'}
          </h2>
          <p className="text-lime-100">
            {mode === 'signin' 
              ? 'Sign in to access your account' 
              : mode === 'signup'
              ? 'Start your French learning journey today!'
              : 'Your account has been created successfully!'
            }
          </p>
        </div>

        {/* Sign In Form */}
        {mode === 'signin' && (
          <form onSubmit={handleSignIn} className="p-6 space-y-4">
            <div>
              <label htmlFor="signin-email" className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="inline h-4 w-4 mr-1" />
                Email Address
              </label>
              <input
                type="email"
                id="signin-email"
                value={signInData.email}
                onChange={(e) => setSignInData({...signInData, email: e.target.value})}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                placeholder="john.doe@example.com"
              />
            </div>

            <div>
              <label htmlFor="signin-password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="signin-password"
                  value={signInData.password}
                  onChange={(e) => setSignInData({...signInData, password: e.target.value})}
                  required
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={signInOperation.loading}
              className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {signInOperation.loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Signing In...
                </div>
              ) : (
                'Sign In'
              )}
            </button>

            <div className="text-center">
              <p className="text-gray-600">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className="text-lime-600 hover:text-lime-700 font-semibold"
                >
                  Sign Up
                </button>
              </p>
            </div>
          </form>
        )}

        {/* Sign Up Form */}
        {mode === 'signup' && (
          <form onSubmit={handleSignUp} className="p-6 space-y-4 signup-form">
            {/* First Name & Last Name */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="inline h-4 w-4 mr-1" />
                  First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  value={signUpData.firstName}
                  onChange={(e) => setSignUpData({...signUpData, firstName: e.target.value})}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                  placeholder="John"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="inline h-4 w-4 mr-1" />
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  value={signUpData.lastName}
                  onChange={(e) => setSignUpData({...signUpData, lastName: e.target.value})}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                  placeholder="Doe"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="inline h-4 w-4 mr-1" />
                Phone Number
              </label>
              <input
                type="tel"
                id="phoneNumber"
                value={signUpData.phoneNumber}
                onChange={(e) => setSignUpData({...signUpData, phoneNumber: e.target.value})}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                placeholder="+1 (555) 123-4567"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="inline h-4 w-4 mr-1" />
                Email Address
              </label>
              <input
                type="email"
                id="signup-email"
                value={signUpData.email}
                onChange={(e) => setSignUpData({...signUpData, email: e.target.value})}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                placeholder="john.doe@example.com"
              />
            </div>

            {/* City */}
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="inline h-4 w-4 mr-1" />
                City
              </label>
              <input
                type="text"
                id="city"
                value={signUpData.city}
                onChange={(e) => setSignUpData({...signUpData, city: e.target.value})}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                placeholder="Toronto"
              />
            </div>

            {/* Province & Country */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="province" className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  Province/State
                </label>
                <input
                  type="text"
                  id="province"
                  value={signUpData.province}
                  onChange={(e) => setSignUpData({...signUpData, province: e.target.value})}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                  placeholder="Ontario"
                />
              </div>
              <div>
                <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
                  <Globe className="inline h-4 w-4 mr-1" />
                  Country
                </label>
                <input
                  type="text"
                  id="country"
                  value={signUpData.country}
                  onChange={(e) => setSignUpData({...signUpData, country: e.target.value})}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                  placeholder="Canada"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="signup-password"
                  value={signUpData.password}
                  onChange={(e) => setSignUpData({...signUpData, password: e.target.value})}
                  required
                  minLength={6}
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                  placeholder="Create a password (min. 6 characters)"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                id="confirmPassword"
                value={signUpData.confirmPassword}
                onChange={(e) => setSignUpData({...signUpData, confirmPassword: e.target.value})}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none transition-all duration-200"
                placeholder="Confirm your password"
              />
            </div>

            <button
              type="submit"
              disabled={signUpOperation.loading}
              className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {signUpOperation.loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Creating Account...
                </div>
              ) : (
                'Create Account'
              )}
            </button>

            <div className="text-center">
              <p className="text-gray-600">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="text-lime-600 hover:text-lime-700 font-semibold"
                >
                  Sign In
                </button>
              </p>
            </div>

            <p className="text-xs text-gray-500 text-center mt-4">
              By creating an account, you agree to our Terms of Service and Privacy Policy.
            </p>
          </form>
        )}

        {/* Success Screen */}
        {mode === 'success' && (
          <div className="p-6 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              {signUpOperation.data?.requiresEmailVerification ? 'Check Your Email!' : 'Account Created Successfully!'}
            </h3>
            <p className="text-gray-600 mb-8">
              {signUpOperation.data?.requiresEmailVerification
                ? 'Please check your email to verify your account before signing in.'
                : "Welcome to Flakeservices! Your account has been created successfully and you're ready to start your French learning journey."
              }
            </p>
            
            <div className="space-y-4">
              {!signUpOperation.data?.requiresEmailVerification && (
                <button
                  onClick={handleContinueToBook}
                  className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105"
                >
                  Continue to Schedule a Class
                </button>
              )}
              
              <button
                onClick={handleClose}
                className={`w-full font-medium py-3 px-6 rounded-lg transition-colors ${
                  signUpOperation.data?.requiresEmailVerification 
                    ? 'bg-lime-500 text-white hover:bg-lime-600' 
                    : 'bg-gray-500 text-white hover:bg-gray-600'
                }`}
              >
                {signUpOperation.data?.requiresEmailVerification ? 'Got It' : 'Close'}
              </button>
            </div>
          </div>
        )}

        {/* Error Toast - Top Right */}
        {toastError && (
          <div className="fixed top-6 right-6 z-[9999] transform transition-all duration-500 translate-x-0 opacity-100 animate-slide-in-right flex items-center bg-red-50 border border-red-200 rounded-lg p-4 shadow-lg min-w-[260px] max-w-xs">
            <AlertCircle className="h-5 w-5 text-red-500 mr-3 flex-shrink-0" />
            <span className="text-red-800 text-sm font-medium flex-1">{toastError}</span>
            <button onClick={() => setToastError(null)} className="ml-2 text-red-400 hover:text-red-600 focus:outline-none">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;