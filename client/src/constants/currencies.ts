export const SUPPORTED_CURRENCIES = ["USD", "EUR", "GBP", "CHF", "JPY", "SGD", "CAD", "AUD"] as const;
export type SupportedCurrency = typeof SUPPORTED_CURRENCIES[number];
