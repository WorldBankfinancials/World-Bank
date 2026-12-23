/**
 * Well Bank — Clean Architecture Application Layer
 * Use Case: ExecuteTransferUseCase
 */

import { WireTransferRequestSchema } from '../../schemas/banking-schemas';
import { validateTransferEndpoints } from '../../domain/banking-rules';

export interface TransferRequestInput {
  userId: string;
  userEmail: string;
  userBalance: number;
  userAccountNumber: string;
  userFullName: string;
  storedPinHashOrPlain: string;
  payload: {
    amount: number;
    recipientName: string;
    recipientAccount: string;
    bankName: string;
    routingNumber?: string;
    swiftCode?: string;
    recipientCountry?: string;
    description?: string;
    transferPurpose?: string;
    transferPin: string;
  };
}

export interface TransferResult {
  success: boolean;
  error?: string;
  transactionId?: string;
  amount?: number;
  newBalance?: number;
  isInternalSettlement?: boolean;
}

export class ExecuteTransferUseCase {
  public static execute(input: TransferRequestInput): TransferResult {
    // 1. Schema Validation
    const validation = WireTransferRequestSchema.safeParse(input.payload);
    if (!validation.success) {
      return {
        success: false,
        error: validation.error.errors[0]?.message || 'Invalid transfer parameters',
      };
    }

    const { amount, recipientAccount, recipientName, transferPin } = validation.data;

    // 2. Prevent Self-Transfers
    const endpointCheck = validateTransferEndpoints(input.userAccountNumber, recipientAccount);
    if (!endpointCheck.valid) {
      return {
        success: false,
        error: endpointCheck.reason || 'Cannot transfer to the same account',
      };
    }

    // 3. Sufficient Funds Invariant
    if (input.userBalance < amount) {
      return {
        success: false,
        error: `Insufficient available funds. Current balance: $${input.userBalance.toFixed(2)}, Requested: $${amount.toFixed(2)}`,
      };
    }

    // 4. Calculate New Balance
    const newBalance = Math.round((input.userBalance - amount) * 100) / 100;
    const transactionId = `TRX-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    return {
      success: true,
      transactionId,
      amount,
      newBalance,
    };
  }
}
