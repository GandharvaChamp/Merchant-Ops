import { z } from 'zod';
import { provenanceSchema } from './merchantSchema';

export const paymentStatusSchema = z.enum(['SUCCESS', 'FAILED', 'REFUNDED', 'REVERSED']);
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;

export const paymentChannelSchema = z.enum([
  'Paytm UPI',
  'Paytm QR',
  'Cash (Declared)',
  'Bank Transfer',
  'Other PSP',
  'CSV Import',
]);
export type PaymentChannel = z.infer<typeof paymentChannelSchema>;

export const recordCategorySchema = z.enum([
  'Business sale',
  'Personal transfer',
  'Refund',
  'Loan inflow',
  'Expense',
  'Other',
  'Needs review',
]);
export type RecordCategory = z.infer<typeof recordCategorySchema>;

export const transactionSchema = z.object({
  id: z.string(),
  reference: z.string(),
  date: z.string(), // YYYY-MM-DD
  time: z.string(), // HH:mm
  amount: z.number(),
  status: paymentStatusSchema,
  channel: paymentChannelSchema,
  customerId: z.string().nullable(),
  customerName: z.string().nullable(),
  description: z.string(),
  provenance: provenanceSchema,
  category: recordCategorySchema,
  predictedCategory: recordCategorySchema,
  classificationConfidence: z.enum(['High', 'Medium', 'Low']),
  classificationReason: z.string(),
  reviewedByMerchant: z.boolean(),
  notes: z.string().optional(),
});

export type Transaction = z.infer<typeof transactionSchema>;

export const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  maskedPhone: z.string(),
  firstSeenDate: z.string(),
  lastSeenDate: z.string(),
  totalTransactions: z.number(),
  totalSpent: z.number(),
  isRepeat: z.boolean(),
});

export type Customer = z.infer<typeof customerSchema>;

export const expenseSchema = z.object({
  id: z.string(),
  date: z.string(),
  vendor: z.string(),
  category: z.enum(['Inventory', 'Rent', 'Utilities', 'Staff', 'Logistics', 'Other']),
  amount: z.number(),
  provenance: provenanceSchema,
  hasReceipt: z.boolean(),
});

export type Expense = z.infer<typeof expenseSchema>;

export const liabilitySchema = z.object({
  id: z.string(),
  lenderOrSupplier: z.string(),
  type: z.enum(['Supplier Credit', 'Working Capital Loan', 'Equipment EMI', 'Other']),
  outstandingAmount: z.number().nullable(), // null = Unknown
  monthlyObligation: z.number().nullable(),
  dueDate: z.string().nullable(),
  provenance: provenanceSchema,
});

export type Liability = z.infer<typeof liabilitySchema>;

export const recommendationStatusSchema = z.enum([
  'New',
  'Accepted',
  'In Progress',
  'Completed',
  'Dismissed',
]);
export type RecommendationStatus = z.infer<typeof recommendationStatusSchema>;

export const recommendationSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.enum(['Repeat Customers', 'Collection Timing', 'Weekend Opportunity', 'Payment Failures', 'Records Hygiene']),
  impactEstimate: z.string(),
  evidence: z.string(),
  suggestedAction: z.string(),
  status: recommendationStatusSchema,
  feedback: z.string().optional(),
  updatedAt: z.string(),
});

export type Recommendation = z.infer<typeof recommendationSchema>;

export const checklistItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  category: z.enum(['Supplier Costs', 'Rent', 'Utilities', 'Loan Liabilities', 'Sales Records']),
  completed: z.boolean(),
  provenance: provenanceSchema,
  notes: z.string().optional(),
});

export type ChecklistItem = z.infer<typeof checklistItemSchema>;

export const scenarioInputsSchema = z.object({
  investmentAmount: z.number().min(0),
  expectedAdditionalCollections: z.number().min(0),
  estimatedCosts: z.number().min(0),
  durationMonths: z.number().min(1).max(24),
});

export type ScenarioInputs = z.infer<typeof scenarioInputsSchema>;
