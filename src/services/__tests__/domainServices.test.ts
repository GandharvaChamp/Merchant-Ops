import { describe, it, expect } from 'vitest';
import { computeOverviewMetrics } from '../analyticsService';
import { computeDeterministicForecast } from '../forecastService';
import { computeReconciliationSummary } from '../reconciliationService';
import { computeReadinessSummary, computeScenarioOutcomes } from '../readinessService';
import { classifyTransactionRuleBased } from '../classificationService';
import { parseISODate } from '../../utils/date';
import { Transaction } from '../../schemas/transactionSchema';

describe('Domain Services', () => {
  it('handles empty transactions safely without division by zero', () => {
    const metrics = computeOverviewMetrics([], [], '30d');
    expect(metrics.paytmObservedCollections).toBe(0);
    expect(metrics.successfulCount).toBe(0);
    expect(metrics.averageTransactionValue).toBe(0);
    expect(metrics.repeatCustomerRate).toBe(0);

    const forecast = computeDeterministicForecast([], 14);
    expect(forecast.expectedTotal).toBe(0);
    expect(forecast.points).toHaveLength(0);
  });

  it('excludes refunds and failed payments from Paytm-observed collections', () => {
    const txns: Transaction[] = [
      {
        id: '1',
        reference: 'REF1',
        date: '2026-12-15',
        time: '10:00',
        amount: 1000,
        status: 'SUCCESS',
        channel: 'Paytm UPI',
        customerId: 'c1',
        customerName: 'A',
        description: 'Sale',
        provenance: 'Observed',
        category: 'Business sale',
        predictedCategory: 'Business sale',
        classificationConfidence: 'High',
        classificationReason: 'Test',
        reviewedByMerchant: true,
      },
      {
        id: '2',
        reference: 'REF2',
        date: '2026-12-15',
        time: '11:00',
        amount: 500,
        status: 'FAILED',
        channel: 'Paytm UPI',
        customerId: 'c1',
        customerName: 'A',
        description: 'Failed',
        provenance: 'Observed',
        category: 'Other',
        predictedCategory: 'Other',
        classificationConfidence: 'High',
        classificationReason: 'Test',
        reviewedByMerchant: true,
      },
      {
        id: '3',
        reference: 'REF3',
        date: '2026-12-15',
        time: '12:00',
        amount: -200,
        status: 'REFUNDED',
        channel: 'Paytm QR',
        customerId: 'c1',
        customerName: 'A',
        description: 'Refund',
        provenance: 'Observed',
        category: 'Refund',
        predictedCategory: 'Refund',
        classificationConfidence: 'High',
        classificationReason: 'Test',
        reviewedByMerchant: true,
      },
    ];

    const metrics = computeOverviewMetrics(txns, [], '30d');
    expect(metrics.paytmObservedCollections).toBe(1000);
    expect(metrics.failedCount).toBe(1);
    expect(metrics.refundsAndReversals).toBe(200);
  });

  it('flags possible duplicate records in reconciliation', () => {
    const base: Transaction = {
      id: '1',
      reference: 'DUP-100',
      date: '2026-12-15',
      time: '10:00',
      amount: 500,
      status: 'SUCCESS',
      channel: 'CSV Import',
      customerId: null,
      customerName: 'Test',
      description: 'Sale',
      provenance: 'Merchant-declared',
      category: 'Business sale',
      predictedCategory: 'Business sale',
      classificationConfidence: 'High',
      classificationReason: 'Test',
      reviewedByMerchant: true,
    };
    const rec = computeReconciliationSummary([base, { ...base, id: '2' }]);
    expect(rec.possibleDuplicateIds).toHaveLength(2);
  });

  it('handles unknown liabilities and invalid dates safely', () => {
    expect(parseISODate('not-a-date')).toBeNull();
    const readiness = computeReadinessSummary(
      [],
      [],
      [
        {
          id: 'l1',
          lenderOrSupplier: 'Unknown Lender',
          type: 'Equipment EMI',
          outstandingAmount: null,
          monthlyObligation: null,
          dueDate: null,
          provenance: 'Unknown',
        },
      ],
      []
    );
    expect(readiness.unknownLiabilitiesCount).toBe(1);
    expect(readiness.knownLiabilitiesTotal).toBe(0);
  });

  it('computes deterministic scenario outcomes and rule-based classification', () => {
    const outcomes = computeScenarioOutcomes({
      investmentAmount: 50000,
      expectedAdditionalCollections: 72000,
      estimatedCosts: 56000,
      durationMonths: 3,
    });
    const expected = outcomes.find((o) => o.label === 'Expected')!;
    expect(expected.netOperatingGain).toBe(16000);
    expect(expected.netCashAfterInvestment).toBe(-34000);

    const cls = classifyTransactionRuleBased('NBFC loan disbursal', 50000);
    expect(cls.predictedCategory).toBe('Loan inflow');
  });
});
