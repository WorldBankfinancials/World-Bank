/**
 * Well Bank — Domain TypeScript Contracts
 */

export type TransactionType = 
  | 'transfer' 
  | 'international_transfer' 
  | 'deposit' 
  | 'bill_payment' 
  | 'credit' 
  | 'card_purchase' 
  | 'atm_withdrawal';

export type TransactionStatus = 
  | 'pending' 
  | 'processing' 
  | 'completed' 
  | 'failed' 
  | 'reversed';

export type AccountType = 
  | 'checking' 
  | 'savings' 
  | 'investment' 
  | 'escrow';

export interface BankAccountContract {
  id: string;
  userId: string;
  accountNumber: string;
  routingNumber: string;
  accountType: AccountType;
  currency: string;
  balance: number;
  availableBalance: number;
  holdAmount: number;
  status: 'active' | 'frozen' | 'restricted' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface WireInstructionContract {
  originatorAccount: string;
  originatorName: string;
  originatorBank: string;
  beneficiaryAccount: string;
  beneficiaryName: string;
  beneficiaryBank: string;
  beneficiaryCountry: string;
  routingOrSwift: string;
  amount: number;
  currency: string;
  purpose: string;
  chargeBearer: 'OUR' | 'BEN' | 'SHA';
}

export interface OfficialReceiptContract {
  id: string | number;
  receiptNumber: string;
  referenceNumber: string;
  executionDate: string;
  valueDate: string;
  settlementStatus: 'COMPLETED' | 'PROCESSING' | 'PENDING';
  channel: string;
  speed: string;
  amount: string;
  currency: string;
  fee: string;
  netSettlement: string;
  recipientName: string;
  recipientAccount: string;
  senderName: string;
  senderAccount: string;
  bankName: string;
  routingNumber: string;
  description: string;
  originator: {
    accountNumber: string;
    name: string;
    bank: string;
    swift: string;
  };
  beneficiary: {
    accountNumber: string;
    name: string;
    address: string;
    country: string;
  };
  securityHash: string;
  authorizedBy: string;
  complianceStamp: string;
}
