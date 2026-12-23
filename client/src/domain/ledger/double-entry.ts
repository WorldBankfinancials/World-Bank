/**
 * World Bank — Canonical Domain: Double-Entry Ledger
 * Enforces fundamental accounting equation: Assets = Liabilities + Equity
 * Golden Rule: Total Debits MUST equal Total Credits for every transaction.
 */

import { Money, CurrencyCode } from '../money/money';

export type AccountCategory = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
export type EntryDirection = 'DEBIT' | 'CREDIT';

export interface LedgerLeg {
  readonly accountId: string;
  readonly accountCategory: AccountCategory;
  readonly direction: EntryDirection;
  readonly money: Money;
  readonly memo?: string;
}

export interface JournalEntry {
  readonly id: string;
  readonly referenceNumber: string;
  readonly timestamp: string;
  readonly description: string;
  readonly currency: CurrencyCode;
  readonly legs: LedgerLeg[];
  readonly makerId: string;
  readonly checkerId?: string;
  readonly status: 'PENDING_APPROVAL' | 'POSTED' | 'REJECTED';
}

export class DoubleEntryEngine {
  /**
   * Validates that sum(DEBITS) === sum(CREDITS)
   */
  static validate(legs: LedgerLeg[]): { isValid: boolean; debitTotal: Money; creditTotal: Money; error?: string } {
    if (!legs || legs.length < 2) {
      return {
        isValid: false,
        debitTotal: Money.zero(),
        creditTotal: Money.zero(),
        error: 'Journal entry must contain at least 2 legs (balanced debit and credit).'
      };
    }

    const currency = legs[0].money.currency;
    let debitTotal = Money.zero(currency);
    let creditTotal = Money.zero(currency);

    for (const leg of legs) {
      if (leg.money.currency !== currency) {
        return {
          isValid: false,
          debitTotal,
          creditTotal,
          error: `Multi-currency journal legs require explicit FX intermediary clearing account. Found ${leg.money.currency} vs ${currency}.`
        };
      }

      if (leg.direction === 'DEBIT') {
        debitTotal = debitTotal.add(leg.money);
      } else {
        creditTotal = creditTotal.add(leg.money);
      }
    }

    const difference = debitTotal.subtract(creditTotal);
    if (!difference.isZero()) {
      return {
        isValid: false,
        debitTotal,
        creditTotal,
        error: `Out of balance: Total Debits (${debitTotal.format()}) must equal Total Credits (${creditTotal.format()}). Difference: ${difference.format()}`
      };
    }

    return { isValid: true, debitTotal, creditTotal };
  }

  /**
   * Creates a standard balanced customer deposit or inbound transfer journal
   */
  static createTransferJournal(params: {
    referenceNumber: string;
    description: string;
    fromAccountId: string;
    toAccountId: string;
    amount: number;
    currency: CurrencyCode;
    makerId: string;
  }): JournalEntry {
    const money = Money.fromDecimal(params.amount, params.currency);

    const legs: LedgerLeg[] = [
      {
        accountId: params.fromAccountId,
        accountCategory: 'LIABILITY', // Customer deposit liability decreases via DEBIT
        direction: 'DEBIT',
        money,
        memo: `Transfer Out: ${params.referenceNumber}`
      },
      {
        accountId: params.toAccountId,
        accountCategory: 'LIABILITY', // Customer deposit liability increases via CREDIT
        direction: 'CREDIT',
        money,
        memo: `Transfer In: ${params.referenceNumber}`
      }
    ];

    const validation = this.validate(legs);
    if (!validation.isValid) {
      throw new Error(`Double-entry violation: ${validation.error}`);
    }

    return {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `je-${Date.now()}`,
      referenceNumber: params.referenceNumber,
      timestamp: new Date().toISOString(),
      description: params.description,
      currency: params.currency,
      legs,
      makerId: params.makerId,
      status: 'POSTED'
    };
  }
}
