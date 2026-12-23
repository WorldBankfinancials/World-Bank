import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { KeyRound, ShieldCheck } from 'lucide-react';

interface CustomerPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: any | null;
  onSuccess: () => void;
}

export default function CustomerPinModal({ isOpen, onClose, customer, onSuccess }: CustomerPinModalProps) {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer?.id) return;
    if (!/^\d{4}$/.test(pin)) {
      toast({ title: 'Invalid PIN', description: 'PIN must be exactly 4 digits (0-9)', variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const res = await authenticatedFetch(`/api/admin/customers/${customer.id}/set-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin })
      });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to update customer PIN');
      }

      toast({
        title: 'Customer PIN Updated',
        description: `4-digit security PIN for ${customer.fullName || customer.email} is set to ${pin}. Encrypted with bcrypt in database.`
      });
      setPin('');
      onSuccess();
      onClose();
    } catch (err: any) {
      toast({ title: 'PIN Update Failed', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-slate-800 text-white border-slate-700">
        <DialogHeader>
          <div className="flex items-center space-x-2 text-amber-400">
            <KeyRound className="w-5 h-5" />
            <DialogTitle className="text-white font-bold">
              Set Transfer PIN for {customer?.fullName || customer?.email}
            </DialogTitle>
          </div>
          <p className="text-xs text-slate-400">
            Assign or override the 4-digit transfer and authorization PIN for this customer account.
          </p>
        </DialogHeader>

        <form onSubmit={handleSetPin} className="space-y-4 pt-3">
          <div>
            <Label className="text-slate-300 text-xs">New 4-Digit Security PIN</Label>
            <Input
              type="text"
              maxLength={4}
              placeholder="e.g. 1234"
              value={pin}
              onChange={e => {
                const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                setPin(val);
              }}
              className="bg-slate-700 border-slate-600 text-white text-center font-mono text-2xl tracking-widest mt-1"
              required
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Customer can use this PIN immediately to authorize transfers and transactions.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="border-slate-600 text-slate-300 hover:bg-slate-700">
              Cancel
            </Button>
            <Button type="submit" disabled={loading || pin.length !== 4} className="bg-amber-600 hover:bg-amber-700 text-white font-semibold">
              {loading ? 'Saving...' : 'Set Customer PIN'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
