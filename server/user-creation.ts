import { storage } from './storage-factory';
import { InsertUser } from '../shared/schema';

function generateAccountNumber(): string {
  // Standard 10-digit retail banking account number
  const prefix = '48';
  const random8 = Math.floor(10000000 + Math.random() * 90000000).toString();
  return `${prefix}${random8}`;
}

function generateAccountId(): string {
  // Standard clean numeric customer ID
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function createNewUserWithUniqueData(userData: Partial<InsertUser> = {}): Promise<any> {
  const userId = Date.now();
  
  // Create new user with unique data - NO automatic accounts
  const newUser = await storage.createUser({
    username: userData.username || `user_${userId}`,
    password: userData.password || "supabase_auth",
    firstName: userData.firstName || "New",
    lastName: userData.lastName || `Customer${userId}`,
    email: userData.email || `user${userId}@example.com`,
    phone: userData.phone || `+1-555-${String(userId).slice(-4)}`,
    accountNumber: generateAccountNumber(),
    accountId: userId,
    profession: userData.profession || "Professional",
    balance: userData.balance || "0.00",
    ...userData
  });

  
  return newUser;
}