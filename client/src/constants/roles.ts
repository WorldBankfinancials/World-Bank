export const ROLES = ["super_admin", "admin", "maker", "checker", "treasury_officer", "compliance_officer", "auditor", "customer", "corporate_user"] as const;
export type Role = typeof ROLES[number];
