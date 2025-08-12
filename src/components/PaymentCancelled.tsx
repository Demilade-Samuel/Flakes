import React from 'react';
import { XCircle, ArrowLeft, RefreshCw, Home } from 'lucide-react';

const PaymentCancelled: React.FC = () => {
  const handleTryAgain = () => {
    window.location.href = '/';
  };

  const handleGoHome = () => {
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
        {/* Cancelled Icon */}
        <div className="mb-6">
          <XCircle className="h-20 w-20 text-red-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Cancelled</h1>
          <p className="text-gray-600">Your payment was cancelled and no charges were made.</p>
        </div>

        {/* Information */}
        <div className="bg-yellow-50 p-6 rounded-lg mb-6 border border-yellow-200">
          <h3 className="font-bold text-yellow-800 mb-3">What Happened?</h3>
          <div className="space-y-2 text-yellow-700 text-sm">
            <p>• You cancelled the payment process</p>
            <p>• No booking was created</p>
            <p>• No charges were made to your card</p>
            <p>• You can try booking again anytime</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleTryAgain}
            className="w-full bg-lime-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-lime-600 transition-all duration-300 transform hover:scale-105 flex items-center justify-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Booking Again
          </button>
          
          <button
            onClick={handleGoHome}
            className="w-full bg-gray-500 text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-600 transition-colors flex items-center justify-center"
          >
            <Home className="h-4 w-4 mr-2" />
            Back to Home
          </button>
        </div>

        {/* Support Info */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Need help? Contact us at{' '}
            <a 
              href="mailto:flakehubservices@gmail.com" 
              className="text-lime-600 hover:text-lime-700 underline"
            >
              flakehubservices@gmail.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancelled;