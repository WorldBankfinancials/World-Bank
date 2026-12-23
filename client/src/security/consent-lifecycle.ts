/**
 * World Bank — Phase 44.18: Consent Lifecycle & Expiration Engine
 * Implements Open Banking & PSD2 statutory consent requirements:
 * Every consent must have a lifecycle: ACTIVE, REVOKED, EXPIRED, SUSPENDED.
 * Strictly checks consent validity and handles automated expiration transitions.
 */

export type ConsentStatus = 'ACTIVE' | 'EXPIRED' | 'REVOKED' | 'SUSPENDED';

export type ConsentScope = 
  | 'ACCOUNTS_READ'
  | 'BALANCES_READ'
  | 'TRANSACTIONS_READ'
  | 'PAYMENTS_INITIATE'
  | 'CARDS_READ';

export interface ConsentRecord {
  readonly id: string;
  readonly userId: string;
  readonly tppName: string;         // Third Party Provider (e.g. Plaid, Finicity, Stripe)
  readonly tppClientId: string;
  readonly scopes: ConsentScope[];
  readonly status: ConsentStatus;
  readonly createdAt: string;
  readonly expiresAt: string;       // Strict ISO timestamp (max 90 days per PSD2/CDR)
  readonly revokedAt?: string;
  readonly lastAccessedAt?: string;
  readonly riskScore?: number;
}

export class ConsentLifecycleEngine {
  /**
   * Maximum statutory lifetime for Open Banking consent (90 days)
   */
  static readonly MAX_VALIDITY_DAYS = 90;

  /**
   * Evaluates if a consent record is currently active or has expired.
   * Enforces 44.18: Every consent must have a lifecycle.
   */
  static evaluateStatus(consent: ConsentRecord): {
    currentStatus: ConsentStatus;
    isExpired: boolean;
    daysRemaining: number;
    requiresRenewal: boolean;
  } {
    if (consent.status === 'REVOKED') {
      return { currentStatus: 'REVOKED', isExpired: false, daysRemaining: 0, requiresRenewal: false };
    }
    if (consent.status === 'SUSPENDED') {
      return { currentStatus: 'SUSPENDED', isExpired: false, daysRemaining: 0, requiresRenewal: false };
    }

    const now = Date.now();
    const expiryTime = new Date(consent.expiresAt).getTime();
    const diffMs = expiryTime - now;
    const daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    if (now >= expiryTime) {
      return {
        currentStatus: 'EXPIRED',
        isExpired: true,
        daysRemaining: 0,
        requiresRenewal: true
      };
    }

    return {
      currentStatus: 'ACTIVE',
      isExpired: false,
      daysRemaining,
      requiresRenewal: daysRemaining <= 7 // Notify user 7 days before expiry
    };
  }

  /**
   * Creates a new standard compliant consent record with automated 90-day expiry
   */
  static createConsent(params: {
    userId: string;
    tppName: string;
    tppClientId: string;
    scopes: ConsentScope[];
    validityDays?: number;
  }): ConsentRecord {
    const days = Math.min(params.validityDays || this.MAX_VALIDITY_DAYS, this.MAX_VALIDITY_DAYS);
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + days * 24 * 60 * 60 * 1000);

    return {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `cst-${Date.now()}`,
      userId: params.userId,
      tppName: params.tppName,
      tppClientId: params.tppClientId,
      scopes: params.scopes,
      status: 'ACTIVE',
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };
  }

  /**
   * Revokes a consent immediately (Customer or Regulatory trigger)
   */
  static revoke(consent: ConsentRecord, _reason: string): ConsentRecord {
    return {
      ...consent,
      status: 'REVOKED',
      revokedAt: new Date().toISOString()
    };
  }
}
