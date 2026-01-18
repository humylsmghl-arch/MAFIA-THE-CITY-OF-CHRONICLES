
import { IAPProduct } from "../types";

const PRODUCT_IDS = ['remove_ads', 'mafia_friends'];

class BillingService {
  private service: any = null;

  async initialize(): Promise<boolean> {
    if (!('getDigitalGoodsService' in window)) {
      console.warn("Digital Goods API not supported in this environment. Ensure this is running in a TWA or Google Play environment.");
      return false;
    }

    try {
      // @ts-ignore
      this.service = await window.getDigitalGoodsService("https://play.google.com/billing");
      return true;
    } catch (e) {
      console.error("Failed to initialize billing service:", e);
      return false;
    }
  }

  async getProducts(): Promise<IAPProduct[]> {
    if (!this.service) return [];

    try {
      const details = await this.service.getDetails(PRODUCT_IDS);
      return details.map((d: any) => ({
        id: d.itemId,
        title: d.title,
        description: d.description,
        price: d.price.value + " " + d.price.currency
      }));
    } catch (e) {
      console.error("Failed to fetch product details:", e);
      return [];
    }
  }

  async purchase(productId: string): Promise<boolean> {
    if (!this.service) {
      console.error("Billing service not initialized.");
      return false;
    }

    try {
      const paymentMethods = [{
        supportedMethods: "https://play.google.com/billing",
        data: { sku: productId }
      }];

      const paymentDetails = {
        total: {
          label: "Total",
          amount: { currency: "USD", value: "0" } // Price determined by Google Play SKU
        }
      };

      const request = new PaymentRequest(paymentMethods, paymentDetails);
      const response = await request.show();
      
      // In production, verify the purchaseToken from response.details on your server.
      // Digital Goods API items are usually non-consumable for these types.
      // We assume client-side success for this implementation.
      await response.complete("success");
      return true;
    } catch (e) {
      console.error("Purchase failed or cancelled:", e);
      return false;
    }
  }

  async restorePurchases(): Promise<string[]> {
    if (!this.service) return [];

    try {
      const purchases = await this.service.listPurchases();
      // Returns a list of item IDs the user currently owns
      return purchases.map((p: any) => p.itemId);
    } catch (e) {
      console.error("Failed to restore purchases:", e);
      return [];
    }
  }
}

export const billingService = new BillingService();
