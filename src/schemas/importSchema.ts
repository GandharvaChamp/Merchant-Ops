import { z } from 'zod';

export const csvRowSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  reference: z.string().min(1, 'Reference is required'),
  amount: z.number().refine((v) => !Number.isNaN(v) && v !== 0, 'Amount must be non-zero'),
  description: z.string().min(1, 'Description is required'),
  channel: z.string().optional(),
  status: z.string().optional(),
});

export type CsvImportRow = z.infer<typeof csvRowSchema>;

export interface CsvColumnMapping {
  date: string;
  reference: string;
  amount: string;
  description: string;
  channel?: string;
  status?: string;
}
