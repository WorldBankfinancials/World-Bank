/**
 * Well Bank — External System Integration: Fedwire Funds Service
 * Formats ISO 20022 and Federal Reserve RTGS Settlement Dispatches
 */

export interface FedwireMessagePayload {
  imad: string; // Input Message Accountability Data
  omad: string; // Output Message Accountability Data
  businessDate: string;
  senderAba: string;
  receiverAba: string;
  amount: number;
  originator: {
    account: string;
    name: string;
  };
  beneficiary: {
    account: string;
    name: string;
  };
  typeCode: '10' | '15' | '16'; // 10 = Standard Funds Transfer
}

export class FedwireAdapter {
  public static readonly FED_ROUTING_NUMBER = 'WBGLUS33';

  public static generateImad(dateStr?: string): string {
    const d = dateStr ? new Date(dateStr) : new Date();
    const yyyymmdd = d.toISOString().slice(0, 10).replace(/-/g, '');
    const sequence = Math.floor(100000 + Math.random() * 900000);
    return `${yyyymmdd}B1QG${sequence}`;
  }

  public static formatDispatchAdvice(payload: FedwireMessagePayload): string {
    return [
      `{1510}: ${payload.typeCode}00`,
      `{1520}: ${payload.imad}`,
      `{2000}: ${payload.amount.toFixed(2)} USD`,
      `{3100}: ${payload.businessDate}`,
      `{3400}: ${payload.senderAba}`,
      `{3600}: ${payload.receiverAba}`,
      `{4200}: /${payload.beneficiary.account}/${payload.beneficiary.name}`,
      `{5000}: /${payload.originator.account}/${payload.originator.name}`,
      `{6000}: /SETTLEMENT/CONFIRMED/RTGS`,
    ].join('\n');
  }
}
