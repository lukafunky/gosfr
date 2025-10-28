import React from 'react';
import { Plus, Sparkles, Users, Calendar } from 'lucide-react';

interface EventUploadSectionProps {
  onUploadClick: () => void;
  isLoggedIn: boolean;
}

const EventUploadSection: React.FC<EventUploadSectionProps> = ({ onUploadClick, isLoggedIn }) => {
  return (
    <section className="py-16 bg-gradient-to-r from-purple-600 via-cyan-500 to-purple-600 relative overflow-hidden">
      {/* Background Animation */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-20 h-20 bg-white bg-opacity-10 rounded-full animate-pulse"></div>
        <div className="absolute top-32 right-20 w-16 h-16 bg-white bg-opacity-10 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-white bg-opacity-10 rounded-full animate-pulse delay-500"></div>
        <div className="absolute bottom-32 right-1/3 w-24 h-24 bg-white bg-opacity-10 rounded-full animate-pulse delay-700"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Icon with animation */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center animate-bounce">
                <Plus className="w-10 h-10 text-white" />
              </div>
              <div className="absolute -top-2 -right-2">
                <Sparkles className="w-8 h-8 text-yellow-300 animate-spin" />
              </div>
            </div>
          </div>

          {/* Main heading */}
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Organiziraš <span className="text-yellow-300">dogodek</span>?
          </h2>
          
          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-purple-100 mb-8 leading-relaxed">
            Deli ga s skupnostjo in povabi ljudi na svojo zabavo! 🎉
          </p>

          {/* Features */}
          <div className="flex flex-wrap justify-center gap-6 mb-10">
            <div className="flex items-center text-white bg-white bg-opacity-20 px-4 py-2 rounded-full">
              <Users className="w-5 h-5 mr-2" />
              <span className="font-medium">Dosegni več ljudi</span>
            </div>
            <div className="flex items-center text-white bg-white bg-opacity-20 px-4 py-2 rounded-full">
              <Calendar className="w-5 h-5 mr-2" />
              <span className="font-medium">Enostavna objava</span>
            </div>
            <div className="flex items-center text-white bg-white bg-opacity-20 px-4 py-2 rounded-full">
              <Sparkles className="w-5 h-5 mr-2" />
              <span className="font-medium">Brezplačno</span>
            </div>
          </div>

          {/* CTA Button */}
          <button
            onClick={onUploadClick}
            className="group bg-white text-purple-600 px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 hover:bg-yellow-50 flex items-center mx-auto"
          >
            <Plus className="w-6 h-6 mr-3 group-hover:rotate-90 transition-transform duration-300" />
            {isLoggedIn ? 'Objavi dogodek' : 'Registriraj se in objavi'}
            <div className="ml-3 w-2 h-2 bg-purple-600 rounded-full animate-ping"></div>
          </button>

          {/* Small text */}
          <p className="text-purple-200 text-sm mt-6">
            Pridruži se že preko <span className="font-bold text-yellow-300">1000+</span> organizatorjem dogodkov
          </p>
        </div>
      </div>
    </section>
  );
};

export default EventUploadSection;