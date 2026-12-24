/**
 * SERVERLESS FUNCTIONS FOR VERCEL DEPLOYMENT
 * These handle critical banking operations outside the main Express server
 * Deploy to Vercel with: vercel deploy
 */

import { Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';

// Type aliases for Vercel compatibility
type VercelRequest = Request;
type VercelResponse = Response;

// Initialize Supabase client for serverless context
const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function isAuthorizedCron(req: VercelRequest): boolean {
  const secret = process.env.SERVERLESS_SECRET;
  if (!secret) return false;
  return req.headers['authorization'] === `Bearer ${secret}`;
}

/**
 * SERVERLESS: Process scheduled transactions
 * Trigger: Cron job every 5 minutes
 */
export async function processScheduledTransactions(req: VercelRequest, res: VercelResponse) {
  try {
    if (!isAuthorizedCron(req)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { data: pendingTransactions, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('status', 'pending')
      .lt('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    if (error) throw error;

    for (const transaction of pendingTransactions || []) {
      await supabase
        .from('transactions')
        .update({ status: 'auto_rejected', adminNotes: 'Auto-rejected: Expired after 24 hours' })
        .eq('id', transaction.id);
    }

    res.status(200).json({ 
      success: true, 
      processed: pendingTransactions?.length || 0 
    });
  } catch (error: any) {
    console.error('[serverless] processScheduledTransactions failed:', error?.message || error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * SERVERLESS: Send real-time alerts
 * Trigger: Authenticated backend call when transaction detected
 */
export async function sendTransactionAlert(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    if (!isAuthorizedCron(req)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { userId, transactionId, amount, type } = req.body;

    if (!userId || !transactionId || amount === undefined || amount === null) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const { data: alert, error } = await supabase
      .from('alerts')
      .insert([
        {
          userId,
          type: 'transaction',
          title: `Transaction ${type}: ${amount}`,
          message: `Your ${type} transaction of $${amount} has been processed.`,
          status: 'unread',
          createdAt: new Date()
        }
      ])
      .select()
      .single();

    if (error) throw error;

    const channel = supabase.channel(`alerts:${userId}`);
    channel.send({
      type: 'broadcast',
      event: 'new_alert',
      payload: alert
    });

    res.status(200).json({ success: true, alert });
  } catch (error: any) {
    console.error('[serverless] sendTransactionAlert failed:', error?.message || error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * SERVERLESS: Generate monthly statements
 * Trigger: 1st of every month at 00:00 UTC
 */
export async function generateMonthlyStatements(req: VercelRequest, res: VercelResponse) {
  try {
    if (!isAuthorizedCron(req)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, email, accountNumber')
      .eq('isActive', true);

    if (usersError) throw usersError;

    for (const user of users || []) {
      const startDate = new Date();
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);

      await supabase
        .from('transactions')
        .select('id')
        .eq('fromUserId', user.id)
        .gte('createdAt', startDate.toISOString());

      await supabase.from('documents').insert([
        {
          userId: user.id,
          documentType: 'monthly_statement',
          url: `/statements/${user.id}_${new Date().getFullYear()}_${new Date().getMonth() + 1}.pdf`,
          status: 'generated',
          uploadedAt: new Date()
        }
      ]);
    }

    res.status(200).json({ 
      success: true, 
      statementsGenerated: users?.length || 0 
    });
  } catch (error: any) {
    console.error('[serverless] generateMonthlyStatements failed:', error?.message || error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * SERVERLESS: Balance verification and reconciliation
 * Trigger: Every 6 hours
 */
export async function reconcileBalances(req: VercelRequest, res: VercelResponse) {
  try {
    if (!isAuthorizedCron(req)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { data: accounts, error } = await supabase
      .from('accounts')
      .select('id, userId, balance');

    if (error) throw error;

    let reconciled = 0;
    for (const account of accounts || []) {
      const { data: transactions } = await supabase
        .from('transactions')
        .select('amount, type')
        .or(`fromAccountId.eq.${account.id},toAccountId.eq.${account.id}`);

      let calculatedBalance = 0;
      (transactions || []).forEach(tx => {
        if (tx.type === 'credit') calculatedBalance += parseFloat(tx.amount);
        else calculatedBalance -= parseFloat(tx.amount);
      });

      if (Math.abs(parseFloat(account.balance) - calculatedBalance) > 0.01) {
        await supabase
          .from('accounts')
          .update({ balance: calculatedBalance.toString() })
          .eq('id', account.id);
        reconciled++;
      }
    }

    res.status(200).json({ 
      success: true, 
      accountsReconciled: reconciled 
    });
  } catch (error: any) {
    console.error('[serverless] reconcileBalances failed:', error?.message || error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export default async (req: VercelRequest, res: VercelResponse) => {
  const { action } = req.query;

  switch (action) {
    case 'process-transactions':
      return processScheduledTransactions(req, res);
    case 'send-alert':
      return sendTransactionAlert(req, res);
    case 'generate-statements':
      return generateMonthlyStatements(req, res);
    case 'reconcile':
      return reconcileBalances(req, res);
    default:
      return res.status(400).json({ error: 'Unknown action' });
  }
};
