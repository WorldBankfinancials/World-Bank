/**
 * World Bank — Phase 61: Master Permissions & RBAC Matrix
 * Enforces institutional role-based access control, Maker-Checker segregation,
 * and least-privilege boundary policies across the core banking suite.
 */

export type UserRole = 
  | 'super_admin'
  | 'admin'
  | 'maker'
  | 'checker'
  | 'treasury_officer'
  | 'compliance_officer'
  | 'auditor'
  | 'customer'
  | 'corporate_user';

export type BankingPermission =
  // Ledger & Accounting
  | 'ledger:read'
  | 'ledger:post'
  | 'ledger:close_period'
  
  // Transfers & Wires
  | 'transfer:initiate'
  | 'transfer:approve'
  | 'transfer:cancel'
  | 'transfer:bulk'
  
  // Treasury & FX
  | 'treasury:view_positions'
  | 'treasury:execute_fx'
  | 'treasury:manage_nostro'
  
  // Sanctions & Compliance
  | 'compliance:screen_ofac'
  | 'compliance:manage_watchlist'
  | 'compliance:file_sar'
  | 'compliance:review_alerts'
  
  // Customer & Accounts
  | 'accounts:view_all'
  | 'accounts:freeze'
  | 'accounts:unfreeze'
  | 'accounts:adjust_balance'
  
  // Open Banking & Consents
  | 'consent:grant'
  | 'consent:revoke'
  | 'consent:audit'
  
  // System & Audit
  | 'audit:read'
  | 'audit:export'
  | 'system:configure';

export const ROLE_PERMISSIONS_MATRIX: Record<UserRole, BankingPermission[]> = {
  super_admin: [
    'ledger:read', 'ledger:post', 'ledger:close_period',
    'transfer:initiate', 'transfer:approve', 'transfer:cancel', 'transfer:bulk',
    'treasury:view_positions', 'treasury:execute_fx', 'treasury:manage_nostro',
    'compliance:screen_ofac', 'compliance:manage_watchlist', 'compliance:file_sar', 'compliance:review_alerts',
    'accounts:view_all', 'accounts:freeze', 'accounts:unfreeze', 'accounts:adjust_balance',
    'consent:grant', 'consent:revoke', 'consent:audit',
    'audit:read', 'audit:export', 'system:configure'
  ],
  admin: [
    'ledger:read', 'ledger:post',
    'transfer:initiate', 'transfer:approve', 'transfer:cancel', 'transfer:bulk',
    'treasury:view_positions', 'treasury:execute_fx',
    'compliance:screen_ofac', 'compliance:manage_watchlist', 'compliance:review_alerts',
    'accounts:view_all', 'accounts:freeze', 'accounts:unfreeze', 'accounts:adjust_balance',
    'consent:audit', 'audit:read', 'audit:export'
  ],
  maker: [
    'ledger:read',
    'transfer:initiate', 'transfer:bulk',
    'treasury:view_positions',
    'accounts:view_all',
    'audit:read'
  ],
  checker: [
    'ledger:read',
    'transfer:approve', 'transfer:cancel',
    'treasury:view_positions',
    'compliance:review_alerts',
    'accounts:view_all',
    'audit:read'
  ],
  treasury_officer: [
    'ledger:read',
    'treasury:view_positions', 'treasury:execute_fx', 'treasury:manage_nostro',
    'transfer:initiate',
    'audit:read'
  ],
  compliance_officer: [
    'compliance:screen_ofac', 'compliance:manage_watchlist', 'compliance:file_sar', 'compliance:review_alerts',
    'accounts:view_all', 'accounts:freeze', 'accounts:unfreeze',
    'consent:audit', 'audit:read', 'audit:export'
  ],
  auditor: [
    'ledger:read',
    'treasury:view_positions',
    'accounts:view_all',
    'consent:audit',
    'audit:read', 'audit:export'
  ],
  customer: [
    'transfer:initiate',
    'consent:grant', 'consent:revoke'
  ],
  corporate_user: [
    'transfer:initiate', 'transfer:bulk',
    'consent:grant', 'consent:revoke'
  ]
};

export class RbacEngine {
  /**
   * Check if a role possesses a specific permission
   */
  static hasPermission(role: string | undefined, permission: BankingPermission): boolean {
    if (!role) return false;
    const permissions = ROLE_PERMISSIONS_MATRIX[role as UserRole];
    return permissions ? permissions.includes(permission) : false;
  }

  /**
   * Maker-Checker segregation of duties check:
   * The checker MUST NOT be the maker who initiated the record.
   */
  static canApprove(checkerUserId: string, makerUserId: string, role: string | undefined): { allowed: boolean; reason?: string } {
    if (checkerUserId === makerUserId) {
      return {
        allowed: false,
        reason: 'Segregation of Duties Violation: Maker cannot approve/check their own transaction.'
      };
    }

    if (!this.hasPermission(role, 'transfer:approve')) {
      return {
        allowed: false,
        reason: 'Unauthorized: User role does not hold transfer approval authority.'
      };
    }

    return { allowed: true };
  }
}
