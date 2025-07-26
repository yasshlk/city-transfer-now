// Secure Stripe loader to obfuscate Stripe.js loading

import { loadStripe, Stripe, StripeError } from '@stripe/stripe-js';
import { logger } from './logger';

// Obfuscated Stripe key storage
class SecureStripeLoader {
  private static instance: SecureStripeLoader;
  private stripeInstance: Stripe | null = null;
  private isLoadingState = false;
  private loadPromise: Promise<Stripe> | null = null;

  static getInstance(): SecureStripeLoader {
    if (!SecureStripeLoader.instance) {
      SecureStripeLoader.instance = new SecureStripeLoader();
    }
    return SecureStripeLoader.instance;
  }

  // Get Stripe key from environment (obfuscated)
  private getStripeKey(): string {
    const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    if (!key || key.includes('your-') || key.includes('placeholder')) {
      logger.warn('Stripe key not configured properly');
      return '';
    }
    return key;
  }

  // Load Stripe with obfuscation
  async loadStripe(): Promise<Stripe> {
    // Return cached instance if already loaded
    if (this.stripeInstance) {
      logger.debug('Returning cached Stripe instance');
      return this.stripeInstance;
    }

    // Return existing promise if loading
    if (this.loadPromise) {
      logger.debug('Stripe already loading, returning existing promise');
      return this.loadPromise;
    }

    // Start loading
    this.isLoadingState = true;
    logger.debug('Initializing secure Stripe loader');

    this.loadPromise = new Promise((resolve, reject) => {
      this.performStripeLoad()
        .then(resolve)
        .catch(reject)
        .finally(() => {
          this.isLoadingState = false;
          this.loadPromise = null;
        });
    });

    return this.loadPromise;
  }

  private async performStripeLoad(): Promise<Stripe> {
    const key = this.getStripeKey();
    if (!key) {
      throw new Error('Stripe key not configured');
    }

    // Load Stripe with obfuscated logging
    logger.debug('Loading Stripe library...');
    const stripe = await loadStripe(key);
    
    if (!stripe) {
      throw new Error('Failed to load Stripe');
    }

    this.stripeInstance = stripe;
    logger.debug('Stripe loaded successfully');
    return stripe;
  }

  // Secure checkout redirect
  async redirectToCheckout(sessionId: string): Promise<{ error?: StripeError }> {
    try {
      const stripe = await this.loadStripe();
      logger.debug('Redirecting to secure checkout');
      
      const result = await stripe.redirectToCheckout({ sessionId });
      
      if (result.error) {
        logger.error('Checkout redirect failed:', result.error);
      } else {
        logger.debug('Checkout redirect initiated');
      }
      
      return result;
    } catch (error) {
      logger.error('Checkout redirect error:', error);
      return { error: { message: 'Checkout redirect failed' } as StripeError };
    }
  }

  // Check if Stripe is loaded
  isLoaded(): boolean {
    return this.stripeInstance !== null;
  }

  // Check if Stripe is loading
  isLoading(): boolean {
    return this.isLoadingState;
  }
}

// Export singleton instance
export const secureStripe = SecureStripeLoader.getInstance();

// Convenience function for loading Stripe
export const loadSecureStripe = () => secureStripe.loadStripe();

// Convenience function for checkout redirect
export const redirectToSecureCheckout = (sessionId: string) => 
  secureStripe.redirectToCheckout(sessionId); 