import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MerchantProfile } from '../schemas/merchantSchema';
import {
  ChecklistItem,
  Customer,
  Expense,
  Liability,
  Recommendation,
  RecommendationStatus,
  RecordCategory,
  ScenarioInputs,
  Transaction,
} from '../schemas/transactionSchema';
import { DateRangePreset } from '../utils/date';
import { DEMO_MERCHANT } from '../data/demoMerchant';
import { DEMO_TRANSACTIONS } from '../data/demoTransactions';
import { DEMO_CUSTOMERS } from '../data/demoCustomers';
import { DEMO_EXPENSES } from '../data/demoExpenses';
import {
  DEMO_CHECKLIST,
  DEMO_LIABILITIES,
  DEMO_SCENARIO_INPUTS,
} from '../data/demoLiabilities';
import { DEMO_RECOMMENDATIONS } from '../data/demoRecommendations';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  provenanceNote?: string;
}

interface AppState {
  merchant: MerchantProfile;
  dateRange: DateRangePreset;
  transactions: Transaction[];
  customers: Customer[];
  expenses: Expense[];
  liabilities: Liability[];
  checklist: ChecklistItem[];
  scenarioInputs: ScenarioInputs;
  recommendations: Recommendation[];
  assistantMessages: AssistantMessage[];

  // Actions
  setDateRange: (range: DateRangePreset) => void;
  updateMerchantProfile: (updates: Partial<MerchantProfile>) => void;
  addImportedTransactions: (newTxns: Transaction[]) => void;
  updateTransactionCategory: (id: string, category: RecordCategory) => void;
  toggleChecklistItem: (id: string) => void;
  updateScenarioInputs: (updates: Partial<ScenarioInputs>) => void;
  updateRecommendationStatus: (
    id: string,
    status: RecommendationStatus,
    feedback?: string
  ) => void;
  addAssistantMessage: (msg: AssistantMessage) => void;
  clearAssistantMessages: () => void;
  resetDemoData: () => void;
}

const INITIAL_ASSISTANT_MESSAGES: AssistantMessage[] = [
  {
    id: 'msg-welcome',
    role: 'assistant',
    content:
      'Hello Rajesh! I am your simulated Merchant Intelligence Assistant for Sharma General Store. Ask me about your Paytm-observed collections, repeat customers, forecast, missing financial records, CSV classifications, or your ₹50,000 inventory scenario.',
    timestamp: new Date().toISOString(),
    provenanceNote: 'Simulated deterministic assistant • Uses local demo dataset only',
  },
];

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      merchant: DEMO_MERCHANT,
      dateRange: '30d',
      transactions: DEMO_TRANSACTIONS,
      customers: DEMO_CUSTOMERS,
      expenses: DEMO_EXPENSES,
      liabilities: DEMO_LIABILITIES,
      checklist: DEMO_CHECKLIST,
      scenarioInputs: DEMO_SCENARIO_INPUTS,
      recommendations: DEMO_RECOMMENDATIONS,
      assistantMessages: INITIAL_ASSISTANT_MESSAGES,

      setDateRange: (dateRange) => set({ dateRange }),

      updateMerchantProfile: (updates) =>
        set((state) => ({
          merchant: { ...state.merchant, ...updates },
        })),

      addImportedTransactions: (newTxns) =>
        set((state) => ({
          transactions: [...newTxns, ...state.transactions].sort((a, b) =>
            b.date.localeCompare(a.date)
          ),
        })),

      updateTransactionCategory: (id, category) =>
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id ? { ...t, category, reviewedByMerchant: true } : t
          ),
        })),

      toggleChecklistItem: (id) =>
        set((state) => ({
          checklist: state.checklist.map((item) =>
            item.id === id ? { ...item, completed: !item.completed } : item
          ),
        })),

      updateScenarioInputs: (updates) =>
        set((state) => ({
          scenarioInputs: { ...state.scenarioInputs, ...updates },
        })),

      updateRecommendationStatus: (id, status, feedback) =>
        set((state) => ({
          recommendations: state.recommendations.map((rec) =>
            rec.id === id
              ? {
                  ...rec,
                  status,
                  feedback: feedback !== undefined ? feedback : rec.feedback,
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : rec
          ),
        })),

      addAssistantMessage: (msg) =>
        set((state) => ({
          assistantMessages: [...state.assistantMessages, msg],
        })),

      clearAssistantMessages: () =>
        set({ assistantMessages: INITIAL_ASSISTANT_MESSAGES }),

      resetDemoData: () =>
        set({
          merchant: DEMO_MERCHANT,
          dateRange: '30d',
          transactions: DEMO_TRANSACTIONS,
          customers: DEMO_CUSTOMERS,
          expenses: DEMO_EXPENSES,
          liabilities: DEMO_LIABILITIES,
          checklist: DEMO_CHECKLIST,
          scenarioInputs: DEMO_SCENARIO_INPUTS,
          recommendations: DEMO_RECOMMENDATIONS,
          assistantMessages: INITIAL_ASSISTANT_MESSAGES,
        }),
    }),
    {
      name: 'paytm-merchant-demo-storage-v1',
    }
  )
);
