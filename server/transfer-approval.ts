import { storage } from "./storage-factory";

export interface TransferApprovalData {
  transactionId: string;
  amount: number;
  currency: string;
  type: string;
  description: string;
  status: 'pending_approval' | 'approved' | 'rejected';
  adminNotes?: string;
  userId: string;
}

export async function createTransferForApproval(data: TransferApprovalData) {
  try {
    // Get user accounts
    const accounts = await storage.getUserAccounts(data.userId);
    if (accounts.length === 0) {
      throw new Error("No account found for user");
    }

    const fromAccount = accounts[0];

    // Create transaction record
    const transaction = await storage.createTransaction({
      fromAccountId: fromAccount.id,
      transactionType: data.type,
      type: data.type,
      amount: data.amount.toString(),
      description: data.description,
      status: 'pending_approval',
      currency: data.currency,
      referenceNumber: `TXN-${Date.now()}`
    });

    return transaction;
  } catch (error) {
    throw error;
  }
}

export async function approveTransfer(transactionId: string, adminId: string, notes?: string) {
  try {
    // Update transaction status to completed
    const transaction = await storage.updateTransactionStatus(transactionId, 'completed', adminId, notes);
    
    if (transaction) {
      // Log admin action
      await storage.createAdminAction({
        adminId: adminId,
        action: 'approve_transfer',
        targetType: 'transaction',
        targetId: transactionId,
        details: notes ? { notes } : {}
      });

      // Send alert to user
      const userId = transaction.fromUserId;
      if (userId) {
        await storage.createAlert({
          userId: userId,
          type: 'transfer_approved',
          title: 'Transfer Approved',
          message: `Your transfer of $${transaction.amount} has been approved and processed.`,
          category: 'transfers',
          isRead: false
        }).catch(() => {});
      }
    }

    return transaction;
  } catch (error) {
    throw error;
  }
}

export async function rejectTransfer(transactionId: string, adminId: string, notes: string, reverseToAccount: boolean = true) {
  try {
    // Update transaction status to failed (rejected)
    const transaction = await storage.updateTransactionStatus(transactionId, 'failed', adminId, notes);
    
    if (transaction) {
      // Determine user to refund
      let userId = transaction.fromUserId;
      if (!userId && transaction.fromAccountId) {
        const account = await storage.getAccount(String(transaction.fromAccountId));
        if (account) userId = account.userId;
      }

      let refunded = false;
      const numAmount = parseFloat(String(transaction.amount || '0'));
      if (reverseToAccount && userId && numAmount > 0) {
        // Refund funds back to the user balance and accounts
        await storage.updateUserBalance(userId, +numAmount);
        refunded = true;
      }

      // Log admin action
      await storage.createAdminAction({
        adminId: adminId,
        action: 'reject_transfer',
        targetType: 'transaction',
        targetId: transactionId,
        details: { notes, refunded, amount: transaction.amount }
      });

      // Create alert for user
      if (userId) {
        await storage.createAlert({
          userId: userId,
          type: 'transfer_rejected',
          title: 'Transfer Rejected',
          message: `Your transfer of $${transaction.amount} was rejected: ${notes}.${refunded ? ' Your account balance has been refunded in full.' : ''}`,
          category: 'transfers',
          isRead: false
        }).catch(() => {});

        // Create automatic support ticket for rejected transfer
        await createSupportTicketForRejection(transaction, notes, userId, refunded);
      }
    }

    return transaction;
  } catch (error) {
    throw error;
  }
}

async function createSupportTicketForRejection(transaction: any, rejectionReason: string, userId: string, refunded: boolean) {
  try {
    const ticket = await storage.createSupportTicket({
      userId: userId,
      subject: `Transfer Rejection - Reference #${transaction.referenceNumber || transaction.id}`,
      description: `Your transfer has been rejected by the banking review team.\n\nTransaction Details:\n- Reference: ${transaction.referenceNumber || transaction.id}\n- Amount: $${transaction.amount}\n- Recipient: ${transaction.recipientName || 'N/A'}\n- Reason: ${rejectionReason}\n- Balance Refunded: ${refunded ? 'Yes (Returned to account balance)' : 'No'}\n\nIf you have any questions or require assistance, please reply to this ticket.`,
      status: 'open',
      priority: 'high'
    });

    return ticket;
  } catch (error) {
    console.error('Failed to create support ticket for rejection:', error);
  }
}

export async function getPendingTransfers() {
  try {
    return await storage.getPendingTransactions();
  } catch (error) {
    throw error;
  }
}