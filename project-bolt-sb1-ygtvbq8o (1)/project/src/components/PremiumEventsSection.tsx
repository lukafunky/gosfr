import React from 'react';
import { Crown, Sparkles, Star, ArrowRight, Zap } from 'lucide-react';

interface PremiumEventsSectionProps {
  onPremiumClick?: () => void;
}

const PremiumEventsSection: React.FC<PremiumEventsSectionProps> = ({ onPremiumClick }) => {
  return (
    <section className="py-16 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-1/4 w-32 h-32 bg-purple-200 rounded-full opacity-20 animate-pulse"></div>
      <div className="absolute top-10 right-1/3 w-24 h-24 bg-cyan-200 rounded-full opacity-30 animate-pulse delay-1000"></div>
      <div className="absolute -top-5 left-1/2 w-16 h-16 bg-pink-200 rounded-full opacity-25 animate-pulse delay-500"></div>
      
      {/* Premium Events CTA Section */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-900 rounded-2xl p-6 shadow-xl border border-purple-300 relative overflow-hidden">
          <div className="relative z-10 text-center">
            <div className="flex items-center justify-center mb-4">
              <Crown className="w-8 h-8 text-yellow-400 mr-2" />
              <h3 className="text-2xl font-bold text-white">
                GOS Premium
              </h3>
              <Crown className="w-8 h-8 text-yellow-400 ml-2" />
            </div>
            
            {/* Premium Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="text-3xl mb-2">⏰</div>
                <h4 className="text-white font-bold text-base mb-1">Zgodnji dostop</h4>
                <p className="text-purple-200 text-sm">Vidiš dogodke 6 mesecev prej</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="text-3xl mb-2">🎟️</div>
                <h4 className="text-white font-bold text-base mb-1">Mesečni giveaway</h4>
                <p className="text-purple-200 text-sm">Možnost zadeti karte za top dogodke</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="text-3xl mb-2">📅</div>
                <h4 className="text-white font-bold text-base mb-1">Koledar dogodkov</h4>
                <p className="text-purple-200 text-sm">Načrtuj svoje dogodke za celo leto</p>
              </div>
            </div>
            
            {/* CTA Button */}
            <button
              onClick={onPremiumClick}
              className="group bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-6 py-3 rounded-xl hover:from-yellow-500 hover:to-orange-600 transition-all duration-300 transform hover:scale-105 font-bold text-base shadow-lg flex items-center mx-auto"
            >
              <Crown className="w-5 h-5 mr-2 group-hover:animate-pulse" />
              Postani GOS Premium - 2.99€/mesec
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PremiumEventsSection;