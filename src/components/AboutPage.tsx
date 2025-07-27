import React from 'react';
import { X, Briefcase, Languages, Globe, BookOpen, ArrowLeft } from 'lucide-react';

interface AboutPageProps {
  isOpen: boolean;
  onClose: () => void;
}

const AboutPage: React.FC<AboutPageProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-lime-500 to-lime-600 p-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <BookOpen className="h-8 w-8 text-white mr-3" />
            <h1 className="text-3xl font-bold text-white">About Flakeservices</h1>
          </div>
          <button
            onClick={onClose}
            className="flex items-center bg-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main About Content */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
          <div className="space-y-8">
            {/* HR Services Section */}
            <div className="flex items-start space-x-6">
              <div className="bg-blue-100 p-4 rounded-xl">
                <Briefcase className="h-8 w-8 text-blue-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Human Resources Services</h2>
                <p className="text-gray-700 leading-relaxed text-lg">
                  Flake Services is a consulting firm that was established to provide Human Resources services to organizations of different sizes (start-up, small, medium and large) in Canada that need workforce engagement/motivation advisory, HR strategy guidance, QC/ON pay equity exercise and total rewards services.
                </p>
                <div className="mt-4">
                  <a 
                    href="#hr-services" 
                    onClick={onClose}
                    className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
                  >
                    See the HR Services section for details
                    <ArrowLeft className="h-4 w-4 ml-1 rotate-180" />
                  </a>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200"></div>

            {/* French Language Services Section */}
            <div className="flex items-start space-x-6">
              <div className="bg-lime-100 p-4 rounded-xl">
                <Languages className="h-8 w-8 text-lime-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Community Commitment</h2>
                <p className="text-gray-700 leading-relaxed text-lg">
                  As part of its commitment to social development and support for underserved or minority communities, Flake Services offers French language sessions to individuals of different ages, groups of individuals and employees in regular or executive capacity in an organization. Classes are offered virtually.
                </p>
                <div className="mt-4">
                  <a 
                    href="#services" 
                    onClick={onClose}
                    className="inline-flex items-center text-lime-600 hover:text-lime-800 font-medium"
                  >
                    See the French Language Services section for details
                    <ArrowLeft className="h-4 w-4 ml-1 rotate-180" />
                  </a>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200"></div>

            {/* Location Section */}
            <div className="flex items-start space-x-6">
              <div className="bg-green-100 p-4 rounded-xl">
                <Globe className="h-8 w-8 text-green-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Reach</h2>
                <p className="text-gray-700 leading-relaxed text-lg">
                  The firm is based in Saint Hubert, Quebec but provides HR services to any organizations in Canada from coast to coast to coast and supports French language enthusiasts everywhere in Canada.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Services Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* HR Services Card */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-8 text-center">
            <div className="bg-blue-500 text-white p-4 rounded-lg mb-6 inline-block">
              <Briefcase className="h-12 w-12" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">HR Consulting Services</h3>
            <p className="text-gray-600 mb-6">
              Comprehensive Human Resources consulting for Canadian organizations of all sizes
            </p>
            <button
              onClick={onClose}
              className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
            >
              Explore HR Services
            </button>
          </div>

          {/* French Language Card */}
          <div className="bg-lime-50 border-2 border-lime-200 rounded-xl p-8 text-center">
            <div className="bg-lime-500 text-white p-4 rounded-lg mb-6 inline-block">
              <Languages className="h-12 w-12" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">French Language Sessions</h3>
            <p className="text-gray-600 mb-6">
              Virtual French classes for individuals, groups, and corporate teams
            </p>
            <button
              onClick={onClose}
              className="bg-lime-500 text-white px-6 py-3 rounded-lg hover:bg-lime-600 transition-colors font-medium"
            >
              Book French Classes
            </button>
          </div>
        </div>

        {/* Contact Information */}
        <div className="mt-12 bg-gray-50 rounded-xl p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Get in Touch</h3>
          <p className="text-gray-600 mb-6">
            Ready to start your journey with Flakeservices? We're here to help you succeed.
          </p>
          <button
            onClick={onClose}
            className="bg-lime-500 text-white px-8 py-3 rounded-lg hover:bg-lime-600 transition-colors font-bold"
          >
            Contact Us Today
          </button>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;