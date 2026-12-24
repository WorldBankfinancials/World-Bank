import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  DollarSign, 
  RefreshCw, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ShieldCheck, 
  ArrowLeft,
  Filter,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Link } from 'wouter';
import AdminNavHeader from '@/components/AdminNavHeader';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Transaction {
  id: string | number;
  amount: number | string;
  description: string;
  type: string;
  category?: string;
  status: string;
  createdAt?: string | null;
  created_at?: string | null;
  customerName?: string;
  customer_name?: string;
  recipientName?: string;
  fromAccountId?: number | null;
  referenceNumber?: string | null;
}

export default function AdminTransactionDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'failed'>('all');
  const [actionLoadingId, setActionLoadingId] = useState<string | number | null>(null);
  const [pendingRejectId, setPendingRejectId] = useState<string | number | null>(null);

  const { data: transactions = [], isLoading } = useQuery<Transaction[]>({
    queryKey: ['/api/admin/transactions'],
    queryFn: async () => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const response = await authenticatedFetch('/api/admin/transactions');
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    }
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string | number; notes?: string }) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const res = await authenticatedFetch(`/api/admin/transfers/${id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: notes || 'Approved by system administrator' })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to approve transaction');
      }
      return res.json();
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
      toast({
        title: "Transaction Validated & Approved",
        description: `Transaction #${vars.id} has been approved and settled.`
      });
    },
    onError: (err: any) => {
      toast({
        title: "Approval Failed",
        description: err.message || "Could not validate transaction.",
        variant: "destructive"
      });
    },
    onSettled: () => setActionLoadingId(null)
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string | number; notes?: string }) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const res = await authenticatedFetch(`/api/admin/transfers/${id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: notes || 'Rejected by compliance administrator',
          reverseToAccount: true
        })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to reject transaction');
      }
      return res.json();
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
      toast({
        title: "Transaction Rejected & Funds Reversed",
        description: `Transaction #${vars.id} was rejected. Funds reversed to customer account.`
      });
    },
    onError: (err: any) => {
      toast({
        title: "Rejection Failed",
        description: err.message || "Could not reject transaction.",
        variant: "destructive"
      });
    },
    onSettled: () => setActionLoadingId(null)
  });

  const handleApprove = (id: string | number) => {
    setActionLoadingId(id);
    approveMutation.mutate({ id });
  };

  const handleReject = (id: string | number) => {
    setPendingRejectId(id);
  };

  const confirmReject = () => {
    if (pendingRejectId === null) return;
    const id = pendingRejectId;
    setPendingRejectId(null);
    setActionLoadingId(id);
    rejectMutation.mutate({ id });
  };

  const handleRefresh = async () => {
    try {
      await queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      toast({ title: "Refreshed", description: "Transaction queue updated." });
    } catch {
      toast({ title: "Error", description: "Failed to refresh transactions", variant: "destructive" });
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    const status = String(tx.status || '').toLowerCase();
    const isPending = status === 'pending' || status === 'processing' || status === 'pending_approval';
    const isCompleted = status === 'completed' || status === 'approved';
    const isFailed = status === 'failed' || status === 'rejected';

    if (statusFilter === 'pending' && !isPending) return false;
    if (statusFilter === 'completed' && !isCompleted) return false;
    if (statusFilter === 'failed' && !isFailed) return false;

    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const name = String(tx.customerName || tx.customer_name || tx.recipientName || '').toLowerCase();
    const ref = String(tx.referenceNumber || tx.id || '').toLowerCase();
    const desc = String(tx.description || '').toLowerCase();
    const amt = String(tx.amount || '');

    return name.includes(term) || ref.includes(term) || desc.includes(term) || amt.includes(term);
  });

  const pendingCount = transactions.filter((t) => {
    const s = String(t.status || '').toLowerCase();
    return s === 'pending' || s === 'processing' || s === 'pending_approval';
  }).length;

  const completedCount = transactions.filter((t) => {
    const s = String(t.status || '').toLowerCase();
    return s === 'completed' || s === 'approved';
  }).length;

  const totalVolume = transactions.reduce((sum, t) => sum + (parseFloat(String(t.amount)) || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <AdminNavHeader current="transfers" />
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link href="/admin-panel">
                <Button variant="ghost" size="sm" className="h-8 gap-1 text-slate-600 hover:text-slate-900 cursor-pointer">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Admin Panel</span>
                </Button>
              </Link>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">Admin Backend</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Transaction Validation & Settlement
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Review, validate, approve, or reject money movements across accounts and services
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              onClick={handleRefresh} 
              variant="outline" 
              size="sm" 
              className="bg-white border-slate-200 hover:bg-slate-100 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 mr-1.5" />
              <span>Refresh Queue</span>
            </Button>
            <Link href="/admin-panel">
              <Button size="sm" className="bg-slate-900 hover:bg-slate-800 text-white cursor-pointer">
                Back to Controls
              </Button>
            </Link>
          </div>
        </div>

        {/* Metrics Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border-slate-200 shadow-xs bg-white">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Pending Validation</p>
                <h3 className="text-2xl font-bold text-amber-900 mt-1">{pendingCount}</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Requires administrative clearance</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-xs bg-white">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Approved & Settled</p>
                <h3 className="text-2xl font-bold text-emerald-900 mt-1">{completedCount}</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Successfully processed transfers</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-xs bg-white">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Total Transaction Volume</p>
                <h3 className="text-2xl font-bold text-blue-900 mt-1">
                  ${totalVolume.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Across all services & transfers</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Bar & Tabs */}
        <Card className="border-slate-200 shadow-xs bg-white">
          <CardContent className="p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    statusFilter === 'all'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  All ({transactions.length})
                </button>
                <button
                  onClick={() => setStatusFilter('pending')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    statusFilter === 'pending'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  Pending Review ({pendingCount})
                </button>
                <button
                  onClick={() => setStatusFilter('completed')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    statusFilter === 'completed'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  Settled ({completedCount})
                </button>
                <button
                  onClick={() => setStatusFilter('failed')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    statusFilter === 'failed'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  Rejected / Failed
                </button>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Filter by customer, ID, amount..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 h-9 text-xs border-slate-200"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Transactions Table with Validation Actions */}
        <Card className="border-slate-200 shadow-xs bg-white overflow-hidden">
          <CardHeader className="py-4 px-6 border-b border-slate-100 bg-slate-50/50 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <span>Transaction Validation Queue ({filteredTransactions.length})</span>
            </CardTitle>
            <span className="text-xs text-slate-500 font-mono">Live Ledger Active</span>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100/60 text-slate-600 font-semibold uppercase text-[11px] tracking-wider">
                    <th className="text-left py-3 px-4">Ref / ID</th>
                    <th className="text-left py-3 px-4">Customer / Recipient</th>
                    <th className="text-left py-3 px-4">Description</th>
                    <th className="text-right py-3 px-4">Amount</th>
                    <th className="text-center py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Timestamp</th>
                    <th className="text-right py-3 px-4">Admin Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                          <span>Loading transaction ledger...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
                        No transactions found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx: any) => {
                      const status = String(tx.status || 'processing').toLowerCase();
                      const isPending = status === 'pending' || status === 'processing' || status === 'pending_approval';
                      const isCompleted = status === 'completed' || status === 'approved';
                      const isFailed = status === 'failed' || status === 'rejected';
                      const isLoadingAction = actionLoadingId === tx.id;

                      return (
                        <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4 font-mono font-medium text-slate-900">
                            {tx.referenceNumber || `#${tx.id}`}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900 truncate max-w-[160px]">
                              {tx.customerName || tx.customer_name || tx.recipientName || 'Valued Customer'}
                            </div>
                            <div className="text-[11px] text-slate-500 uppercase tracking-wider font-mono">
                              {tx.type || 'Transfer'}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-700 max-w-[200px] truncate">
                            {tx.description || 'Banking Transaction'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                            ${(parseFloat(String(tx.amount)) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {isPending && (
                              <Badge className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                                Pending Approval
                              </Badge>
                            )}
                            {isCompleted && (
                              <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-semibold">
                                Settled
                              </Badge>
                            )}
                            {isFailed && (
                              <Badge className="bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-semibold">
                                Rejected
                              </Badge>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-500 font-mono text-xs whitespace-nowrap">
                            {tx.createdAt || tx.created_at ? new Date(tx.createdAt || tx.created_at).toLocaleDateString() : 'Today'}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {isPending ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <Button
                                  size="sm"
                                  onClick={() => handleApprove(tx.id)}
                                  disabled={isLoadingAction}
                                  className="h-7 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg cursor-pointer"
                                >
                                  {isLoadingAction ? '...' : 'Approve'}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleReject(tx.id)}
                                  disabled={isLoadingAction}
                                  className="h-7 px-2.5 border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs rounded-lg cursor-pointer"
                                >
                                  Reject
                                </Button>
                              </div>
                            ) : isCompleted ? (
                              <span className="text-emerald-600 font-semibold text-xs flex items-center justify-end gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Validated
                              </span>
                            ) : (
                              <span className="text-rose-600 font-semibold text-xs flex items-center justify-end gap-1">
                                <XCircle className="w-3.5 h-3.5" />
                                Reversed
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={pendingRejectId !== null} onOpenChange={(open) => !open && setPendingRejectId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject transaction #{pendingRejectId}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark the transfer as rejected and reverse the funds back to the customer account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReject} className="bg-rose-600 hover:bg-rose-700 text-white">
              Reject &amp; Reverse
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
