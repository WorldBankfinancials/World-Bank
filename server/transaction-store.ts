/**
 * In-memory resilient transaction ledger for instant response and seamless fallback
 */

export interface StoredTransaction {
  id: string | number;
  fromAccountId?: string | number | null;
  toAccountId?: string | number | null;
  fromUserId?: string | number | null;
  fromAccountNumber?: string | null;
  toAccountNumber?: string | null;
  transactionType: string;
  type: string;
  amount: string | number;
  currency: string;
  status: string;
  description: string;
  referenceNumber: string;
  recipientName?: string | null;
  recipientAccount?: string | null;
  recipientCountry?: string | null;
  bankName?: string | null;
  swiftCode?: string | null;
  transferPurpose?: string | null;
  accountName?: string;
  category?: string;
  createdAt: string;
  updatedAt?: string;
}

const CANONICAL_SEED_TRANSACTIONS: StoredTransaction[] = [
  {
    id: "TX-FED-101",
    transactionType: "transfer",
    type: "credit",
    amount: "12500.00",
    currency: "USD",
    status: "completed",
    description: "Morgan Stanley Inward Commercial Wire Settlement",
    referenceNumber: "WT-884210",
    recipientName: "Morgan Stanley Treasury",
    recipientAccount: "4789-5532-1098-7654",
    bankName: "Morgan Stanley Bank, N.A.",
    transferPurpose: "Commercial Wire Settlement",
    accountName: "Checking Account (•••• 7654)",
    category: "Income & Wire",
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString()
  },
  {
    id: "TX-FED-102",
    transactionType: "transfer",
    type: "debit",
    amount: "4850.00",
    currency: "USD",
    status: "completed",
    description: "Fedwire RTGS Settlement Transfer",
    referenceNumber: "FED-9938120",
    recipientName: "JPMorgan Chase Institutional Clearing",
    recipientAccount: "88392019482",
    bankName: "JPMorgan Chase, N.A.",
    transferPurpose: "Interbank Settlement",
    accountName: "Checking Account (•••• 7654)",
    category: "Transfers",
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: "TX-YLD-103",
    transactionType: "interest",
    type: "credit",
    amount: "382.40",
    currency: "USD",
    status: "completed",
    description: "Treasury Overnight Yield Index Credit",
    referenceNumber: "YLD-2026-10",
    recipientName: "World Bank Treasury Reserve",
    recipientAccount: "4789-5532-8821-9821",
    bankName: "World Bank Group",
    transferPurpose: "Overnight Yield Distribution",
    accountName: "Savings Account (•••• 9821)",
    category: "Investments",
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 86400000).toISOString()
  },
  {
    id: "TX-POS-104",
    transactionType: "card_payment",
    type: "debit",
    amount: "2499.00",
    currency: "USD",
    status: "completed",
    description: "Apple Park Campus Corporate Store",
    referenceNumber: "POS-448291",
    recipientName: "Apple Inc.",
    recipientAccount: "•••• 4242",
    bankName: "Merchant Settlement",
    transferPurpose: "Hardware Purchase",
    accountName: "Checking Account (•••• 7654)",
    category: "Purchases",
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    id: "TX-ACH-105",
    transactionType: "ach_payment",
    type: "debit",
    amount: "482.50",
    currency: "USD",
    status: "completed",
    description: "Amazon Web Services Cloud Infrastructure",
    referenceNumber: "ACH-772910",
    recipientName: "Amazon Web Services",
    recipientAccount: "•••• 7654",
    bankName: "Automated Clearing House",
    transferPurpose: "Cloud Services",
    accountName: "Checking Account (•••• 7654)",
    category: "Utilities & Tech",
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 7 * 86400000).toISOString()
  },
  {
    id: "TX-CPN-106",
    transactionType: "investment",
    type: "credit",
    amount: "8200.00",
    currency: "USD",
    status: "completed",
    description: "Sovereign Green Bond Coupon Settlement",
    referenceNumber: "CPN-330192",
    recipientName: "World Bank Green Bond Facility",
    recipientAccount: "4789-5532-3490-5512",
    bankName: "World Bank Sovereign Desk",
    transferPurpose: "Semi-Annual Coupon",
    accountName: "Investment Account (•••• 5512)",
    category: "Investments",
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 86400000).toISOString()
  }
];

class TransactionStore {
  private userTransactions: Map<string, StoredTransaction[]> = new Map();
  private txById: Map<string, StoredTransaction> = new Map();

  addTransaction(userEmailOrId: string, txn: StoredTransaction) {
    const key = (userEmailOrId || 'default').toLowerCase().trim();
    const existing = this.userTransactions.get(key) || [];
    this.userTransactions.set(key, [txn, ...existing]);
    if (txn.id) {
      this.txById.set(String(txn.id).trim(), txn);
    }
    if (txn.referenceNumber) {
      this.txById.set(String(txn.referenceNumber).trim(), txn);
    }
  }

  getTransactionById(idOrRef: string | number): StoredTransaction | undefined {
    const str = String(idOrRef || '').trim();
    if (this.txById.has(str)) {
      return this.txById.get(str);
    }
    // Also check canonical seed transactions
    return CANONICAL_SEED_TRANSACTIONS.find(t => 
      String(t.id) === str || 
      String(t.referenceNumber) === str ||
      (t as any).reference_number === str
    );
  }

  getTransactions(userEmailOrId?: string): StoredTransaction[] {
    if (userEmailOrId && userEmailOrId !== 'default' && userEmailOrId !== 'all') {
      const key = userEmailOrId.toLowerCase().trim();
      const custom = this.userTransactions.get(key) || [];
      return [...custom, ...CANONICAL_SEED_TRANSACTIONS];
    }
    // Return all custom transactions from all user buckets + seed transactions
    const allCustom: StoredTransaction[] = [];
    for (const list of this.userTransactions.values()) {
      for (const t of list) {
        if (!allCustom.some(x => String(x.id) === String(t.id))) {
          allCustom.push(t);
        }
      }
    }
    return [...allCustom, ...CANONICAL_SEED_TRANSACTIONS];
  }
}

export const transactionStore = new TransactionStore();

