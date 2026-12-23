import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { RefreshCw, Calendar, DollarSign, Edit3, ShieldAlert } from 'lucide-react';

interface TransactionRewriteModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: any | null;
  onSuccess: () => void;
}

export default function TransactionRewriteModal({ isOpen, onClose, transaction, onSuccess }: TransactionRewriteModalProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    amount: '',
    type: 'credit',
    transactionType: 'Wire Transfer',
    status: 'completed',
    description: '',
    referenceNumber: '',
    recipientName: '',
    recipientAccount: '',
    bankName: '',
    swiftCode: '',
    createdAt: '',
    adminNotes: ''
  });

  useEffect(() => {
    if (transaction) {
      // Format date for datetime-local input (YYYY-MM-DDTHH:mm)
      let formattedDate = '';
      if (transaction.createdAt) {
        const d = new Date(transaction.createdAt);
        if (!isNaN(d.getTime())) {
          formattedDate = d.toISOString().slice(0, 16);
        }
      }

      setForm({
        amount: transaction.amount ? String(transaction.amount) : '',
        type: transaction.type || 'credit',
        transactionType: transaction.transactionType || 'Wire Transfer',
        status: transaction.status || 'completed',
        description: transaction.description || '',
        referenceNumber: transaction.referenceNumber || '',
        recipientName: transaction.recipientName || '',
        recipientAccount: transaction.recipientAccount || '',
        bankName: transaction.bankName || '',
        swiftCode: transaction.swiftCode || '',
        createdAt: formattedDate,
        adminNotes: transaction.adminNotes || ''
      });
    }
  }, [transaction]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transaction?.id) return;
    setLoading(true);

    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const payload: Record<string, any> = {
        amount: parseFloat(form.amount),
        type: form.type,
        transactionType: form.transactionType,
        status: form.status,
        description: form.description,
        referenceNumber: form.referenceNumber,
        recipientName: form.recipientName,
        recipientAccount: form.recipientAccount,
        bankName: form.bankName,
        swiftCode: form.swiftCode,
        adminNotes: form.adminNotes
      };

      if (form.createdAt) {
        payload.createdAt = new Date(form.createdAt).toISOString();
      }

      const res = await authenticatedFetch(`/api/admin/transactions/${transaction.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to rewrite transaction');
      }

      toast({
        title: 'Transaction Rewritten',
        description: `Transaction #${transaction.id} records updated in database.`
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      toast({
        title: 'Rewrite Failed',
        description: err.message,
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-slate-800 text-white border-slate-700 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center space-x-2 text-blue-400">
            <Edit3 className="w-5 h-5" />
            <DialogTitle className="text-lg font-bold text-white">
              Rewrite Transaction Record #{transaction?.id}
            </DialogTitle>
          </div>
          <p className="text-xs text-slate-400">
            Full administrative override: modify ledger details, backdate execution timestamps, and adjust references.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Amount */}
            <div>
              <Label className="text-slate-300 text-xs">Amount (USD)</Label>
              <Input
                type="number"
                step="0.01"
                required
                value={form.amount}
                onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
                className="bg-slate-700 border-slate-600 text-white mt-1"
              />
            </div>

            {/* Status */}
            <div>
              <Label className="text-slate-300 text-xs">Settlement Status</Label>
              <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600 text-white">
                  <SelectItem value="completed">Completed (Settled)</SelectItem>
                  <SelectItem value="pending">Pending Clearing</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Flow Type */}
            <div>
              <Label className="text-slate-300 text-xs">Flow Direction</Label>
              <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600 text-white">
                  <SelectItem value="credit">Credit (Inflow to Customer)</SelectItem>
                  <SelectItem value="debit">Debit (Outflow from Customer)</SelectItem>
                  <SelectItem value="transfer">Inter-account Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Transaction Type */}
            <div>
              <Label className="text-slate-300 text-xs">Channel / Product Type</Label>
              <Select value={form.transactionType} onValueChange={v => setForm(p => ({ ...p, transactionType: v }))}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600 text-white">
                  <SelectItem value="Wire Transfer">Wire Transfer (Fedwire)</SelectItem>
                  <SelectItem value="SWIFT Transfer">SWIFT International</SelectItem>
                  <SelectItem value="Treasury Credit">Treasury Reserve Credit</SelectItem>
                  <SelectItem value="Direct Deposit">Direct Deposit (ACH)</SelectItem>
                  <SelectItem value="Institutional Grant">Institutional Grant</SelectItem>
                  <SelectItem value="Administrative Adjustment">Administrative Adjustment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date Backdating */}
            <div className="col-span-1 md:col-span-2">
              <Label className="text-slate-300 text-xs flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                Execution & Value Timestamp (Backdate / Modify)
              </Label>
              <Input
                type="datetime-local"
                value={form.createdAt}
                onChange={e => setForm(p => ({ ...p, createdAt: e.target.value }))}
                className="bg-slate-700 border-slate-600 text-white mt-1"
              />
            </div>

            {/* Reference Number */}
            <div>
              <Label className="text-slate-300 text-xs">Bank Trace / Reference Number</Label>
              <Input
                value={form.referenceNumber}
                placeholder="e.g. TRX-2025-982341"
                onChange={e => setForm(p => ({ ...p, referenceNumber: e.target.value }))}
                className="bg-slate-700 border-slate-600 text-white mt-1 font-mono text-xs"
              />
            </div>

            {/* Description / Memo */}
            <div>
              <Label className="text-slate-300 text-xs">Customer Visible Description</Label>
              <Input
                value={form.description}
                placeholder="Transfer memo"
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                className="bg-slate-700 border-slate-600 text-white mt-1"
              />
            </div>

            {/* Recipient / Counterparty Name */}
            <div>
              <Label className="text-slate-300 text-xs">Counterparty / Recipient Name</Label>
              <Input
                value={form.recipientName}
                placeholder="Beneficiary or Sender name"
                onChange={e => setForm(p => ({ ...p, recipientName: e.target.value }))}
                className="bg-slate-700 border-slate-600 text-white mt-1"
              />
            </div>

            {/* Bank Name */}
            <div>
              <Label className="text-slate-300 text-xs">Correspondent / Clearing Bank</Label>
              <Input
                value={form.bankName}
                placeholder="e.g. World Bank International Reserve"
                onChange={e => setForm(p => ({ ...p, bankName: e.target.value }))}
                className="bg-slate-700 border-slate-600 text-white mt-1"
              />
            </div>

            {/* SWIFT / BIC */}
            <div>
              <Label className="text-slate-300 text-xs">SWIFT / BIC Code</Label>
              <Input
                value={form.swiftCode}
                placeholder="e.g. WBKUS33"
                onChange={e => setForm(p => ({ ...p, swiftCode: e.target.value }))}
                className="bg-slate-700 border-slate-600 text-white mt-1 font-mono uppercase"
              />
            </div>

            {/* Admin Audit Notes */}
            <div>
              <Label className="text-slate-300 text-xs">Admin Audit Notes</Label>
              <Input
                value={form.adminNotes}
                placeholder="Reason for administrative modification"
                onChange={e => setForm(p => ({ ...p, adminNotes: e.target.value }))}
                className="bg-slate-700 border-slate-600 text-white mt-1 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-700">
            <Button type="button" variant="outline" onClick={onClose} className="border-slate-600 text-slate-300 hover:bg-slate-700">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white">
              {loading ? 'Saving...' : 'Apply Record Rewrite'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
