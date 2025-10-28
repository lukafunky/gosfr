import { supabase } from './supabase';

export interface CheckoutSessionRequest {
  priceId: string;
  mode: 'payment' | 'subscription';
  successUrl?: string;
  cancelUrl?: string;
}

export interface CheckoutSessionResponse {
  sessionId: string;
  url: string;
}

export interface SubscriptionData {
  customer_id: string;
  subscription_id: string | null;
  subscription_status: string;
  price_id: string | null;
  current_period_start: number | null;
  current_period_end: number | null;
  cancel_at_period_end: boolean;
  payment_method_brand: string | null;
  payment_method_last4: string | null;
}

export interface OrderData {
  customer_id: string;
  order_id: number;
  checkout_session_id: string;
  payment_intent_id: string;
  amount_subtotal: number;
  amount_total: number;
  currency: string;
  payment_status: string;
  order_status: string;
  order_date: string;
}

export const stripeHelpers = {
  // Create checkout session
  createCheckoutSession: async (request: CheckoutSessionRequest): Promise<CheckoutSessionResponse> => {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session?.access_token) {
      throw new Error('User not authenticated');
    }

    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/stripe-checkout`;
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        price_id: request.priceId,
        mode: request.mode,
        success_url: request.successUrl || `${window.location.origin}/success`,
        cancel_url: request.cancelUrl || `${window.location.origin}/cancel`,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create checkout session');
    }

    const data = await response.json();
    return data;
  },

  // Get user subscription
  getUserSubscription: async (): Promise<SubscriptionData | null> => {
    const { data, error } = await supabase
      .from('stripe_user_subscriptions')
      .select('*')
      .maybeSingle();

    if (error) {
      console.error('Error fetching subscription:', error);
      return null;
    }

    return data;
  },

  // Get user orders
  getUserOrders: async (): Promise<OrderData[]> => {
    const { data, error } = await supabase
      .from('stripe_user_orders')
      .select('*')
      .order('order_date', { ascending: false });

    if (error) {
      console.error('Error fetching orders:', error);
      return [];
    }

    return data || [];
  },

  // Check if user has active subscription
  hasActiveSubscription: async (): Promise<boolean> => {
    const subscription = await stripeHelpers.getUserSubscription();
    return subscription?.subscription_status === 'active';
  },

  // Get subscription plan name
  getSubscriptionPlanName: async (): Promise<string | null> => {
    const subscription = await stripeHelpers.getUserSubscription();
    
    if (!subscription?.price_id) {
      return null;
    }

    // Map price IDs to plan names
    const planNames: Record<string, string> = {
      'price_1Ryre9KI8GuMZbrSWBHzhkiV': 'GOS Premium',
      'price_1RyrbkKI8GuMZbrSht3kmh9s': 'Vozniški račun'
    };

    return planNames[subscription.price_id] || 'Premium Plan';
  }
};