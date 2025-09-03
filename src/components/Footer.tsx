import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-800 text-gray-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 pb-8 border-b border-gray-700">
          {/* Social Media Section */}
          <div>
            <h3 className="text-xl font-bold text-lime-400 mb-4">Social Media</h3>
            <p className="text-gray-300 mb-6 leading-relaxed">
              Follow us for HR Workforce motivation and French learning tips, success stories, and community updates
            </p>
            <div className="flex space-x-4">
              {/* Facebook Icon */}
              <a
                href="https://web.facebook.com/profile.php?id=61578703360695"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
                aria-label="Follow us on Facebook"
              >
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              
              {/* Instagram Icon */}
              <a
                href="https://www.instagram.com/flake_services/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-700 transition-colors"
                aria-label="Follow us on Instagram"
              >
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987 6.62 0 11.987-5.367 11.987-11.987C24.014 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.744 3.708 12.447s.49-2.448 1.418-3.323c.875-.807 2.026-1.297 3.323-1.297s2.448.49 3.323 1.297c.928.875 1.418 2.026 1.418 3.323s-.49 2.448-1.418 3.244c-.875.807-2.026 1.297-3.323 1.297zm7.83-9.608c-.384 0-.734-.157-.99-.411-.257-.257-.411-.606-.411-.99 0-.384.154-.733.411-.99.256-.257.606-.411.99-.411.384 0 .733.154.99.411.257.257.411.606.411.99 0 .384-.154.733-.411.99-.257.254-.606.411-.99.411zm-3.282 9.608c-2.447 0-4.414-1.967-4.414-4.414s1.967-4.414 4.414-4.414 4.414 1.967 4.414 4.414-1.967 4.414-4.414 4.414z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* About Us Section */}
          <div>
            <h3 className="text-xl font-bold text-lime-400 mb-4">About Us</h3>
            <p className="text-gray-300 mb-4">
              Located in <span className="text-lime-400">South Shore of Montreal, Quebec, Canada.</span>
            </p>
            <p className="text-gray-300 mb-6">
              Powered by <span className="text-lime-400">Silike Community Project</span>
            </p>
            
            {/* Flakeservices Logo and Name */}
            <div className="flex items-center mb-4">
              <div className="text-lime-400 mr-3">
                <svg className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"/>
                  <path d="M19 15L20.09 18.26L24 19L20.09 19.74L19 23L17.91 19.74L14 19L17.91 18.26L19 15Z"/>
                  <path d="M5 15L6.09 18.26L10 19L6.09 19.74L5 23L3.91 19.74L0 19L3.91 18.26L5 15Z"/>
                </svg>
              </div>
              <span className="text-xl font-bold text-gray-200">Flakeservices</span>
            </div>
            
            <p className="text-gray-300 leading-relaxed">
              Stimulating workforce engagement and empowering French language enthusiasts worldwide
            </p>
          </div>
        </div>

        {/* Copyright Section */}
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="text-lime-400">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z"/>
                <path d="M19 15L20.09 18.26L24 19L20.09 19.74L19 23L17.91 19.74L14 19L17.91 18.26L19 15Z"/>
                <path d="M5 15L6.09 18.26L10 19L6.09 19.74L5 23L3.91 19.74L0 19L3.91 18.26L5 15Z"/>
              </svg>
            </div>
          </div>
          <p className="text-gray-400">© 2025 Flakeservices. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;