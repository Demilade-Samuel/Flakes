import React from 'react';

const OurStorySection: React.FC = () => {
  return (
    <div id="our-story-section" className="py-16 sm:py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="text-lime-500 mr-3">
              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"/>
                <path d="M19 15L20.09 18.26L24 19L20.09 19.74L19 23L17.91 19.74L14 19L17.91 18.26L19 15Z"/>
                <path d="M5 15L6.09 18.26L10 19L6.09 19.74L5 23L3.91 19.74L0 19L3.91 18.26L5 15Z"/>
              </svg>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900">
              Our <span className="text-lime-500">Story</span>
            </h2>
          </div>
          <div className="w-24 h-1 bg-lime-500 mx-auto"></div>
        </div>

        {/* Content with green left border */}
        <div className="border-l-4 border-lime-500 pl-8 space-y-8">
          {/* First paragraph */}
          <p className="text-lg text-gray-700 leading-relaxed">
            We have engaged many business owners whose businesses are struggling with workforce motivation and engagement, thus 
            negatively impacting productivity and profitability. Some businesses do not have TR policies/processes/tools while others 
            have complex sales commission/bonus not understood by the workforce and in turn does not drive the desired business 
            growth.
          </p>

          {/* Second paragraph */}
          <p className="text-lg text-gray-700 leading-relaxed">
            At the community level for language integration, we have interacted with individuals and families who relocated to Canada 
            and settled in cities where French is the official language which posed the following challenges for them:
          </p>

          {/* Challenges list - two columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="w-3 h-3 bg-lime-500 rounded-full mt-2 mr-4 flex-shrink-0"></div>
                <p className="text-gray-700">Difficulty finding suitable jobs</p>
              </div>
              <div className="flex items-start">
                <div className="w-3 h-3 bg-lime-500 rounded-full mt-2 mr-4 flex-shrink-0"></div>
                <p className="text-gray-700">Long waiting lists for free French classes</p>
              </div>
              <div className="flex items-start">
                <div className="w-3 h-3 bg-lime-500 rounded-full mt-2 mr-4 flex-shrink-0"></div>
                <p className="text-gray-700">Blocked career progression</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="w-3 h-3 bg-lime-500 rounded-full mt-2 mr-4 flex-shrink-0"></div>
                <p className="text-gray-700">Communication barriers</p>
              </div>
              <div className="flex items-start">
                <div className="w-3 h-3 bg-lime-500 rounded-full mt-2 mr-4 flex-shrink-0"></div>
                <p className="text-gray-700">Limited hospital services access in French</p>
              </div>
              <div className="flex items-start">
                <div className="w-3 h-3 bg-lime-500 rounded-full mt-2 mr-4 flex-shrink-0"></div>
                <p className="text-gray-700">Stress of PR language exam requirement</p>
              </div>
            </div>
          </div>

          {/* Bold statement */}
          <p className="text-lg text-gray-900 font-bold leading-relaxed">
            The owners of Flake Services have been through all the challenges outlined above.{' '}
            <span className="font-normal">
              We understand the struggles of workforce engagement in business and the integration challenges faced by newcomers to French-speaking communities.
            </span>
          </p>

          {/* Final paragraph */}
          <p className="text-lg text-gray-700 leading-relaxed">
            To support you to succeed, Flake Services was created to serve both businesses seeking HR excellence and the community of 
            new Canadians anywhere in Canada. We help businesses build motivated workforces through strategic Total Rewards 
            solutions, while supporting individuals to learn French language through someone who gets you, understands your 
            background, and helps you learn at your own pace and availability.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OurStorySection;