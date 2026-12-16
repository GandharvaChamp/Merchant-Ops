import { ChecklistItem, Liability, ScenarioInputs } from '../schemas/transactionSchema';

export const DEMO_LIABILITIES: Liability[] = [
  {
    id: 'liab-01',
    lenderOrSupplier: 'Maharashtra Wholesale Distributors',
    type: 'Supplier Credit',
    outstandingAmount: 28000,
    monthlyObligation: 14000,
    dueDate: '2026-12-25',
    provenance: 'Merchant-declared',
  },
  {
    id: 'liab-02',
    lenderOrSupplier: 'NBFC Micro-Business Term Loan (Demo)',
    type: 'Working Capital Loan',
    outstandingAmount: 65000,
    monthlyObligation: 6200,
    dueDate: '2026-12-20',
    provenance: 'Merchant-declared',
  },
  {
    id: 'liab-03',
    lenderOrSupplier: 'Refrigerator & POS Equipment Credit',
    type: 'Equipment EMI',
    outstandingAmount: null, // Explicitly unknown until merchant enters statement
    monthlyObligation: null,
    dueDate: null,
    provenance: 'Unknown',
  },
];

export const DEMO_CHECKLIST: ChecklistItem[] = [
  {
    id: 'chk-01',
    label: 'Monthly supplier & inventory purchase invoices uploaded',
    category: 'Supplier Costs',
    completed: true,
    provenance: 'Merchant-declared',
    notes: 'Nov & Dec wholesale invoices recorded.',
  },
  {
    id: 'chk-02',
    label: 'Shop rent agreement & monthly rent receipts logged',
    category: 'Rent',
    completed: true,
    provenance: 'Merchant-declared',
  },
  {
    id: 'chk-03',
    label: 'Electricity & utility bills for past 3 months recorded',
    category: 'Utilities',
    completed: true,
    provenance: 'Merchant-declared',
  },
  {
    id: 'chk-04',
    label: 'All active loan & equipment EMI balances verified',
    category: 'Loan Liabilities',
    completed: false,
    provenance: 'Unknown',
    notes: 'Equipment EMI balance is currently unknown.',
  },
  {
    id: 'chk-05',
    label: 'Daily cash sales & non-Paytm UPI totals reconciled',
    category: 'Sales Records',
    completed: false,
    provenance: 'Merchant-declared',
    notes: 'Some cash register days are still missing.',
  },
];

export const DEMO_SCENARIO_INPUTS: ScenarioInputs = {
  investmentAmount: 50000,
  expectedAdditionalCollections: 72000,
  estimatedCosts: 56000,
  durationMonths: 3,
};
