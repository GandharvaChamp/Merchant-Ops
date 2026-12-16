import { z } from 'zod';

export const provenanceSchema = z.enum([
  'Observed',
  'Merchant-declared',
  'Estimated',
  'Unknown',
]);

export type Provenance = z.infer<typeof provenanceSchema>;

export const merchantProfileSchema = z.object({
  id: z.string(),
  businessName: z.string().min(2, 'Business name is required'),
  ownerName: z.string().min(2, 'Owner name is required'),
  category: z.string().min(2, 'Category is required'),
  location: z.string().min(2, 'Location is required'),
  currency: z.literal('INR'),
  environmentLabel: z.literal('Demo merchant'),
  gstRegistered: z.boolean(),
  gstinPlaceholder: z.string().optional(),
  notificationPreferences: z.object({
    dailyCollectionSummary: z.boolean(),
    failedPaymentAlerts: z.boolean(),
    weeklyReadinessDigest: z.boolean(),
  }),
});

export type MerchantProfile = z.infer<typeof merchantProfileSchema>;
