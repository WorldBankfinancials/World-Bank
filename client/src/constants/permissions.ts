export const PERMISSIONS = ["ledger:read", "ledger:post", "transfer:initiate", "transfer:approve", "transfer:cancel", "treasury:view_positions", "treasury:execute_fx", "compliance:screen_ofac", "accounts:view_all", "accounts:freeze"] as const;
export type Permission = typeof PERMISSIONS[number];
