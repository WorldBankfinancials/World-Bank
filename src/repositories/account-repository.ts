/**
 * Well Bank — Repository Pattern: Account & Balance Operations
 */

import { BankAccountContract } from '../types/banking';
import { storage } from '../../server/storage-factory';

export interface IAccountRepository {
  getAccountByNumber(accountNumber: string): Promise<BankAccountContract | null>;
  getUserAccounts(userId: string): Promise<BankAccountContract[]>;
  updateAccountBalance(accountId: string, newBalance: number): Promise<boolean>;
}

export class AccountRepository implements IAccountRepository {
  public async getAccountByNumber(accountNumber: string): Promise<BankAccountContract | null> {
    try {
      const clean = accountNumber.trim();
      const accounts = await storage.getUserAccounts('1');
      const found = accounts.find(a => a.accountNumber === clean);
      if (!found) return null;

      return {
        id: String(found.id),
        userId: String(found.userId),
        accountNumber: found.accountNumber,
        routingNumber: 'WBGLUS33',
        accountType: (found.accountType as any) || 'checking',
        currency: found.currency || 'USD',
        balance: parseFloat(String(found.balance || '0')),
        availableBalance: parseFloat(String(found.availableBalance || found.balance || '0')),
        holdAmount: 0,
        status: (found.status as any) || 'active',
        createdAt: String(found.createdAt || new Date().toISOString()),
        updatedAt: String(found.updatedAt || new Date().toISOString()),
      };
    } catch {
      return null;
    }
  }

  public async getUserAccounts(userId: string): Promise<BankAccountContract[]> {
    try {
      const accounts = await storage.getUserAccounts(userId);
      return accounts.map(a => ({
        id: String(a.id),
        userId: String(a.userId),
        accountNumber: a.accountNumber,
        routingNumber: 'WBGLUS33',
        accountType: (a.accountType as any) || 'checking',
        currency: a.currency || 'USD',
        balance: parseFloat(String(a.balance || '0')),
        availableBalance: parseFloat(String(a.availableBalance || a.balance || '0')),
        holdAmount: 0,
        status: (a.status as any) || 'active',
        createdAt: String(a.createdAt || new Date().toISOString()),
        updatedAt: String(a.updatedAt || new Date().toISOString()),
      }));
    } catch {
      return [];
    }
  }

  public async updateAccountBalance(accountId: string, newBalance: number): Promise<boolean> {
    try {
      if (storage.updateAccount) {
        await storage.updateAccount(accountId, { balance: String(newBalance) });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
}
