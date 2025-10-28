import React from 'react';
import { Search, User, UserCircle, Crown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { stripeHelpers } from '../lib/stripe';
import logoImage from '../../GRAFIKE/SLIKE/GOSLOGO.png';

interface HeaderProps {
  onSignUpClick: () => void;
  isLoggedIn: boolean;
  onUploadEventClick: () => void;
  onProfileClick?: () => void;
  onFeedClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onSignUpClick, isLoggedIn, onUploadEventClick, onProfileClick, onFeedClick }) => {
  const [subscriptionPlan, setSubscriptionPlan] = useState<string | null>(null);

  useEffect(() => {
    if (isLoggedIn) {
      loadSubscriptionPlan();
    }
  }, [isLoggedIn]);

  const loadSubscriptionPlan = async () => {
    try {
      const planName = await stripeHelpers.getSubscriptionPlanName();
      setSubscriptionPlan(planName);
    } catch (error) {
      console.error('Error loading subscription plan:', error);
    }
  };

  return (
    <header className="bg-[#0F0F1A]/80 backdrop-blur-xl border-b border-white/10 z-50">
      <div className="container mx-auto px-4 py-3 md:py-4">
        <div className="flex items-center justify-between">
          <img
            src={logoImage}
            alt="GOS Logo"
            className="w-16 h-16 md:w-20 md:h-20 object-contain animate-pulse-glow"
          />

          <nav className="hidden md:flex items-center space-x-8">
            <a href="#" className="text-white/90 hover:text-[#00DDFA] transition-colors font-semibold text-sm uppercase tracking-wide">
              Domov
            </a>
            <button
              onClick={onFeedClick}
              className="text-white/90 hover:text-[#00DDFA] transition-colors font-semibold text-sm uppercase tracking-wide"
            >
              Družabo
            </button>
            <button
              onClick={onUploadEventClick}
              className="text-white/90 hover:text-[#EB05CC] transition-colors font-semibold text-sm uppercase tracking-wide"
            >
              Objavi dogodek
            </button>
          </nav>

          <div className="flex items-center space-x-4">
            {isLoggedIn && subscriptionPlan && (
              <div className="hidden md:flex items-center bg-gradient-to-r from-[#00DDFA]/20 to-[#EB05CC]/20 text-[#00DDFA] px-5 py-2 rounded-full border border-[#00DDFA]/30 backdrop-blur-sm shadow-lg shadow-[#00DDFA]/20">
                <Crown className="w-4 h-4 mr-2" />
                <span className="text-sm font-bold uppercase tracking-wider">{subscriptionPlan}</span>
              </div>
            )}

            {isLoggedIn && (
              <button
                onClick={onProfileClick}
                className="p-2 hover:bg-white/10 rounded-xl transition-all group backdrop-blur-sm border border-transparent hover:border-[#00DDFA]/30"
                title="Moj profil"
              >
                <UserCircle className="w-6 h-6 text-white/80 group-hover:text-[#00DDFA] transition-colors" />
              </button>
            )}
            {!isLoggedIn && (
              <button
                onClick={onSignUpClick}
                className="bg-gradient-to-r from-[#00DDFA] to-[#EB05CC] text-white font-black px-8 py-3 rounded-2xl hover:shadow-2xl hover:shadow-[#EB05CC]/50 transition-all transform hover:scale-105 uppercase tracking-wider text-sm"
              >
                Sign Up
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
