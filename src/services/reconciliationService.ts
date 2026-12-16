import { Transaction } from '../schemas/transactionSchema';

export interface ReconciliationSummary {
  totalRecords: number;
  matchedCount: number;
  possibleDuplicateIds: string[];
  unmatchedCount: number;
  missingDetailsCount: number;
  needsReviewCount: number;
}

export function computeReconciliationSummary(
  transactions: Transaction[]
): ReconciliationSummary {
  const seenKeys = new Map<string, string>();
  const duplicateIds = new Set<string>();

  let matchedCount = 0;
  let unmatchedCount = 0;
  let missingDetailsCount = 0;
  let needsReviewCount = 0;

  for (const t of transactions) {
    // Normalize key: date + absolute amount + normalized reference
    const normRef = t.reference.trim().toUpperCase();
    const key = `${t.date}|${Math.abs(t.amount)}|${normRef}`;

    if (seenKeys.has(key)) {
      duplicateIds.add(t.id);
      duplicateIds.add(seenKeys.get(key)!);
    } else {
      seenKeys.set(key, t.id);
    }

    if (t.category === 'Needs review' || !t.reviewedByMerchant) {
      needsReviewCount += 1;
    }

    if (!t.customerName || t.description.toLowerCase().includes('missing')) {
      missingDetailsCount += 1;
    }

    if (t.provenance === 'Observed' && t.status === 'SUCCESS') {
      matchedCount += 1;
    } else if (t.channel === 'Other PSP' || t.channel === 'CSV Import') {
      unmatchedCount += 1;
    }
  }

  return {
    totalRecords: transactions.length,
    matchedCount,
    possibleDuplicateIds: Array.from(duplicateIds),
    unmatchedCount,
    missingDetailsCount,
    needsReviewCount,
  };
}
