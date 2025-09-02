import React from 'react';
import { BookOpen, Calendar } from 'lucide-react';

interface UnderstandingJourneySectionProps {
  onStartFrenchJourney: () => void;
}

const UnderstandingJourneySection: React.FC<UnderstandingJourneySectionProps> = ({ onStartFrenchJourney }) => {
  const handleExploreTRServices = () => {
    const trSection = document.getElementById('tr-services-section');
    if (trSection) {
      trSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="py-16 sm:py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-lime-500 rounded-3xl p-8 sm:p-12 lg:p-16 text-white">
          {/* Header */}
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6">
              We Understand Your Journey
            </h2>
          </div>

          {/* Content */}
          <div className="space-y-6 sm:space-y-8 text-lg sm:text-xl leading-relaxed">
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

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center mt-8 sm:mt-12">
            <button
              onClick={handleExploreTRServices}
              className="bg-white text-blue-600 font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center"
            >
              <BookOpen className="h-5 w-5 mr-2" />
              Explore TR Services
            </button>
            
            <button
              onClick={onStartFrenchJourney}
              className="bg-white text-lime-600 font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-lg hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center"
            >
              <Calendar className="h-5 w-5 mr-2" />
              Start your French Language journey
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnderstandingJourneySection;