import { MerchantProfile } from '../schemas/merchantSchema';

export const DEMO_MERCHANT: MerchantProfile = {
  id: 'merch-sharma-001',
  businessName: 'Sharma General Store',
  ownerName: 'Rajesh Sharma',
  category: 'Grocery & Retail',
  location: 'Mumbai, Maharashtra',
  currency: 'INR',
  environmentLabel: 'Demo merchant',
  gstRegistered: true,
  gstinPlaceholder: '27XXXXX1234X1Z5 (Demo)',
  notificationPreferences: {
    dailyCollectionSummary: true,
    failedPaymentAlerts: true,
    weeklyReadinessDigest: false,
  },
};
