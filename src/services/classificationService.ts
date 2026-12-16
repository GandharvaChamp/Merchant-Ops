import { RecordCategory, Transaction } from '../schemas/transactionSchema';
import { CsvImportRow } from '../schemas/importSchema';

export interface ClassificationResult {
  predictedCategory: RecordCategory;
  confidence: 'High' | 'Medium' | 'Low';
  reason: string;
}

export function classifyTransactionRuleBased(
  description: string,
  amount: number,
  status?: string,
  channel?: string
): ClassificationResult {
  const desc = description.toLowerCase();
  const st = (status ?? 'SUCCESS').toUpperCase();
  const ch = (channel ?? '').toLowerCase();

  if (st === 'REFUNDED' || st === 'REVERSED' || amount < 0 || desc.includes('refund')) {
    return {
      predictedCategory: 'Refund',
      confidence: 'High',
      reason: 'Negative amount, refund keyword, or reversed/refunded status.',
    };
  }

  if (desc.includes('loan') || desc.includes('disbursal') || desc.includes('nbfc')) {
    return {
      predictedCategory: 'Loan inflow',
      confidence: 'High',
      reason: 'Matched loan or disbursal keyword in description.',
    };
  }

  if (
    desc.includes('family') ||
    desc.includes('personal') ||
    desc.includes('self') ||
    desc.includes('friend')
  ) {
    return {
      predictedCategory: 'Personal transfer',
      confidence: 'Medium',
      reason: 'Description suggests a personal or family transfer.',
    };
  }

  if (
    desc.includes('rent') ||
    desc.includes('electricity') ||
    desc.includes('wholesale') ||
    desc.includes('salary') ||
    desc.includes('wages')
  ) {
    return {
      predictedCategory: 'Expense',
      confidence: 'High',
      reason: 'Matched business expense keyword.',
    };
  }

  if (ch.includes('paytm') || desc.includes('grocery') || desc.includes('sale')) {
    return {
      predictedCategory: 'Business sale',
      confidence: 'High',
      reason: 'Matched merchant collection channel or retail sale description.',
    };
  }

  return {
    predictedCategory: 'Needs review',
    confidence: 'Low',
    reason: 'Insufficient context to classify automatically; merchant review recommended.',
  };
}

export function buildTransactionFromCsvRow(
  row: CsvImportRow,
  index: number
): Transaction {
  const classification = classifyTransactionRuleBased(
    row.description,
    row.amount,
    row.status,
    row.channel
  );

  const normalizedStatus =
    row.status?.toUpperCase() === 'FAILED'
      ? 'FAILED'
      : row.status?.toUpperCase() === 'REFUNDED'
      ? 'REFUNDED'
      : 'SUCCESS';

  return {
    id: `csv-${Date.now()}-${index}`,
    reference: row.reference.trim(),
    date: row.date,
    time: '12:00',
    amount: row.amount,
    status: normalizedStatus,
    channel: 'CSV Import',
    customerId: null,
    customerName: 'CSV Imported Record',
    description: row.description.trim(),
    provenance: 'Merchant-declared',
    category: classification.predictedCategory,
    predictedCategory: classification.predictedCategory,
    classificationConfidence: classification.confidence,
    classificationReason: classification.reason,
    reviewedByMerchant: classification.predictedCategory !== 'Needs review',
  };
}
