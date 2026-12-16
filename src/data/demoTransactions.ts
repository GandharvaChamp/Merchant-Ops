import { Transaction } from '../schemas/transactionSchema';
import { DEMO_CUSTOMERS } from './demoCustomers';

function generateSixMonthTransactions(): Transaction[] {
  const txns: Transaction[] = [];
  const start = new Date('2026-06-18T00:00:00');
  const end = new Date('2026-12-16T00:00:00');

  let seq = 1001;
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const dayOfWeek = d.getDay(); // 0=Sun, 6=Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Deterministic daily transaction count (2-4 on weekdays, 3-5 on weekends)
    const count = isWeekend ? 3 + (seq % 2) : 2 + (seq % 2);

    for (let i = 0; i < count; i++) {
      const cust = DEMO_CUSTOMERS[(seq + i) % DEMO_CUSTOMERS.length];
      const hour = 9 + ((seq * 3 + i * 2) % 12); // 09:00 to 20:00
      const minute = (seq * 7 + i * 13) % 60;
      const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

      // Base amount between 180 and 1250, slightly higher on weekends
      const baseAmount = 220 + ((seq * 47 + i * 131) % 980) + (isWeekend ? 140 : 0);
      const isQR = (seq + i) % 3 === 0;
      const channel = isQR ? 'Paytm QR' : 'Paytm UPI';

      // Occasional failed payment (~6%)
      const isFailed = seq % 17 === 0 && i === 0;
      // Occasional refund (~3%)
      const isRefund = !isFailed && seq % 31 === 0 && i === 1;

      const status = isFailed ? 'FAILED' : isRefund ? 'REFUNDED' : 'SUCCESS';
      const category = isRefund ? 'Refund' : 'Business sale';

      txns.push({
        id: `txn-${seq}`,
        reference: `PTM${yyyy}${mm}${dd}${seq}`,
        date: dateStr,
        time: timeStr,
        amount: isRefund ? -Math.min(baseAmount, 450) : baseAmount,
        status,
        channel,
        customerId: cust.id,
        customerName: cust.name,
        description: isRefund
          ? `Refund for returned grocery item (${cust.name})`
          : `Grocery & retail purchase - ${cust.name}`,
        provenance: 'Observed',
        category,
        predictedCategory: category,
        classificationConfidence: 'High',
        classificationReason: isRefund
          ? 'Matched Paytm refund/reversal status'
          : 'Observed Paytm merchant QR/UPI collection',
        reviewedByMerchant: true,
      });
      seq++;
    }

    // Add occasional merchant-declared cash sales (every 5th day)
    if (d.getDate() % 5 === 0) {
      const cashAmt = 1400 + ((seq * 29) % 1800);
      txns.push({
        id: `txn-cash-${seq}`,
        reference: `CASH-${yyyy}${mm}${dd}`,
        date: dateStr,
        time: '21:15',
        amount: cashAmt,
        status: 'SUCCESS',
        channel: 'Cash (Declared)',
        customerId: null,
        customerName: 'Walk-in Cash Customers',
        description: 'Daily cash register summary (merchant-declared)',
        provenance: 'Merchant-declared',
        category: 'Business sale',
        predictedCategory: 'Business sale',
        classificationConfidence: 'High',
        classificationReason: 'Merchant-declared daily cash sales',
        reviewedByMerchant: true,
      });
      seq++;
    }
  }

  // Add specific edge-case records for Tax & Records classification/reconciliation
  const specialRecords: Transaction[] = [
    {
      id: 'txn-spec-01',
      reference: 'UPI-FAM-8821',
      date: '2026-12-11',
      time: '14:22',
      amount: 15000,
      status: 'SUCCESS',
      channel: 'Bank Transfer',
      customerId: null,
      customerName: 'Sunita Sharma (Family)',
      description: 'Transfer from family savings account',
      provenance: 'Merchant-declared',
      category: 'Needs review',
      predictedCategory: 'Personal transfer',
      classificationConfidence: 'Medium',
      classificationReason: 'Sender name matches owner surname; non-QR bank transfer',
      reviewedByMerchant: false,
    },
    {
      id: 'txn-spec-02',
      reference: 'LN-NBFC-4402',
      date: '2026-11-18',
      time: '11:05',
      amount: 65000,
      status: 'SUCCESS',
      channel: 'Bank Transfer',
      customerId: null,
      customerName: 'NBFC Micro-Business Disbursal',
      description: 'Working capital loan disbursal',
      provenance: 'Merchant-declared',
      category: 'Loan inflow',
      predictedCategory: 'Loan inflow',
      classificationConfidence: 'High',
      classificationReason: 'Matched NBFC disbursal reference',
      reviewedByMerchant: true,
    },
    {
      id: 'txn-spec-03',
      reference: 'PTM202612141999',
      date: '2026-12-14',
      time: '19:40',
      amount: 1250,
      status: 'REVERSED',
      channel: 'Paytm UPI',
      customerId: 'cust-10',
      customerName: 'Neha Singh',
      description: 'Reversed UPI payment due to timeout',
      provenance: 'Observed',
      category: 'Refund',
      predictedCategory: 'Refund',
      classificationConfidence: 'High',
      classificationReason: 'Observed Paytm reversal status',
      reviewedByMerchant: true,
    },
    {
      id: 'txn-spec-04',
      reference: 'OTH-PSP-9012',
      date: '2026-12-13',
      time: '16:10',
      amount: 2400,
      status: 'SUCCESS',
      channel: 'Other PSP',
      customerId: null,
      customerName: 'Unknown Counter Customer',
      description: 'Non-Paytm UPI collection (missing item details)',
      provenance: 'Merchant-declared',
      category: 'Needs review',
      predictedCategory: 'Business sale',
      classificationConfidence: 'Low',
      classificationReason: 'Other PSP inflow without itemized bill',
      reviewedByMerchant: false,
    },
  ];

  return [...txns, ...specialRecords].sort((a, b) => {
    const cmp = b.date.localeCompare(a.date);
    return cmp !== 0 ? cmp : b.time.localeCompare(a.time);
  });
}

export const DEMO_TRANSACTIONS: Transaction[] = generateSixMonthTransactions();
