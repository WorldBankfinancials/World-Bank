/**
 * Well Bank — Domain Validation Schemas
 * 
 * Strict Zod input validation contracts for enterprise banking operations.
 */

import { z } from 'zod';

export const MonetaryAmountSchema = z.number()
  .positive('Transfer amount must be strictly greater than $0.00')
  .max(50000000, 'Maximum single wire transaction cannot exceed $50,000,000.00')
  .refine(val => {
    const rounded = Math.round(val * 100) / 100;
    return Math.abs(val - rounded) < 0.0001;
  }, 'Amount cannot have more than 2 decimal places');

export const AccountNumberSchema = z.string()
  .min(6, 'Account number must be at least 6 digits')
  .max(34, 'Account/IBAN cannot exceed 34 characters')
  .regex(/^[A-Za-z0-9\-]+$/, 'Account number must contain only alphanumeric characters and hyphens');

export const AuthorizationPinSchema = z.string()
  .length(4, 'Authorization PIN must be exactly 4 digits')
  .regex(/^\d{4}$/, 'Authorization PIN must contain digits only');

export const WireTransferRequestSchema = z.object({
  amount: MonetaryAmountSchema,
  recipientName: z.string().min(2, 'Beneficiary name required').max(100),
  recipientAccount: AccountNumberSchema,
  bankName: z.string().min(2, 'Beneficiary bank required').max(100),
  routingNumber: z.string().optional(),
  swiftCode: z.string().optional(),
  recipientCountry: z.string().max(50).default('United States'),
  description: z.string().max(255).optional(),
  transferPurpose: z.string().max(100).optional(),
  transferPin: AuthorizationPinSchema,
  accountName: z.string().optional(),
});

export const InternationalWireRequestSchema = WireTransferRequestSchema.extend({
  swiftCode: z.string().min(8, 'Valid 8 or 11 character SWIFT/BIC required').max(11),
  recipientCountry: z.string().min(2, 'Beneficiary country required'),
  targetCurrency: z.string().length(3).default('USD'),
});

export const AddFundsDepositSchema = z.object({
  amount: MonetaryAmountSchema,
  method: z.enum(['ach', 'wire_transfer', 'debit_card', 'mobile_check']),
  description: z.string().max(255).optional(),
  sourceDetails: z.record(z.any()).optional(),
});
