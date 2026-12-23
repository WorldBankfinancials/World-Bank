/**
 * Well Bank — Domain Ledger Service
 * Double-Entry Ledger and Cryptographic Audit Trail
 */

import { createHash } from 'crypto';

export interface LedgerEntry {
  entryId: string;
  transactionRef: string;
  timestamp: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  currency: string;
  hash: string;
}

export class LedgerService {
  /**
   * Generates a tamper-evident SHA-256 seal for institutional wire transactions
   */
  public static generateAuditSeal(
    transactionRef: string,
    fromAccount: string,
    toAccount: string,
    amount: number,
    timestamp: string
  ): string {
    const rawData = `${transactionRef}:${fromAccount}:${toAccount}:${amount.toFixed(2)}:${timestamp}:WELL_BANK_ROOT_KEY`;
    const hash = createHash('sha256').update(rawData).digest('hex').substring(0, 24).toUpperCase();
    return `SHA256:${hash}`;
  }

  /**
   * Constructs double-entry bookkeeping journal entries
   */
  public static createJournalEntry(
    transactionRef: string,
    sourceAccount: string,
    destinationAccount: string,
    amount: number,
    currency: string = 'USD'
  ): LedgerEntry {
    const timestamp = new Date().toISOString();
    const hash = this.generateAuditSeal(transactionRef, sourceAccount, destinationAccount, amount, timestamp);

    return {
      entryId: `LED-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      transactionRef,
      timestamp,
      debitAccount: sourceAccount,
      creditAccount: destinationAccount,
      amount,
      currency,
      hash,
    };
  }
}
