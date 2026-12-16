import {
  ChecklistItem,
  Expense,
  Liability,
  ScenarioInputs,
  Transaction,
} from '../schemas/transactionSchema';
import { safeDivide } from '../utils/calculations';

export interface ReadinessSummary {
  paytmObservedCollections: number;
  merchantDeclaredSales: number;
  recordedExpenses: number;
  knownLiabilitiesTotal: number;
  unknownLiabilitiesCount: number;
  checklistCompleted: number;
  checklistTotal: number;
  recordCompletenessPct: number;
  missingItems: string[];
}

export interface ScenarioOutcome {
  label: 'Conservative' | 'Expected' | 'Optimistic';
  projectedCollections: number;
  estimatedCosts: number;
  netOperatingGain: number;
  netCashAfterInvestment: number;
  monthlyNetImpact: number;
}

export function computeReadinessSummary(
  transactions: Transaction[],
  expenses: Expense[],
  liabilities: Liability[],
  checklist: ChecklistItem[]
): ReadinessSummary {
  const paytmObservedCollections = transactions
    .filter(
      (t) =>
        (t.channel === 'Paytm UPI' || t.channel === 'Paytm QR') &&
        t.status === 'SUCCESS'
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const merchantDeclaredSales = transactions
    .filter((t) => t.channel === 'Cash (Declared)' && t.status === 'SUCCESS')
    .reduce((sum, t) => sum + t.amount, 0);

  const recordedExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const knownLiabilitiesTotal = liabilities
    .filter((l) => l.outstandingAmount !== null)
    .reduce((sum, l) => sum + (l.outstandingAmount ?? 0), 0);

  const unknownLiabilitiesCount = liabilities.filter(
    (l) => l.outstandingAmount === null
  ).length;

  const checklistCompleted = checklist.filter((c) => c.completed).length;
  const checklistTotal = checklist.length;
  const recordCompletenessPct = Math.round(
    safeDivide(checklistCompleted, checklistTotal, 0) * 100
  );

  const missingItems = [
    ...checklist.filter((c) => !c.completed).map((c) => c.label),
    ...(unknownLiabilitiesCount > 0
      ? [`${unknownLiabilitiesCount} liability balance(s) marked Unknown`]
      : []),
  ];

  return {
    paytmObservedCollections,
    merchantDeclaredSales,
    recordedExpenses,
    knownLiabilitiesTotal,
    unknownLiabilitiesCount,
    checklistCompleted,
    checklistTotal,
    recordCompletenessPct,
    missingItems,
  };
}

export function computeScenarioOutcomes(
  inputs: ScenarioInputs
): ScenarioOutcome[] {
  const {
    investmentAmount,
    expectedAdditionalCollections,
    estimatedCosts,
    durationMonths,
  } = inputs;

  const variants: {
    label: 'Conservative' | 'Expected' | 'Optimistic';
    collectionFactor: number;
    costFactor: number;
  }[] = [
    { label: 'Conservative', collectionFactor: 0.8, costFactor: 1.1 },
    { label: 'Expected', collectionFactor: 1.0, costFactor: 1.0 },
    { label: 'Optimistic', collectionFactor: 1.2, costFactor: 0.95 },
  ];

  return variants.map((v) => {
    const projectedCollections = Math.round(
      expectedAdditionalCollections * v.collectionFactor
    );
    const costs = Math.round(estimatedCosts * v.costFactor);
    const netOperatingGain = projectedCollections - costs;
    const netCashAfterInvestment = netOperatingGain - investmentAmount;
    const monthlyNetImpact = Math.round(
      safeDivide(netOperatingGain, durationMonths, 0)
    );

    return {
      label: v.label,
      projectedCollections,
      estimatedCosts: costs,
      netOperatingGain,
      netCashAfterInvestment,
      monthlyNetImpact,
    };
  });
}
