import {
  ChecklistItem,
  Customer,
  Expense,
  Liability,
  ScenarioInputs,
  Transaction,
} from '../schemas/transactionSchema';
import { DateRangePreset } from '../utils/date';
import { formatINR } from '../utils/currency';
import {
  computeDayOfWeekBreakdown,
  computeOverviewMetrics,
} from './analyticsService';
import { computeDeterministicForecast } from './forecastService';
import {
  computeReadinessSummary,
  computeScenarioOutcomes,
} from './readinessService';
import { computeReconciliationSummary } from './reconciliationService';

export interface AssistantContext {
  transactions: Transaction[];
  customers: Customer[];
  expenses: Expense[];
  liabilities: Liability[];
  checklist: ChecklistItem[];
  scenarioInputs: ScenarioInputs;
  dateRange: DateRangePreset;
}

export interface AssistantReply {
  answer: string;
  provenanceNote: string;
}

export function generateSimulatedAssistantReply(
  question: string,
  ctx: AssistantContext
): AssistantReply {
  const q = question.toLowerCase().trim();
  const overview = computeOverviewMetrics(
    ctx.transactions,
    ctx.customers,
    ctx.dateRange
  );

  if (q.includes('decrease') || q.includes('drop') || q.includes('why') && q.includes('collection')) {
    const growthStr =
      overview.collectionGrowthPct === null
        ? 'N/A (all data selected)'
        : `${overview.collectionGrowthPct >= 0 ? '+' : ''}${overview.collectionGrowthPct.toFixed(1)}%`;
    return {
      answer:
        `For the selected period (${overview.dateRangeLabel}), Paytm-observed collections are ${formatINR(overview.paytmObservedCollections)} across ${overview.successfulCount} successful transactions (period-over-period change: ${growthStr}). ` +
        `There were ${overview.failedCount} failed payment attempts and ${formatINR(overview.refundsAndReversals)} in refunds/reversals. ` +
        `Note that Paytm-observed collections do not include ${formatINR(overview.declaredCashSales)} in merchant-declared cash sales.`,
      provenanceNote: `Observed Paytm records + Merchant-declared cash • Range: ${overview.dateRangeLabel}`,
    };
  }

  if (q.includes('highest') || q.includes('which day') || q.includes('best day')) {
    const dow = computeDayOfWeekBreakdown(ctx.transactions, ctx.dateRange);
    const sorted = [...dow].sort((a, b) => b.averageCollection - a.averageCollection);
    const top = sorted[0];
    const second = sorted[1];
    return {
      answer:
        `Based on Paytm-observed collections in ${overview.dateRangeLabel}, your highest-collection days by daily average are ${top.day} (${formatINR(top.averageCollection)}/day) and ${second.day} (${formatINR(second.averageCollection)}/day). ` +
        `Weekend mornings typically show higher basket sizes for Sharma General Store.`,
      provenanceNote: `Observed Paytm UPI/QR • Range: ${overview.dateRangeLabel}`,
    };
  }

  if (q.includes('forecast') || q.includes('predict') || q.includes('next 14')) {
    const forecast = computeDeterministicForecast(ctx.transactions, 14);
    return {
      answer:
        `Using a 30-day day-of-week moving average (${forecast.historicalDaysUsed} observed days, avg ${formatINR(forecast.dailyAverageObserved)}/day), your next 14-day Paytm collection estimate is:\n` +
        `• Conservative: ${formatINR(forecast.conservativeTotal)}\n` +
        `• Expected: ${formatINR(forecast.expectedTotal)}\n` +
        `• Optimistic: ${formatINR(forecast.optimisticTotal)}\n` +
        `These are deterministic estimates, not guarantees.`,
      provenanceNote: 'Estimated • Day-of-week moving average on Observed Paytm data',
    };
  }

  if (q.includes('repeat') || q.includes('customer')) {
    return {
      answer:
        `In ${overview.dateRangeLabel}, ${overview.repeatCustomerCount} out of ${overview.totalActiveCustomers} active identified customers are repeat customers (${overview.repeatCustomerRate.toFixed(1)}% repeat rate). ` +
        `Average transaction value (ATV) across ${overview.successfulCount} successful Paytm collections is ${formatINR(overview.averageTransactionValue)}.`,
      provenanceNote: `Observed Paytm customer identifiers • Range: ${overview.dateRangeLabel}`,
    };
  }

  if (q.includes('missing') || q.includes('readiness') || q.includes('incomplete')) {
    const readiness = computeReadinessSummary(
      ctx.transactions,
      ctx.expenses,
      ctx.liabilities,
      ctx.checklist
    );
    const missingList =
      readiness.missingItems.length > 0
        ? readiness.missingItems.map((m) => `• ${m}`).join('\n')
        : '• All checklist items are complete and no unknown liabilities remain.';
    return {
      answer:
        `Your current record completeness is ${readiness.recordCompletenessPct}% (${readiness.checklistCompleted}/${readiness.checklistTotal} checklist items completed). ` +
        `Missing or unknown items:\n${missingList}\n` +
        `Note: Record completeness is an operational indicator only, not a credit score or loan approval.`,
      provenanceNote: 'Merchant-declared checklist & liabilities',
    };
  }

  if (q.includes('csv') || q.includes('classification') || q.includes('review') || q.includes('reconcil')) {
    const rec = computeReconciliationSummary(ctx.transactions);
    return {
      answer:
        `Across ${rec.totalRecords} total records:\n` +
        `• Matched Paytm-observed: ${rec.matchedCount}\n` +
        `• Needs merchant review: ${rec.needsReviewCount}\n` +
        `• Possible duplicates flagged: ${rec.possibleDuplicateIds.length}\n` +
        `• Unmatched / CSV / Other PSP: ${rec.unmatchedCount}\n` +
        `You can review and correct any classification in Tax & Records.`,
      provenanceNote: 'Deterministic rule-based classification & reconciliation',
    };
  }

  if (q.includes('50,000') || q.includes('50000') || q.includes('inventory') || q.includes('scenario')) {
    const outcomes = computeScenarioOutcomes(ctx.scenarioInputs);
    const exp = outcomes.find((o) => o.label === 'Expected')!;
    const cons = outcomes.find((o) => o.label === 'Conservative')!;
    return {
      answer:
        `For your ${formatINR(ctx.scenarioInputs.investmentAmount)} inventory scenario over ${ctx.scenarioInputs.durationMonths} month(s):\n` +
        `• Expected additional collections: ${formatINR(exp.projectedCollections)} vs. estimated costs ${formatINR(exp.estimatedCosts)} → Net operating gain: ${formatINR(exp.netOperatingGain)}\n` +
        `• Conservative case net operating gain: ${formatINR(cons.netOperatingGain)}\n` +
        `• Net cash after recovering the ${formatINR(ctx.scenarioInputs.investmentAmount)} investment (Expected): ${formatINR(exp.netCashAfterInvestment)}.`,
      provenanceNote: 'Estimated • User-entered scenario assumptions',
    };
  }

  return {
    answer:
      `I can answer questions about Sharma General Store's demo data, including:\n` +
      `• Collection trends & why collections changed\n` +
      `• Highest-collection days of the week\n` +
      `• 14-day collection forecast\n` +
      `• Repeat customer rate\n` +
      `• Missing financial records & readiness\n` +
      `• CSV classifications & reconciliation\n` +
      `• Your ₹50,000 inventory scenario`,
    provenanceNote: 'Simulated deterministic assistant • No live LLM',
  };
}
