/**
 * Well Bank — Domain Banking Rules & Invariants
 * 
 * Encapsulates core institutional financial rules, limits, and settlement constraints.
 */

export type AccountTier = 'standard' | 'premier' | 'private_wealth';

export interface TierPolicy {
  dailyTransferLimit: number;
  perTransactionLimit: number;
  monthlyInternationalLimit: number;
  overdraftProtectionEnabled: boolean;
  wireFeeWaiver: boolean;
}

export const TIER_POLICIES: Record<AccountTier, TierPolicy> = {
  standard: {
    dailyTransferLimit: 50000,
    perTransactionLimit: 25000,
    monthlyInternationalLimit: 100000,
    overdraftProtectionEnabled: false,
    wireFeeWaiver: false,
  },
  premier: {
    dailyTransferLimit: 250000,
    perTransactionLimit: 150000,
    monthlyInternationalLimit: 1000000,
    overdraftProtectionEnabled: true,
    wireFeeWaiver: true,
  },
  private_wealth: {
    dailyTransferLimit: 5000000,
    perTransactionLimit: 5000000,
    monthlyInternationalLimit: 50000000,
    overdraftProtectionEnabled: true,
    wireFeeWaiver: true,
  },
};

export type SettlementChannel = 'FEDWIRE' | 'SWIFT' | 'ACH' | 'INTERNAL_BOOK';

export interface WireRoutingRule {
  channel: SettlementChannel;
  speed: string;
  clearingWindow: string;
  defaultFeeUSD: number;
}

export const SETTLEMENT_ROUTING: Record<SettlementChannel, WireRoutingRule> = {
  FEDWIRE: {
    channel: 'FEDWIRE',
    speed: 'Fedwire Real-Time Gross Settlement (RTGS)',
    clearingWindow: 'Immediate (08:30 - 18:30 ET)',
    defaultFeeUSD: 0.00, // Waived for institutional clients
  },
  SWIFT: {
    channel: 'SWIFT',
    speed: 'SWIFT gpi Cross-Border Priority Wire',
    clearingWindow: 'Same-day to T+1 international',
    defaultFeeUSD: 0.00,
  },
  ACH: {
    channel: 'ACH',
    speed: 'Standard Automated Clearing House',
    clearingWindow: '1-2 Business Days',
    defaultFeeUSD: 0.00,
  },
  INTERNAL_BOOK: {
    channel: 'INTERNAL_BOOK',
    speed: 'Internal Ledger Book Transfer',
    clearingWindow: 'Instantaneous 24/7',
    defaultFeeUSD: 0.00,
  },
};

/**
 * Validates whether an amount is a positive, valid financial scalar with max 2 decimal places.
 */
export function validateMonetaryAmount(amount: number): { valid: boolean; reason?: string } {
  if (isNaN(amount) || !isFinite(amount)) {
    return { valid: false, reason: 'Amount must be a finite numerical value' };
  }
  if (amount <= 0) {
    return { valid: false, reason: 'Amount must be strictly positive' };
  }
  // Max 2 decimal places check
  const rounded = Math.round(amount * 100) / 100;
  if (Math.abs(amount - rounded) > 0.0001) {
    return { valid: false, reason: 'Amount cannot exceed 2 decimal places (cents precision)' };
  }
  return { valid: true };
}

/**
 * Prevents circular or self-transfers to the same account.
 */
export function validateTransferEndpoints(fromAccountNumber: string, toAccountNumber: string): { valid: boolean; reason?: string } {
  const cleanFrom = fromAccountNumber.replace(/[^0-9a-zA-Z]/g, '').trim().toUpperCase();
  const cleanTo = toAccountNumber.replace(/[^0-9a-zA-Z]/g, '').trim().toUpperCase();

  if (!cleanFrom || !cleanTo) {
    return { valid: false, reason: 'Source and destination accounts must be specified' };
  }
  if (cleanFrom === cleanTo) {
    return { valid: false, reason: 'Cannot transfer funds to the same source account' };
  }
  return { valid: true };
}

/**
 * Verifies ABA routing number using the Federal Reserve Mod-10 checksum algorithm.
 * Weight vector: [3, 7, 1, 3, 7, 1, 3, 7, 1]
 */
export function validateAbaRoutingNumber(routing: string): boolean {
  const clean = routing.replace(/[^0-9]/g, '');
  if (clean.length !== 9) return false;
  const weights = [3, 7, 1, 3, 7, 1, 3, 7, 1];
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(clean[i], 10) * weights[i];
  }
  return sum % 10 === 0;
}

/**
 * Verifies ISO 9362 Business Identifier Code (BIC / SWIFT).
 * Format: 4 letters (bank) + 2 letters (country) + 2 alphanumeric (location) + optional 3 alphanumeric (branch)
 */
export function validateSwiftBic(bic: string): boolean {
  const clean = bic.trim().toUpperCase();
  const swiftRegex = /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/;
  return swiftRegex.test(clean);
}
