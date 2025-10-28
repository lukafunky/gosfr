import React, { useState } from 'react';
import { useEffect } from 'react';
import { X, Crown, Star, Check, Loader2, Zap, Users, Camera, Megaphone } from 'lucide-react';
import { stripeProducts, StripeProduct } from '../stripe-config';
import { stripeHelpers } from '../lib/stripe';

interface PricingModalProps {
  onClose: () => void;
  selectedProductId?: string;
}

const PricingModal: React.FC<PricingModalProps> = ({ onClose, selectedProductId }) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check URL params for driver pricing
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const pricing = urlParams.get('pricing');
    
    if (pricing === 'driver') {
      // Clear URL param
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Check URL params for driver pricing
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const pricing = urlParams.get('pricing');
    
    if (pricing === 'driver') {
      // Clear URL param
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handlePurchase = async (product: StripeProduct) => {
    setLoading(product.id);
    setError(null);

    try {
      const { url } = await stripeHelpers.createCheckoutSession({
        priceId: product.priceId,
        mode: product.mode,
        successUrl: `${window.location.origin}/success?product=${product.id}`,
        cancelUrl: window.location.origin,
      });

      // Redirect to Stripe Checkout
      window.location.href = url;
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err instanceof Error ? err.message : 'Prišlo je do napake pri plačilu');
      setLoading(null);
    }
  };

  const getProductIcon = (productName: string) => {
    switch (productName) {
      case 'Gos Premium':
        return <Crown className="w-8 h-8" />;
      case 'Premium dogodek':
        return <Megaphone className="w-8 h-8" />;
      case 'Standardni dogodek':
        return <Users className="w-8 h-8" />;
      case 'Mesečna naročnina za Vozniški račun':
        return <Zap className="w-8 h-8" />;
      default:
        return <Star className="w-8 h-8" />;
    }
  };

  const getProductFeatures = (productName: string): string[] => {
    switch (productName) {
      case 'Gos Premium':
        return [
          'Kreiranje lastnih skupin',
          'Premium dogodki z večjo vidnostjo',
          'Dodajanje slik in videov',
          'Ekskluzivne funkcije',
          'Izpostavljen profil',
          'Večji doseg objav'
        ];
      case 'Premium dogodek':
        return [
          'Izpostavitev na vrhu',
          'Dodajanje slik in videov',
          'Večja promocija',
          'Prioritetna vidnost',
          'Analitika dogodka',
          'Ekskluzivne možnosti'
        ];
      case 'Standardni dogodek':
        return [
          'Vidnost v skupnosti',
          'Osnovne informacije',
          'Datum in lokacija',
          'Brezplačna objava',
          'Enostavno urejanje',
          'Dostop do komentarjev'
        ];
      case 'Mesečna naročnina za Vozniški račun':
        return [
          'Neomejen dostop',
          'Hitrejše iskanje potnikov',
          'Objavljanje brez omejitev',
          'Prioritetna obvestila',
          'Večja vidnost',
          'Brez skritih stroškov'
        ];
      default:
        return ['Osnovne funkcije', 'Standardna podpora'];
    }
  };

  const getProductGradient = (productName: string): string => {
    switch (productName) {
      case 'Gos Premium':
        return 'from-purple-600 to-pink-600';
      case 'Premium dogodek':
        return 'from-orange-500 to-red-600';
      case 'Standardni dogodek':
        return 'from-blue-500 to-cyan-600';
      case 'Mesečna naročnina za Vozniški račun':
        return 'from-green-500 to-emerald-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const isSubscription = (product: StripeProduct) => product.mode === 'subscription';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-cyan-600 px-8 py-6 rounded-t-3xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Izberi svoj paket</h2>
              <p className="text-purple-100">Odklenite polno moč GOS platforme</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mx-8 mt-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Products Grid */}
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stripeProducts.map((product) => {
              const isSelected = selectedProductId === product.id;
              const isLoadingThis = loading === product.id;
              const gradient = getProductGradient(product.name);
              const features = getProductFeatures(product.name);
              
              return (
                <div
                  key={product.id}
                  className={`relative bg-white border-2 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl ${
                    isSelected 
                      ? 'border-purple-500 shadow-lg ring-4 ring-purple-200' 
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  {/* Popular badge for premium products */}
                  {(product.name === 'Gos Premium' || product.name === 'Premium dogodek') && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <div className={`bg-gradient-to-r ${gradient} text-white px-4 py-1 rounded-full text-sm font-bold flex items-center shadow-lg`}>
                        <Star className="w-4 h-4 mr-1 fill-current" />
                        PRILJUBLJENO
                      </div>
                    </div>
                  )}

                  {/* Product Header */}
                  <div className="text-center mb-6">
                    <div className={`w-16 h-16 bg-gradient-to-r ${gradient} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                      <div className="text-white">
                        {getProductIcon(product.name)}
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {product.name}
                    </h3>
                    
                    {product.price && (
                      <div className="mb-4">
                        <span className="text-4xl font-bold text-gray-900">
                          {product.price}
                        </span>
                        {isSubscription(product) && (
                          <span className="text-gray-600 text-lg">/mesec</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 text-sm leading-relaxed mb-6">
                    {product.description}
                  </p>

                  {/* Features */}
                  <div className="space-y-3 mb-8">
                    {features.map((feature, index) => (
                      <div key={index} className="flex items-center">
                        <div className={`w-5 h-5 bg-gradient-to-r ${gradient} rounded-full flex items-center justify-center mr-3 flex-shrink-0`}>
                          <Check className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-gray-700 text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* Purchase Button */}
                  <button
                    onClick={() => handlePurchase(product)}
                    disabled={!!loading}
                    className={`w-full bg-gradient-to-r ${gradient} text-white py-4 px-6 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105 font-bold text-lg flex items-center justify-center ${
                      loading && !isLoadingThis ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {isLoadingThis ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Preusmerjam...
                      </>
                    ) : (
                      <>
                        {isSubscription(product) ? 'Naroči se' : 'Kupi zdaj'}
                        <div className="ml-2 w-2 h-2 bg-white rounded-full animate-ping"></div>
                      </>
                    )}
                  </button>

                  {/* Additional info for subscriptions */}
                  {isSubscription(product) && (
                    <p className="text-center text-xs text-gray-500 mt-3">
                      Prekličete lahko kadarkoli
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-12 p-8 bg-gradient-to-r from-purple-50 to-cyan-50 rounded-2xl border border-purple-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Imate vprašanja o naših paketih?
            </h3>
            <p className="text-gray-600 mb-6">
              Naša ekipa vam bo z veseljem pomagala izbrati pravi paket za vaše potrebe.
            </p>
            <button className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-8 py-3 rounded-xl hover:from-purple-700 hover:to-cyan-700 transition-all font-semibold">
              Kontaktiraj podporo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingModal;