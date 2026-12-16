import { Recommendation } from '../schemas/transactionSchema';

export const DEMO_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'rec-01',
    title: 'Re-engage 6 repeat customers with weekend basket bundles',
    category: 'Repeat Customers',
    impactEstimate: '+₹6,500 to ₹9,000 / month (Estimated)',
    evidence: '6 repeat customers account for 65+ transactions in the last 6 months, with average basket size ₹740.',
    suggestedAction: 'Offer a ₹50 cashback or loyalty stamp on ₹1,000+ weekend grocery baskets.',
    status: 'New',
    updatedAt: '2026-12-15',
  },
  {
    id: 'rec-02',
    title: 'Reduce failed UPI collections during evening peak (6 PM – 9 PM)',
    category: 'Payment Failures',
    impactEstimate: 'Recover ~₹4,200 / month in failed attempts (Estimated)',
    evidence: '8 failed UPI transactions occurred between 18:00 and 21:00, mostly on ₹500+ orders.',
    suggestedAction: 'Keep a backup static QR standee and enable soundbox volume alerts to confirm settlement immediately.',
    status: 'Accepted',
    updatedAt: '2026-12-12',
  },
  {
    id: 'rec-03',
    title: 'Capitalize on Saturday–Sunday morning collection surge',
    category: 'Weekend Opportunity',
    impactEstimate: '+8% to 12% weekend ticket size (Estimated)',
    evidence: 'Saturdays and Sundays average 28% higher collection volume than Tuesdays and Wednesdays.',
    suggestedAction: 'Pre-stock high-velocity dairy, staples, and snack combos by Friday evening.',
    status: 'In Progress',
    updatedAt: '2026-12-10',
  },
  {
    id: 'rec-04',
    title: 'Separate personal transfers from business UPI collections',
    category: 'Records Hygiene',
    impactEstimate: 'Cleaner CA-ready summary & fewer review flags',
    evidence: '3 incoming transfers in the last 60 days look like personal family transfers or loan inflows.',
    suggestedAction: 'Use a separate personal UPI ID for family transfers and review flagged records in Tax & Records.',
    status: 'New',
    updatedAt: '2026-12-14',
  },
];
