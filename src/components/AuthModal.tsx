import React, { useState } from 'react';
import { X, User, Phone, Mail, MapPin, Globe, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
  onSignUpSuccessAndBook?: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialMode = 'signin', onSignUpSuccessAndBook }) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'success'>('signin');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  
  const { signIn, signUp } = useUser();

  // Update mode when modal opens or initialMode changes
  React.useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMessage(''); // Clear any previous errors
      setShowErrorPopup(false);
      setIsLoading(false); // Ensure loading state is reset when modal opens
    }
  }, [isOpen, initialMode]);

  // Auto-hide error popup after 5 seconds
  React.useEffect(() => {
    if (showErrorPopup) {
      const timer = setTimeout(() => {
        setShowErrorPopup(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showErrorPopup]);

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

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setShowErrorPopup(false);
    setIsLoading(true);

    try {
      const result = await signIn(signInData.email, signInData.password);
      
      if (result.success) {
        // Explicitly reset loading state before closing
        setIsLoading(false);
        // Small delay to ensure state is rendered before modal closes
        setTimeout(() => {
          onClose();
          resetForms();
        }, 50);
      } else {
        setIsLoading(false);
        setErrorMessage(result.error || 'Sign in failed');
        setShowErrorPopup(true);
      }
    } catch (error) {
      setIsLoading(false);
      setErrorMessage('An unexpected error occurred. Please try again.');
      setShowErrorPopup(true);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setShowErrorPopup(false);
    setIsLoading(true);
    console.log('Starting sign up process...');

    if (signUpData.password !== signUpData.confirmPassword) {
      setErrorMessage('Passwords do not match');
      setShowErrorPopup(true);
      setIsLoading(false);
      console.log('Sign up failed: Passwords do not match');
      return;
    }

    if (signUpData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long');
      setShowErrorPopup(true);
      setIsLoading(false);
      console.log('Sign up failed: Password too short');
      return;
    }

    try {
      const { confirmPassword, ...userData } = signUpData;
      console.log('Calling signUp with data:', { ...userData, password: '[REDACTED]' });
      const result = await signUp(userData);
      console.log('Sign up result:', result);
      
      if (result.success) {
        if (result.error) {
          // Account created but needs email confirmation
          console.log('Sign up successful but requires email confirmation');
          setIsLoading(false);
          setErrorMessage(result.error);
          setShowErrorPopup(true);
          // Stay in signup mode so user can see the message
        } else {
          // Account created and user is signed in
          console.log('Sign up successful, showing success screen');
          setIsLoading(false);
          // Small delay to ensure state is rendered before mode change
          setTimeout(() => {
            setMode('success');
          }, 50);
        }
      } else {
        // Show error
        console.log('Sign up failed with error:', result.error);
        setIsLoading(false);
        setErrorMessage(result.error || 'Sign up failed');
        setShowErrorPopup(true);
      }
    } catch (error) {
      console.error('Unexpected error during sign up:', error);
      setIsLoading(false);
      setErrorMessage('An unexpected error occurred. Please try again.');
      setShowErrorPopup(true);
    }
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
    setErrorMessage('');
    setShowErrorPopup(false);
    setShowPassword(false);
    setIsLoading(false); // Force reset loading state
    // Additional safety reset after a brief delay
    setTimeout(() => setIsLoading(false), 100);
  };

  const handleClose = () => {
    // Force reset loading state immediately and with delay
    setIsLoading(false);
    setTimeout(() => setIsLoading(false), 100);
    resetForms();
    setMode(initialMode);
    onClose();
  };

  const handleContinueToBook = () => {
    if (onSignUpSuccessAndBook) {
      // Force reset loading state
      setIsLoading(false);
      setTimeout(() => setIsLoading(false), 100);
      resetForms();
      setMode(initialMode);
      onSignUpSuccessAndBook();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-lime-500 to-lime-600 p-6 rounded-t-2xl">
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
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
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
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

            {/* Error Popup - Below form fields */}
            {showErrorPopup && errorMessage && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 shadow-lg">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-red-800 text-sm font-medium">{errorMessage}</p>
                  </div>
                  <button
                    onClick={() => setShowErrorPopup(false)}
                    className="ml-3 text-red-400 hover:text-red-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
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
          <form onSubmit={handleSignUp} className="p-6 space-y-4">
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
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
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all duration-200"
                placeholder="Confirm your password"
              />
            </div>

            {/* Error Popup - Below form fields */}
            {showErrorPopup && errorMessage && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 shadow-lg">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-red-800 text-sm font-medium">{errorMessage}</p>
                  </div>
                  <button
                    onClick={() => setShowErrorPopup(false)}
                    className="ml-3 text-red-400 hover:text-red-600 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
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
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Account Created Successfully!</h3>
            <p className="text-gray-600 mb-8">
              Welcome to Flakeservices! Your account has been created successfully and you're ready to start your French learning journey.
            </p>
            
            <div className="space-y-4">
              <button
                onClick={handleContinueToBook}
                className="w-full bg-lime-500 text-white font-bold py-4 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105"
              >
                Continue to Book a Class
              </button>
              
              <button
                onClick={handleClose}
                className="w-full bg-gray-500 text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-600 transition-colors mt-4"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;