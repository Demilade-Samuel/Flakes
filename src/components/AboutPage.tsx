import React from 'react';
import { X, Briefcase, Languages, Globe, BookOpen, ArrowLeft } from 'lucide-react';

interface AboutPageProps {
  isOpen: boolean;
  onClose: () => void;
}

const AboutPage: React.FC<AboutPageProps> = ({ isOpen, onClose }) => {
  const handleExploreTRServices = () => {
    onClose(); // Close the about page first
    setTimeout(() => {
      // Navigate to home page and scroll to TR services section
      window.location.hash = '';
      window.scrollTo({ top: 0, behavior: 'auto' });
      setTimeout(() => {
        const trSection = document.getElementById('tr-services-section');
        if (trSection) {
          trSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 200);
    }, 100); // Small delay to ensure page transition
  };

  const handleBookFrenchClass = () => {
    onClose(); // Close the about page first
    setTimeout(() => {
      // Navigate to home page and scroll to French services section
      window.location.hash = '';
      window.scrollTo({ top: 0, behavior: 'auto' });
      setTimeout(() => {
        const frenchSection = document.querySelector('.bg-gray-50');
        if (frenchSection) {
          frenchSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 200);
    }, 100); // Small delay to ensure page transition
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto pt-16">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-lime-500 to-lime-600 p-6 mt-0">
        <button
          onClick={onClose}
          className="absolute top-6 left-6 z-10 bg-white text-lime-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors shadow-lg font-medium flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Home
        </button>
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center">
            <BookOpen className="h-8 w-8 text-white mr-3" />
            <h1 className="text-3xl font-bold text-white">About Flakeservices</h1>
          </div>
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
                <h2 className="text-2xl font-bold text-gray-900 mb-4">About Flake Services</h2>
                <p className="text-gray-700 leading-relaxed text-lg">
                  Flake is a consulting firm that is established to provide Total Reward consulting services to businesses of different sizes (start-up, small, medium and large companies) in Canada or other parts of the world that need workforce engagement/motivation advisory, Total Rewards strategy guidance, TR policies, benefits, compensation, training etc. See the TR Services section for more details.
                </p>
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
                  As part of its commitment to social development and support for underserved or minority communities, Flake Services offer French language sessions to individuals of different ages, group of individuals and employees in regular or executive capacity in an organization. Classes are offered virtually. See the French Language Services section for details.
                </p>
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
                  The firm is based Saint Hubert, Quebec but provides Total Reward consulting to all organizations as well and French language services to individuals/groups in Canada from coast to coast to coast.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Services Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Total Rewards Services Card */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-8 text-center">
            <div className="bg-blue-500 text-white p-4 rounded-lg mb-6 inline-block">
              <Briefcase className="h-12 w-12" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Total Rewards Consulting Services</h3>
            <p className="text-gray-600 mb-6">
              Comprehensive Total Rewards consulting for companies of all sizes
            </p>
            <button
              onClick={handleExploreTRServices}
              className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
            >
              Explore TR Services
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
              onClick={handleBookFrenchClass}
              className="bg-lime-500 text-white px-6 py-3 rounded-lg hover:bg-lime-600 transition-colors font-medium"
            >
              Schedule French Classes
            </button>
          </div>
        </div>

        {/* Contact Information */}
        <div className="mt-12 bg-gray-50 rounded-xl p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Get in Touch</h3>
          <p className="text-gray-600 mb-6">
            Ready to start your journey with Flakeservices? We're here to help you succeed.
          </p>
          <a
            href="mailto:reachout@flakeservices.com"
            className="inline-block bg-lime-500 text-white px-8 py-3 rounded-lg hover:bg-lime-600 transition-colors font-bold"
          >
            Contact Us
          </a>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;