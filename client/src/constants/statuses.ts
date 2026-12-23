export const TRANSACTION_STATUSES = ["PENDING", "POSTED", "SETTLED", "REJECTED", "REVERSED", "HELD"] as const;
export type TransactionStatus = typeof TRANSACTION_STATUSES[number];
