import React from 'react';
import { X, User, Users, BookOpen, Building } from 'lucide-react';
import { serviceDetails } from '../utils/bookingUtils';

interface ServiceSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectService: (serviceType: 'individual' | 'group' | 'exam' | 'corporate') => void;
}

const ServiceSelectionModal: React.FC<ServiceSelectionModalProps> = ({ isOpen, onClose, onSelectService }) => {
  if (!isOpen) return null;

  const services = [
    {
      type: 'individual' as const,
      title: 'Individual French Class Session',
      description: 'One-on-one personalized training sessions tailored to your specific language goals and needs.',
      icon: User,
      color: 'lime',
      price: serviceDetails.individual.price
    },
    {
      type: 'group' as const,
      title: 'Group French Class Session',
      description: 'Interactive group sessions that foster engagement and collaborative learning.',
      icon: Users,
      color: 'blue',
      price: serviceDetails.group.price
    },
    {
      type: 'exam' as const,
      title: 'French Exam Preparation',
      description: 'Specialized preparation support for French language exams and certifications.',
      icon: BookOpen,
      color: 'yellow',
      price: serviceDetails.exam.price
    },
    {
      type: 'corporate' as const,
      title: 'Corporate French Language Services',
      description: 'Flake Services provides language services to corporate executives who want to improve their French speaking competencies to support business operations.',
      icon: Building,
      color: 'gray',
      price: serviceDetails.corporate.price
    },
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'lime':
        return {
          bg: 'bg-lime-500',
          hover: 'hover:bg-lime-600',
          icon: 'text-lime-500',
          border: 'border-lime-200'
        };
      case 'blue':
        return {
          bg: 'bg-blue-500',
          hover: 'hover:bg-blue-600',
          icon: 'text-blue-500',
          border: 'border-blue-200'
        };
      case 'yellow':
        return {
          bg: 'bg-yellow-500',
          hover: 'hover:bg-yellow-600',
          icon: 'text-yellow-500',
          border: 'border-yellow-200'
        };
      case 'gray':
        return {
          bg: 'bg-gray-800',
          hover: 'hover:bg-gray-900',
          icon: 'text-gray-600',
          border: 'border-gray-200'
        };
      default:
        return {
          bg: 'bg-lime-500',
          hover: 'hover:bg-lime-600',
          icon: 'text-lime-500',
          border: 'border-lime-200'
        };
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-lime-500 to-lime-600 p-6 rounded-t-2xl">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
          <h2 className="text-2xl font-bold text-white mb-2">Choose Your French Learning Path</h2>
          <p className="text-lime-100">
            Select the service that best fits your learning goals and schedule
          </p>
        </div>

        {/* Service Options */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((service) => {
              const colors = getColorClasses(service.color);
              const IconComponent = service.icon;
              
              return (
                <div
                  key={service.type}
                  className={`bg-white border-2 ${colors.border} rounded-xl p-6 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1`}
                >
                  <div className="flex items-center mb-4">
                    <div className="p-3 bg-gray-50 rounded-lg mr-4">
                      <IconComponent className={`h-8 w-8 ${colors.icon}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{service.title}</h3>
                      <p className="text-2xl font-bold text-gray-700">{service.price}</p>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    {service.description}
                  </p>
                  
                  <button
                    onClick={() => onSelectService(service.type)}
                    className={`w-full ${colors.bg} text-white font-bold py-3 px-6 rounded-lg ${colors.hover} transition-all duration-300 transform hover:scale-105`}
                  >
                    {service.type === 'corporate' ? 'Tell Us Your Needs' : 'Schedule a Session'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Additional Info */}
          <div className="mt-8 p-4 bg-lime-50 rounded-lg border border-lime-200">
            <p className="text-lime-800 text-center">
              <strong>Need help choosing?</strong> All our services are designed to help you succeed in your French learning journey. 
              You can always book additional sessions later.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceSelectionModal;