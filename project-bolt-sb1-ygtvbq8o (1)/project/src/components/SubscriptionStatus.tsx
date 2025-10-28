import React, { useState, useEffect } from 'react';
import { Crown, Calendar, CreditCard, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { stripeHelpers, SubscriptionData } from '../lib/stripe';
import { getProductByPriceId } from '../stripe-config';

interface SubscriptionStatusProps {
  className?: string;
}

const SubscriptionStatus: React.FC<SubscriptionStatusProps> = ({ className = '' }) => {
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await stripeHelpers.getUserSubscription();
      setSubscription(data);
    } catch (err) {
      console.error('Error loading subscription:', err);
      setError('Napaka pri nalaganju naročnine');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: number | null) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('sl-SI', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'trialing':
        return <Clock className="w-5 h-5 text-blue-500" />;
      case 'past_due':
      case 'unpaid':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'canceled':
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Aktivna';
      case 'trialing':
        return 'Preizkusno obdobje';
      case 'past_due':
        return 'Zamuda pri plačilu';
      case 'unpaid':
        return 'Neplačano';
      case 'canceled':
        return 'Preklicana';
      case 'incomplete':
        return 'Nepopolna';
      case 'not_started':
        return 'Ni začeta';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'trialing':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'past_due':
      case 'unpaid':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'canceled':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-xl shadow-lg border border-gray-100 p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="flex items-center mb-4">
            <div className="w-6 h-6 bg-gray-200 rounded-full mr-3"></div>
            <div className="h-6 bg-gray-200 rounded w-32"></div>
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-xl p-6 ${className}`}>
        <div className="flex items-center text-red-700">
          <AlertCircle className="w-5 h-5 mr-2" />
          <span className="font-medium">{error}</span>
        </div>
      </div>
    );
  }

  if (!subscription || subscription.subscription_status === 'not_started') {
    return (
      <div className={`bg-gray-50 border border-gray-200 rounded-xl p-6 ${className}`}>
        <div className="text-center">
          <Crown className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Brez aktivne naročnine</h3>
          <p className="text-gray-600 text-sm">
            Nadgradite na premium za dostop do ekskluzivnih funkcij
          </p>
        </div>
      </div>
    );
  }

  const product = subscription.price_id ? getProductByPriceId(subscription.price_id) : null;
  const statusColor = getStatusColor(subscription.subscription_status);

  return (
    <div className={`bg-white rounded-xl shadow-lg border border-gray-100 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Crown className="w-6 h-6 text-purple-600 mr-3" />
          <h3 className="text-lg font-semibold text-gray-900">Vaša naročnina</h3>
        </div>
        <div className={`flex items-center px-3 py-1 rounded-full border ${statusColor}`}>
          {getStatusIcon(subscription.subscription_status)}
          <span className="ml-2 text-sm font-medium">
            {getStatusText(subscription.subscription_status)}
          </span>
        </div>
      </div>

      {/* Plan Name */}
      {product && (
        <div className="mb-4">
          <h4 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent">
            {product.name}
          </h4>
        </div>
      )}

      {/* Subscription Details */}
      <div className="space-y-3">
        {subscription.current_period_end && (
          <div className="flex items-center justify-between">
            <div className="flex items-center text-gray-600">
              <Calendar className="w-4 h-4 mr-2" />
              <span className="text-sm">Naslednje plačilo:</span>
            </div>
            <span className="text-sm font-medium text-gray-900">
              {formatDate(subscription.current_period_end)}
            </span>
          </div>
        )}

        {subscription.payment_method_brand && subscription.payment_method_last4 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center text-gray-600">
              <CreditCard className="w-4 h-4 mr-2" />
              <span className="text-sm">Plačilna metoda:</span>
            </div>
            <span className="text-sm font-medium text-gray-900">
              {subscription.payment_method_brand.toUpperCase()} ****{subscription.payment_method_last4}
            </span>
          </div>
        )}

        {subscription.cancel_at_period_end && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-4">
            <div className="flex items-center text-yellow-700">
              <AlertCircle className="w-4 h-4 mr-2" />
              <span className="text-sm font-medium">
                Naročnina se bo preklicala ob koncu obdobja
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionStatus;