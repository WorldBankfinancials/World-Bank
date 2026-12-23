/**
 * World Bank — Canonical Domain: Money & Currency
 * Implements precision-safe financial mathematics conforming to ISO 4217.
 * Prevents floating point inaccuracy in financial ledgers.
 */

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CHF' | 'JPY' | 'SGD' | 'CAD' | 'AUD';

export interface MoneyValue {
  readonly amount: bigint; // Stored in minor currency units (cents/basis points)
  readonly currency: CurrencyCode;
  readonly scale: number;   // Usually 2 (cents), 0 for JPY, 4 for FX rates
}

export class Money {
  readonly amount: bigint;
  readonly currency: CurrencyCode;
  readonly scale: number;

  constructor(amount: bigint | number | string, currency: CurrencyCode = 'USD', scale: number = 2) {
    this.currency = currency;
    this.scale = scale;
    if (typeof amount === 'bigint') {
      this.amount = amount;
    } else if (typeof amount === 'number') {
      this.amount = BigInt(Math.round(amount * Math.pow(10, scale)));
    } else {
      const num = parseFloat(amount);
      this.amount = BigInt(Math.round(num * Math.pow(10, scale)));
    }
  }

  static fromCents(cents: number | bigint, currency: CurrencyCode = 'USD'): Money {
    return new Money(typeof cents === 'number' ? BigInt(cents) : cents, currency, 2);
  }

  static fromDecimal(amount: number, currency: CurrencyCode = 'USD'): Money {
    return new Money(amount, currency, 2);
  }

  static zero(currency: CurrencyCode = 'USD'): Money {
    return new Money(0n, currency, 2);
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.amount + other.amount, this.currency, this.scale);
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.amount - other.amount, this.currency, this.scale);
  }

  isPositive(): boolean {
    return this.amount > 0n;
  }

  isZero(): boolean {
    return this.amount === 0n;
  }

  isNegative(): boolean {
    return this.amount < 0n;
  }

  toDecimal(): number {
    return Number(this.amount) / Math.pow(10, this.scale);
  }

  format(locale: string = 'en-US'): string {
    const dec = this.toDecimal();
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: this.currency,
      minimumFractionDigits: this.scale,
      maximumFractionDigits: this.scale,
    }).format(dec);
  }

  private assertSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new Error(`Currency mismatch: cannot operate on ${this.currency} and ${other.currency}`);
    }
  }
}
