
import { IAPProduct } from "../types";

const PRODUCT_IDS = ['remove_ads', 'mafia_friends'];

class BillingService {
  private service: any = null;
  private isInitialized: boolean = false;

  // Initialize the Digital Goods Service for Google Play Billing
  async initialize(): Promise<boolean> {
    if (!('getDigitalGoodsService' in window)) {
      console.warn("Digital Goods API is not supported in this browser environment.");
      return false;
    }

    try {
      /**
       * getDigitalGoodsService can throw "Access denied from cross-site frames" 
       * if the app is running inside an iframe (like many development previews) 
       * that lacks the necessary permissions or is not a Trusted Web Activity.
       */
      // @ts-ignore
      this.service = await window.getDigitalGoodsService("https://play.google.com/billing");
      this.isInitialized = true;
      return true;
    } catch (e: any) {
      if (e.name === 'SecurityError') {
        console.error("Billing security error: Likely running in an unauthorized iframe.");
      } else {
        console.error("Billing initialization failed:", e);
      }
      return false;
    }
  }

  // Fetch product details from the store
  async getProducts(): Promise<IAPProduct[]> {
    if (!this.isInitialized || !this.service) {
      // Return fallback mocks if service is unavailable for development/unsupported environments
      return [
        { id: 'remove_ads', title: 'Ad-Free Pack', description: 'Remove all ads permanently', price: '$4.99' },
        { id: 'mafia_friends', title: 'Mafia Specialist', description: 'Unlock Mafia role in Friends mode', price: '$2.99' }
      ];
    }
    try {
      const details = await this.service.getDetails(PRODUCT_IDS);
      return details.map((d: any) => ({
        id: d.itemId,
        title: d.title,
        description: d.description,
        price: d.price.value + ' ' + d.price.currency
      }));
    } catch (e) {
      console.error("Failed to fetch product details", e);
      return [
        { id: 'remove_ads', title: 'Ad-Free Pack', description: 'Remove all ads permanently', price: '$4.99' },
        { id: 'mafia_friends', title: 'Mafia Specialist', description: 'Unlock Mafia role in Friends mode', price: '$2.99' }
      ];
    }
  }

  // Trigger a purchase flow using Payment Request API
  async purchase(productId: string): Promise<boolean> {
    if (!this.isInitialized || !this.service) return false;
    try {
      const paymentMethodData = [{
        supportedMethods: "https://play.google.com/billing",
        data: { sku: productId }
      }];
      // @ts-ignore
      const request = new PaymentRequest(paymentMethodData);
      const response = await request.show();
      // In a real PWA context, you'd validate the purchase token with your backend here
      await response.complete('success');
      return true;
    } catch (e) {
      console.error("Purchase flow failed", e);
      return false;
    }
  }

  // Restore previously owned purchases
  async restorePurchases(): Promise<string[]> {
    if (!this.isInitialized || !this.service) return [];
    try {
      const purchases = await this.service.listPurchases();
      return purchases.map((p: any) => p.itemId);
    } catch (e) {
      console.error("Failed to restore purchases", e);
      return [];
    }
  }
}

// Fix: Export the billingService instance to be used by App.tsx and Store.tsx
export const billingService = new BillingService();
