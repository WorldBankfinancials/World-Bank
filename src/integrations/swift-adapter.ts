/**
 * Well Bank — External System Integration: SWIFT gpi Network
 * Formats ISO 15022 / MT103 Single Customer Credit Transfer Messages
 */

export interface SwiftMt103Payload {
  uetr: string; // Unique End-to-End Transaction Reference
  senderBic: string;
  receiverBic: string;
  senderReference: string;
  currency: string;
  amount: number;
  valueDate: string;
  orderingCustomer: {
    account: string;
    name: string;
    address?: string;
  };
  beneficiaryCustomer: {
    account: string;
    name: string;
    country: string;
  };
  remittanceInfo: string;
  detailsOfCharges: 'OUR' | 'BEN' | 'SHA';
}

export class SwiftAdapter {
  public static readonly WELL_BANK_BIC = 'WBGLUS33XXX';

  public static generateUetr(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  public static formatMt103(payload: SwiftMt103Payload): string {
    const formattedDate = payload.valueDate.slice(2, 10).replace(/-/g, '');
    return [
      `{1:F01${payload.senderBic}0000000000}`,
      `{2:I103${payload.receiverBic}N}`,
      `{3:{121:${payload.uetr}}}`,
      `{4:`,
      `:20:${payload.senderReference}`,
      `:23B:CRED`,
      `:32A:${formattedDate}${payload.currency}${payload.amount.toFixed(2)}`,
      `:50K:/${payload.orderingCustomer.account}`,
      `${payload.orderingCustomer.name}`,
      `:59:/${payload.beneficiaryCustomer.account}`,
      `${payload.beneficiaryCustomer.name}`,
      `${payload.beneficiaryCustomer.country}`,
      `:70:${payload.remittanceInfo}`,
      `:71A:${payload.detailsOfCharges}`,
      `-:}`
    ].join('\n');
  }
}
