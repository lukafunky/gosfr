import React, { useEffect, useState } from 'react';
import { CheckCircle, ArrowRight, Home, Calendar, Crown, Star } from 'lucide-react';
import { getProductById } from '../stripe-config';
import { stripeHelpers } from '../lib/stripe';

interface SuccessPageProps {
  onBackToHome: () => void;
}

const SuccessPage: React.FC<SuccessPageProps> = ({ onBackToHome }) => {
  const [productName, setProductName] = useState<string>('');
  const [isSubscription, setIsSubscription] = useState(false);
  const [subscriptionPlan, setSubscriptionPlan] = useState<string | null>(null);

  useEffect(() => {
    // Get product info from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('product');
    
    if (productId) {
      const product = getProductById(productId);
      if (product) {
        setProductName(product.name);
        setIsSubscription(product.mode === 'subscription');
      }
    }

    // Load current subscription plan
    loadSubscriptionPlan();
  }, []);

  const loadSubscriptionPlan = async () => {
    try {
      const planName = await stripeHelpers.getSubscriptionPlanName();
      setSubscriptionPlan(planName);
    } catch (error) {
      console.error('Error loading subscription plan:', error);
    }
  };

  const getSuccessIcon = () => {
    if (productName.includes('Premium') || productName.includes('Vozniški')) {
      return <Crown className="w-20 h-20 text-yellow-500" />;
    }
    return <CheckCircle className="w-20 h-20 text-green-500" />;
  };

  const getSuccessMessage = () => {
    if (isSubscription) {
      return {
        title: 'Dobrodošli v Premium skupnosti! 🎉',
        subtitle: `Uspešno ste se naročili na ${productName}`,
        description: 'Vaša naročnina je aktivna in lahko takoj začnete uporabljati vse premium funkcije.'
      };
    } else {
      return {
        title: 'Plačilo uspešno! ✨',
        subtitle: `Uspešno ste kupili ${productName}`,
        description: 'Vaš nakup je bil uspešno obdelan in lahko takoj začnete uporabljati storitev.'
      };
    }
  };

  const successInfo = getSuccessMessage();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Success Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 text-center relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500"></div>
          
          {/* Floating elements */}
          <div className="absolute top-8 left-8 text-yellow-400 animate-bounce">
            <Star className="w-6 h-6 fill-current" />
          </div>
          <div className="absolute top-12 right-12 text-purple-400 animate-bounce delay-300">
            <Star className="w-5 h-5 fill-current" />
          </div>
          <div className="absolute bottom-12 left-12 text-cyan-400 animate-bounce delay-700">
            <Star className="w-4 h-4 fill-current" />
          </div>

          {/* Success Icon */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              {getSuccessIcon()}
              <div className="absolute -top-2 -right-2 animate-ping">
                <div className="w-6 h-6 bg-green-400 rounded-full opacity-75"></div>
              </div>
            </div>
          </div>

          {/* Success Message */}
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
            {successInfo.title}
          </h1>
          
          <h2 className="text-xl md:text-2xl text-gray-700 mb-6 font-semibold">
            {successInfo.subtitle}
          </h2>
          
          <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-lg mx-auto">
            {successInfo.description}
          </p>

          {/* Current Plan Display */}
          {subscriptionPlan && (
            <div className="bg-gradient-to-r from-purple-50 to-cyan-50 border border-purple-200 rounded-2xl p-6 mb-8">
              <div className="flex items-center justify-center mb-3">
                <Crown className="w-6 h-6 text-purple-600 mr-2" />
                <span className="text-lg font-bold text-gray-900">Vaš trenutni paket</span>
              </div>
              <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent">
                {subscriptionPlan}
              </div>
            </div>
          )}

          {/* Next Steps */}
          <div className="bg-gray-50 rounded-2xl p-6 mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Kaj sledi?</h3>
            <div className="space-y-3 text-left max-w-md mx-auto">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <span className="text-white font-bold text-sm">1</span>
                </div>
                <span className="text-gray-700">Raziskujte nove funkcije na vaši nadzorni plošči</span>
              </div>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <span className="text-white font-bold text-sm">2</span>
                </div>
                <span className="text-gray-700">Ustvarite svoj prvi premium dogodek</span>
              </div>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <span className="text-white font-bold text-sm">3</span>
                </div>
                <span className="text-gray-700">Povežite se z drugimi premium uporabniki</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onBackToHome}
              className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-8 py-4 rounded-xl hover:from-purple-700 hover:to-cyan-700 transition-all duration-300 transform hover:scale-105 font-bold text-lg shadow-lg flex items-center justify-center"
            >
              <Home className="w-5 h-5 mr-2" />
              Nazaj na domačo stran
            </button>
            
            <button
              onClick={() => {
                // Navigate to events or dashboard
                window.location.href = '#events';
                onBackToHome();
              }}
              className="border-2 border-purple-600 text-purple-600 px-8 py-4 rounded-xl hover:bg-purple-50 transition-all duration-300 font-bold text-lg flex items-center justify-center"
            >
              <Calendar className="w-5 h-5 mr-2" />
              Raziskuj dogodke
              <ArrowRight className="w-5 h-5 ml-2" />
            </button>
          </div>

          {/* Support */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-gray-500 text-sm">
              Potrebujete pomoč? Kontaktirajte našo podporo na{' '}
              <a href="mailto:support@gos.si" className="text-purple-600 hover:text-purple-700 font-medium">
                support@gos.si
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessPage;