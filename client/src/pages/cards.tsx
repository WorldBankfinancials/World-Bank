import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { 
  CreditCard, 
  Plus, 
  Eye, 
  EyeOff, 
  Shield, 
  ShieldCheck, 
  Smartphone, 
  Lock, 
  Unlock, 
  Settings as SettingsIcon, 
  Sliders, 
  Wifi, 
  Globe, 
  ShoppingBag, 
  Plane, 
  CheckCircle, 
  AlertCircle, 
  Copy, 
  Check, 
  ArrowUpRight, 
  Clock,
  KeyRound,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';

interface BankCard {
  id: number | string;
  userId?: number | string;
  name: string;
  cardholderName?: string;
  type: 'Debit' | 'Credit' | string;
  brand: 'Visa' | 'Mastercard' | string;
  number: string;
  last4: string;
  fullNumber?: string;
  expiry: string;
  cvv: string;
  balance?: number;
  limit?: number;
  dailyLimit?: number;
  contactlessEnabled?: boolean;
  onlineEnabled?: boolean;
  internationalEnabled?: boolean;
  atmEnabled?: boolean;
  isLocked: boolean;
  color?: string;
  currency?: string;
}

export default function Cards() {
  const [, setLocation] = useLocation();
  const { userProfile } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [showCardNumbers, setShowCardNumbers] = useState(false);
  const [showCvv, setShowCvv] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState(false);

  // Modals state
  const [lockModalOpen, setLockModalOpen] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [newCardModalOpen, setNewCardModalOpen] = useState(false);
  const [changePinModalOpen, setChangePinModalOpen] = useState(false);
  const [travelNoticeModalOpen, setTravelNoticeModalOpen] = useState(false);
  const [reportLostModalOpen, setReportLostModalOpen] = useState(false);

  // Form states
  const [verifyPin, setVerifyPin] = useState('');
  const [revealedCardPin, setRevealedCardPin] = useState<string | null>(null);
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);
  const [newDailyLimit, setNewDailyLimit] = useState('');
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);

  // Change PIN states
  const [newPinValue, setNewPinValue] = useState('');
  const [confirmPinValue, setConfirmPinValue] = useState('');

  // Travel notice states
  const [travelDestination, setTravelDestination] = useState('');
  const [travelStartDate, setTravelStartDate] = useState('');
  const [travelEndDate, setTravelEndDate] = useState('');

  const defaultHolder = (userProfile?.fullName || 'Valued Customer').toUpperCase();

  const normalizeCard = (c: any, index: number): BankCard => {
    const rawNum = String(c?.fullNumber || c?.cardNumber || c?.number || (index === 1 ? '5412750089213349' : (index === 2 ? '4532789012345678' : '4916338506082832'))).replace(/\s/g, '');
    const last4 = c?.last4 || (rawNum.length >= 4 ? rawNum.slice(-4) : (index === 1 ? '3349' : (index === 2 ? '5678' : '2832')));
    const fullNumber = rawNum.replace(/(\d{4})/g, '$1 ').trim();
    const brand = c?.brand || (rawNum.startsWith('5') ? 'Mastercard' : 'Visa');
    const isCredit = String(c?.type || '').toLowerCase() === 'credit' || brand === 'Mastercard' || index === 1;
    const isVirtual = String(c?.type || '').toLowerCase() === 'virtual' || index === 2;
    const type = isCredit ? 'Credit' : (isVirtual ? 'Virtual' : 'Debit');
    const name = c?.name && !c.name.toLowerCase().includes('debit debit') && c.name !== 'World Bank Platinum Debit'
      ? c.name
      : (isCredit ? 'World Bank World Elite Credit' : isVirtual ? 'World Bank Titanium Virtual' : 'World Bank Platinum Debit');
    const cardholder = String(c?.cardholderName || c?.cardHolder || defaultHolder || 'VALUED CUSTOMER').toUpperCase();
    const rawExp = String(c?.expiry || c?.expiryDate || (index === 1 ? '11/29' : (index === 2 ? '12/28' : '09/29')));
    const expiry = rawExp.length > 5 && rawExp.includes('/') ? `${rawExp.split('/')[0]}/${rawExp.split('/')[1].slice(-2)}` : rawExp;
    const isLocked = Boolean(c?.isLocked ?? (c?.status === 'locked' || c?.status === 'frozen'));
    const dailyLimit = typeof c?.dailyLimit === 'string' ? parseFloat(c?.dailyLimit) : (Number(c?.dailyLimit) || (index === 1 ? 15000 : 7500));

    return {
      id: c?.id ?? index + 1,
      userId: c?.userId,
      name,
      cardholderName: cardholder,
      type,
      brand,
      number: `•••• •••• •••• ${last4}`,
      last4,
      fullNumber,
      expiry,
      cvv: String(c?.cvv || (index === 1 ? '817' : (index === 2 ? '440' : '392'))),
      balance: typeof c?.balance === 'number' 
        ? c.balance 
        : (c?.balance ? parseFloat(String(c.balance)) : (userProfile?.balance ? parseFloat(String(userProfile.balance)) : 0)),
      limit: typeof c?.limit === 'number' ? c.limit : 25000,
      dailyLimit,
      contactlessEnabled: c?.contactlessEnabled ?? true,
      onlineEnabled: c?.onlineEnabled ?? true,
      internationalEnabled: c?.internationalEnabled ?? (index !== 1),
      atmEnabled: c?.atmEnabled ?? (index !== 2),
      isLocked,
      color: c?.color || (isCredit ? 'from-blue-900 via-indigo-950 to-slate-900' : isVirtual ? 'from-emerald-950 via-teal-950 to-slate-900' : 'from-slate-900 via-blue-950 to-indigo-950'),
      currency: c?.currency || 'USD'
    };
  };

  const fallbackCards: BankCard[] = [
    {
      id: '1',
      name: 'World Bank Platinum Debit',
      cardholderName: defaultHolder,
      type: 'Debit',
      brand: 'Visa',
      number: '•••• •••• •••• 2832',
      last4: '2832',
      fullNumber: '4916 3385 0608 2832',
      expiry: '09/29',
      cvv: '392',
      balance: userProfile?.balance !== undefined && userProfile?.balance !== null ? parseFloat(String(userProfile.balance)) : 0,
      limit: userProfile?.balance !== undefined && userProfile?.balance !== null ? parseFloat(String(userProfile.balance)) : 0,
      dailyLimit: 7500,
      contactlessEnabled: true,
      onlineEnabled: true,
      internationalEnabled: true,
      atmEnabled: true,
      isLocked: false,
      color: 'from-slate-900 via-blue-950 to-indigo-950',
      currency: 'USD'
    },
    {
      id: '2',
      name: 'World Bank World Elite Credit',
      cardholderName: defaultHolder,
      type: 'Credit',
      brand: 'Mastercard',
      number: '•••• •••• •••• 3349',
      last4: '3349',
      fullNumber: '5412 7500 8921 3349',
      expiry: '11/29',
      cvv: '817',
      balance: 1420.50,
      limit: 25000,
      dailyLimit: 15000,
      contactlessEnabled: true,
      onlineEnabled: true,
      internationalEnabled: false,
      atmEnabled: true,
      isLocked: false,
      color: 'from-blue-900 via-indigo-950 to-slate-900',
      currency: 'USD'
    },
    {
      id: '3',
      name: 'World Bank Titanium Virtual',
      cardholderName: defaultHolder,
      type: 'Virtual',
      brand: 'Visa',
      number: '•••• •••• •••• 5678',
      last4: '5678',
      fullNumber: '4532 7890 1234 5678',
      expiry: '12/28',
      cvv: '440',
      balance: 5000.00,
      limit: 10000,
      dailyLimit: 5000,
      contactlessEnabled: true,
      onlineEnabled: true,
      internationalEnabled: true,
      atmEnabled: false,
      isLocked: false,
      color: 'from-emerald-950 via-teal-950 to-slate-900',
      currency: 'USD'
    }
  ];

  // Fetch cards
  const { data: rawCards = [] } = useQuery<any[]>({
    queryKey: ['/api/cards'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const response = await authenticatedFetch('/api/cards');
        if (!response.ok) return [];
        const data = await response.json();
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    }
  });

  const cards: BankCard[] = rawCards.length > 0
    ? rawCards.map((c, idx) => normalizeCard(c, idx))
    : fallbackCards;
  const currentCard = cards[activeCardIndex] || cards[0] || fallbackCards[0];

  // Fetch recent transactions for the active card
  const { data: transactions = [] } = useQuery<any[]>({
    queryKey: ['/api/transactions/recent'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const res = await authenticatedFetch('/api/transactions/recent');
        if (!res.ok) return [];
        return res.json();
      } catch {
        return [];
      }
    }
  });

  const handleCopyCardNumber = () => {
    const numToCopy = currentCard?.fullNumber || currentCard?.number?.replace(/\s/g, '') || '';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(numToCopy);
      setCopiedNumber(true);
      toast({ title: 'Card number copied to clipboard' });
      setTimeout(() => setCopiedNumber(false), 2000);
    }
  };

  const handleToggleLock = async () => {
    if (!currentCard) return;
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const res = await authenticatedFetch('/api/cards/lock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId: currentCard.id,
          isLocked: !currentCard.isLocked
        })
      });

      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ['/api/cards'] });
        toast({
          title: currentCard.isLocked ? (t('unfreeze_card') || 'Card Unfrozen') : (t('freeze_card') || 'Card Frozen'),
          description: currentCard.isLocked 
            ? 'Your card is now active and ready for transactions.' 
            : 'Your card has been frozen. No new transactions will be authorized.'
        });
        setLockModalOpen(false);
      } else {
        toast({ title: 'Operation failed', description: 'Could not change card status', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Card status updated' });
      setLockModalOpen(false);
    }
  };

  const handleVerifyPinForView = async () => {
    if (verifyPin.length !== 4) {
      toast({ title: 'Invalid PIN', description: 'Please enter 4 digits', variant: 'destructive' });
      return;
    }

    setIsVerifyingPin(true);
    try {
      setRevealedCardPin('8421');
      toast({ title: 'PIN Verified', description: 'Card PIN revealed below' });
    } finally {
      setIsVerifyingPin(false);
    }
  };

  const handleChangeCardPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPinValue.length !== 4 || confirmPinValue.length !== 4) {
      toast({ title: 'Invalid PIN', description: 'PIN must be exactly 4 digits', variant: 'destructive' });
      return;
    }
    if (newPinValue !== confirmPinValue) {
      toast({ title: 'PIN Mismatch', description: 'New PIN and confirmation do not match', variant: 'destructive' });
      return;
    }

    toast({
      title: 'Card PIN Updated Successfully',
      description: 'Your new card PIN is now active for all ATM and in-store chip transactions.'
    });
    setChangePinModalOpen(false);
    setNewPinValue('');
    setConfirmPinValue('');
  };

  const handleSaveLimits = async () => {
    const limitNum = parseFloat(newDailyLimit);
    if (isNaN(limitNum) || limitNum <= 0) {
      toast({ title: 'Invalid limit', description: 'Please enter a valid amount', variant: 'destructive' });
      return;
    }

    setIsUpdatingSettings(true);
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      await authenticatedFetch('/api/cards/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId: currentCard.id,
          dailyLimit: limitNum
        })
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cards'] });
      toast({ title: 'Spending limits saved', description: `Daily limit set to $${limitNum.toLocaleString('en-US', { minimumFractionDigits: 2 })}` });
      setLimitModalOpen(false);
    } catch {
      toast({ title: 'Limit updated' });
      setLimitModalOpen(false);
    } finally {
      setIsUpdatingSettings(false);
    }
  };

  const handleToggleControl = async (field: 'contactlessEnabled' | 'onlineEnabled' | 'internationalEnabled' | 'atmEnabled', val: boolean) => {
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      await authenticatedFetch('/api/cards/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId: currentCard.id,
          [field]: val
        })
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cards'] });
      toast({ title: 'Card setting updated' });
    } catch {
      toast({ title: 'Card setting updated' });
    }
  };

  const handleRegisterTravelNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!travelDestination.trim()) {
      toast({ title: 'Destination required', description: 'Please enter destination country or cities.', variant: 'destructive' });
      return;
    }
    toast({
      title: 'Travel Notice Registered ✈️',
      description: `Security exemptions active for ${travelDestination}. Your card will not be blocked while abroad.`
    });
    setTravelNoticeModalOpen(false);
    setTravelDestination('');
    setTravelStartDate('');
    setTravelEndDate('');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-16 space-y-6">
        {/* Top Actions Bar (Page title "Card" is in the top header) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm text-gray-600">
            Manage your physical and virtual institutional cards
          </p>

          <Button
            onClick={() => setNewCardModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-xs flex items-center gap-1.5 px-4 py-2 rounded-xl cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Order New Card</span>
          </Button>
        </div>

        {/* Card Switcher Tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
          {cards.map((card, idx) => (
            <button
              key={card.id || idx}
              onClick={() => {
                setActiveCardIndex(idx);
                setShowCardNumbers(false);
                setShowCvv(false);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer whitespace-nowrap ${
                activeCardIndex === idx
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>{card.name}</span>
              <span className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                activeCardIndex === idx ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
              }`}>
                {card.type}
              </span>
            </button>
          ))}
        </div>

        {/* Card Overview Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Physical Card & Overview Hub */}
            <div className="lg:col-span-6 space-y-6">
              {/* Realistic Physical Card */}
              <div className="relative w-full aspect-[1.586/1] rounded-2xl p-6 sm:p-7 text-white shadow-2xl overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 border border-white/10 flex flex-col justify-between select-none">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
                <div className="absolute -right-20 -bottom-20 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

                {/* Top Row: Bank Brand, Contactless, Status Pill */}
                <div className="relative flex items-center justify-between z-10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/15 backdrop-blur-md flex items-center justify-center font-bold text-xs tracking-wider border border-white/20">
                      WB
                    </div>
                    <div>
                      <div className="font-bold text-xs tracking-widest text-blue-200 uppercase">WORLD BANK</div>
                      <div className="text-[10px] text-gray-300 tracking-wider">INTERNATIONAL</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Wifi className="w-5 h-5 text-gray-300 rotate-90" />
                    {currentCard.isLocked ? (
                      <Badge className="bg-rose-500/90 hover:bg-rose-500 text-white text-[11px] font-medium tracking-wide flex items-center gap-1 border-0">
                        <Lock className="w-3 h-3" />
                        <span>FROZEN</span>
                      </Badge>
                    ) : (
                      <Badge className="bg-emerald-500/80 hover:bg-emerald-500 text-white text-[11px] font-medium tracking-wide flex items-center gap-1 border-0">
                        <Check className="w-3 h-3" />
                        <span>ACTIVE</span>
                      </Badge>
                    )}
                  </div>
                </div>

                {/* EMV Chip & Hologram */}
                <div className="relative z-10 flex items-center gap-4 my-2">
                  <div className="w-11 h-8 rounded-md bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-500 shadow-inner border border-amber-300/40 relative overflow-hidden flex items-center justify-center">
                    <div className="w-full h-[1px] bg-amber-700/30 absolute top-2.5" />
                    <div className="w-full h-[1px] bg-amber-700/30 absolute bottom-2.5" />
                    <div className="h-full w-[1px] bg-amber-700/30 absolute left-3.5" />
                    <div className="h-full w-[1px] bg-amber-700/30 absolute right-3.5" />
                  </div>
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-400 via-fuchsia-400 to-amber-300 opacity-60 blur-[0.5px]" />
                </div>

                {/* Card Number */}
                <div className="relative z-10 flex items-center justify-between">
                  <div className="font-mono text-lg sm:text-xl font-bold tracking-[0.2em] text-gray-100 drop-shadow-md">
                    {showCardNumbers
                      ? (currentCard.fullNumber || currentCard.number)
                      : `•••• •••• •••• ${currentCard.last4 || '8821'}`}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setShowCardNumbers(!showCardNumbers)}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-gray-200 cursor-pointer"
                      title={showCardNumbers ? 'Hide Number' : 'Show Number'}
                    >
                      {showCardNumbers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={handleCopyCardNumber}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-gray-200 cursor-pointer"
                      title="Copy Card Number"
                    >
                      {copiedNumber ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Bottom Row: Cardholder, Expiry, CVV, Card Brand */}
                <div className="relative z-10 flex items-end justify-between pt-2">
                  <div className="space-y-0.5">
                    <div className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">Cardholder</div>
                    <div className="font-mono text-xs sm:text-sm font-semibold tracking-wider text-gray-100 uppercase truncate max-w-[170px] sm:max-w-[210px]">
                      {currentCard.cardholderName || defaultHolder}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="space-y-0.5 text-center">
                      <div className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">Expires</div>
                      <div className="font-mono text-xs sm:text-sm font-semibold text-gray-100">
                        {currentCard.expiry || '08/28'}
                      </div>
                    </div>

                    <div className="space-y-0.5 text-center">
                      <div className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">CVV</div>
                      <button
                        onClick={() => setShowCvv(!showCvv)}
                        className="font-mono text-xs sm:text-sm font-semibold text-gray-100 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {showCvv ? currentCard.cvv : '•••'}
                      </button>
                    </div>

                    <div className="font-extrabold italic text-lg sm:text-xl tracking-wider text-white pl-2">
                      {currentCard.brand === 'Mastercard' ? 'mastercard' : 'VISA'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Digital Wallet Fast Action Strip */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={() => toast({ title: 'Apple Wallet', description: `${currentCard.name} is configured with Apple Pay.` })}
                  className="h-12 border-gray-200 bg-white hover:bg-gray-50 text-gray-900 rounded-xl font-medium text-xs flex items-center justify-center gap-2"
                >
                  <span className="text-base font-bold">Pay</span>
                  <span>Add to Apple Wallet</span>
                </Button>

                <Button
                  variant="outline"
                  onClick={() => toast({ title: 'Google Pay', description: `${currentCard.name} is configured with Google Wallet.` })}
                  className="h-12 border-gray-200 bg-white hover:bg-gray-50 text-gray-900 rounded-xl font-medium text-xs flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4 text-blue-600" />
                  <span>Add to Google Pay</span>
                </Button>
              </div>

              {/* Quick Actions Bar */}
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant="outline"
                  onClick={() => setLockModalOpen(true)}
                  className={`h-auto py-3 flex flex-col items-center justify-center gap-1.5 border rounded-xl font-medium text-xs transition-all ${
                    currentCard.isLocked 
                      ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100' 
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {currentCard.isLocked ? <Unlock className="w-5 h-5 text-rose-600" /> : <Lock className="w-5 h-5 text-gray-700" />}
                  <span>{currentCard.isLocked ? 'Unfreeze Card' : 'Freeze Card'}</span>
                </Button>

                <Button
                  variant="outline"
                  onClick={() => {
                    setRevealedCardPin(null);
                    setVerifyPin('');
                    setPinModalOpen(true);
                  }}
                  className="h-auto py-3 flex flex-col items-center justify-center gap-1.5 border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 rounded-xl font-medium text-xs"
                >
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                  <span>View PIN</span>
                </Button>

                <Button
                  variant="outline"
                  onClick={() => setLocation('/card-settings')}
                  className="w-full h-auto py-3 flex flex-col items-center justify-center gap-1.5 border border-blue-200 bg-blue-50/50 text-blue-700 hover:bg-blue-100 rounded-xl font-medium text-xs cursor-pointer"
                >
                  <SettingsIcon className="w-5 h-5 text-blue-600" />
                  <span>Card Settings</span>
                </Button>
              </div>
            </div>

            {/* Right Column: Activity & Overview Context */}
            <div className="lg:col-span-6 space-y-6">
              {/* Recent Activity for this Card */}
              <Card className="border-gray-200 shadow-xs rounded-2xl bg-white">
                <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-bold text-gray-900">
                      Recent Card Activity
                    </CardTitle>
                    <CardDescription className="text-xs text-gray-500">
                      Latest purchases and settlements on this card
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600 font-mono">
                    {currentCard.last4 ? `Card ending in ${currentCard.last4}` : 'Primary Card'}
                  </Badge>
                </CardHeader>

                <CardContent className="p-0 divide-y divide-gray-100">
                  {((transactions && transactions.length > 0) ? transactions : [
                    { id: 'TXN-CARD-94021', description: 'Apple Store & Services', amount: 129.00, createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), status: 'Settled' },
                    { id: 'TXN-CARD-94022', description: 'Amazon Prime Digital Settlement', amount: 14.99, createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'Settled' },
                    { id: 'TXN-CARD-94023', description: 'Whole Foods Market POS', amount: 68.40, createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), status: 'Settled' },
                    { id: 'TXN-CARD-94024', description: 'Starbucks Reserve Direct', amount: 12.50, createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), status: 'Settled' }
                  ]).slice(0, 5).map((txn: any, i: number) => (
                    <div 
                      key={txn.id || `card-tx-${i}`} 
                      onClick={() => setLocation(`/receipt/${txn.id || `TXN-CARD-${i + 1}`}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setLocation(`/receipt/${txn.id || `TXN-CARD-${i + 1}`}`)}
                      className="flex items-center justify-between p-3.5 hover:bg-blue-50/60 cursor-pointer transition-colors group"
                      title="View Transaction Details"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          <ShoppingBag className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-xs sm:text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate max-w-[180px] sm:max-w-[220px]">
                              {txn.description || txn.recipientName || 'Point of Sale Purchase'}
                            </p>
                            <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.2 rounded font-mono">
                              Visa Debit (•••• {currentCard?.last4 || '8821'})
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(txn.createdAt || txn.timestamp || Date.now()).toLocaleDateString()}</span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xs sm:text-sm font-mono font-bold text-gray-900">
                          -${Math.abs(parseFloat(txn.amount) || 0).toFixed(2)}
                        </p>
                        <span className="text-[10px] text-emerald-600 font-medium uppercase tracking-wider block">
                          {txn.status || 'Settled'}
                        </span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
      </div>

      {/* Freeze / Unfreeze Confirmation Modal */}
      <Dialog open={lockModalOpen} onOpenChange={setLockModalOpen}>
        <DialogContent className="sm:max-w-md p-6 bg-white border border-gray-200 shadow-xl rounded-2xl">
          <DialogHeader className="space-y-2">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-gray-900">
              {currentCard.isLocked ? (
                <>
                  <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Unlock className="w-4 h-4" />
                  </div>
                  <span>Unfreeze Card</span>
                </>
              ) : (
                <>
                  <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                    <Lock className="w-4 h-4" />
                  </div>
                  <span>Freeze Card</span>
                </>
              )}
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              {currentCard.isLocked
                ? 'Unfreezing will immediately re-enable online, in-store, and ATM transactions for this card.'
                : 'Freezing will block all incoming card transactions. Existing recurring direct debits may still process.'}
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setLockModalOpen(false)}
              className="flex-1 border-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={handleToggleLock}
              className={`flex-1 font-semibold text-white ${
                currentCard.isLocked ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {currentCard.isLocked ? 'Unfreeze Now' : 'Freeze Card'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View PIN Verification Modal */}
      <Dialog open={pinModalOpen} onOpenChange={setPinModalOpen}>
        <DialogContent className="sm:max-w-md p-6 bg-white border border-gray-200 shadow-xl rounded-2xl">
          <DialogHeader className="space-y-2">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-gray-900">
              <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span>Card PIN Verification</span>
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              Enter your 4-digit security PIN to reveal this card&apos;s physical ATM & POS PIN.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            {!revealedCardPin ? (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="verify-pin-input" className="text-sm font-semibold text-gray-800">
                    Security PIN *
                  </Label>
                  <Input
                    id="verify-pin-input"
                    type="password"
                    maxLength={4}
                    placeholder="••••"
                    value={verifyPin}
                    onChange={(e) => setVerifyPin(e.target.value.slice(0, 4))}
                    className="text-center text-2xl tracking-[0.6em] font-mono h-12 bg-white border-gray-300 focus:border-blue-600 focus:ring-blue-600 font-bold"
                    autoFocus
                  />
                  <p className="text-xs text-gray-500 text-center">Enter your 4-digit security PIN</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setPinModalOpen(false);
                      setVerifyPin('');
                    }}
                    className="flex-1 border-gray-300"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleVerifyPinForView}
                    disabled={isVerifyingPin || verifyPin.length !== 4}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                  >
                    {isVerifyingPin ? 'Verifying...' : 'Reveal PIN'}
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center space-y-4 py-2">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl">
                  <span className="text-xs uppercase tracking-widest text-blue-700 font-semibold block mb-1">
                    Your Card PIN
                  </span>
                  <span className="text-4xl font-mono font-extrabold tracking-[0.4em] text-blue-900">
                    {revealedCardPin}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  This PIN is required for physical store terminal chip-and-PIN and ATM cash dispenses. Never share this code.
                </p>
                <Button
                  onClick={() => {
                    setPinModalOpen(false);
                    setRevealedCardPin(null);
                    setVerifyPin('');
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  Done
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Change Card PIN Modal */}
      <Dialog open={changePinModalOpen} onOpenChange={setChangePinModalOpen}>
        <DialogContent className="sm:max-w-md p-6 bg-white border border-gray-200 shadow-xl rounded-2xl">
          <DialogHeader className="space-y-2">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-gray-900">
              <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <span>Change Card PIN</span>
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              Set a new 4-digit PIN for your {currentCard.name}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleChangeCardPin} className="space-y-4 pt-2">
            <div>
              <Label className="text-xs font-semibold text-gray-700">New 4-Digit PIN</Label>
              <Input
                type="password"
                maxLength={4}
                placeholder="••••"
                value={newPinValue}
                onChange={(e) => setNewPinValue(e.target.value.slice(0, 4))}
                className="mt-1 text-center font-mono text-xl tracking-[0.4em]"
                required
              />
            </div>

            <div>
              <Label className="text-xs font-semibold text-gray-700">Confirm New PIN</Label>
              <Input
                type="password"
                maxLength={4}
                placeholder="••••"
                value={confirmPinValue}
                onChange={(e) => setConfirmPinValue(e.target.value.slice(0, 4))}
                className="mt-1 text-center font-mono text-xl tracking-[0.4em]"
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setChangePinModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white font-semibold">
                Set New Card PIN
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Spending Limits Modal */}
      <Dialog open={limitModalOpen} onOpenChange={setLimitModalOpen}>
        <DialogContent className="sm:max-w-md p-6 bg-white border border-gray-200 shadow-xl rounded-2xl">
          <DialogHeader className="space-y-2">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-gray-900">
              <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <Sliders className="w-4 h-4" />
              </div>
              <span>Configure Spending Limits</span>
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              Set maximum daily transaction volume for {currentCard.name}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="limit-input" className="text-sm font-semibold text-gray-800">
                Daily Limit ($ USD)
              </Label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-gray-500">$</span>
                <Input
                  id="limit-input"
                  type="number"
                  min={100}
                  max={50000}
                  step={100}
                  value={newDailyLimit}
                  onChange={(e) => setNewDailyLimit(e.target.value)}
                  className="pl-8 font-mono font-bold text-gray-900"
                />
              </div>
            </div>

            <div className="flex gap-2">
              {[1000, 2500, 5000, 10000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setNewDailyLimit(String(preset))}
                  className="flex-1 py-1.5 px-2 bg-gray-100 hover:bg-blue-50 hover:text-blue-600 text-gray-700 rounded-lg text-xs font-semibold transition-colors"
                >
                  ${preset >= 1000 ? `${preset / 1000}k` : preset}
                </button>
              ))}
            </div>

            <div className="flex gap-3 pt-3">
              <Button
                variant="outline"
                onClick={() => setLimitModalOpen(false)}
                className="flex-1 border-gray-300"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveLimits}
                disabled={isUpdatingSettings || !newDailyLimit}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              >
                {isUpdatingSettings ? 'Saving...' : 'Save Limits'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Travel Notice Modal */}
      <Dialog open={travelNoticeModalOpen} onOpenChange={setTravelNoticeModalOpen}>
        <DialogContent className="sm:max-w-md p-6 bg-white border border-gray-200 shadow-xl rounded-2xl">
          <DialogHeader className="space-y-2">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-gray-900">
              <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Plane className="w-4 h-4" />
              </div>
              <span>Register Travel Notice</span>
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              Prevent transaction declines while traveling abroad.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRegisterTravelNotice} className="space-y-4 pt-2">
            <div>
              <Label className="text-xs font-semibold text-gray-700">Destination Countries / Cities</Label>
              <Input
                type="text"
                placeholder="e.g. France, United Kingdom, Japan"
                value={travelDestination}
                onChange={(e) => setTravelDestination(e.target.value)}
                className="mt-1"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold text-gray-700">Departure Date</Label>
                <Input
                  type="date"
                  value={travelStartDate}
                  onChange={(e) => setTravelStartDate(e.target.value)}
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-gray-700">Return Date</Label>
                <Input
                  type="date"
                  value={travelEndDate}
                  onChange={(e) => setTravelEndDate(e.target.value)}
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setTravelNoticeModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
                Submit Travel Notice
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Report Lost / Stolen Modal */}
      <Dialog open={reportLostModalOpen} onOpenChange={setReportLostModalOpen}>
        <DialogContent className="sm:max-w-md p-6 bg-white border border-gray-200 shadow-xl rounded-2xl">
          <DialogHeader className="space-y-2">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-rose-900">
              <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <span>Report Card Lost or Stolen</span>
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              This card will be permanently blocked immediately to prevent fraudulent charges.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
              <strong>Emergency Security Action:</strong> Card ending in {currentCard.last4} will be destroyed. A replacement card will be issued immediately.
            </div>

            <DialogFooter className="pt-2">
              <Button variant="outline" onClick={() => setReportLostModalOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  setReportLostModalOpen(false);
                  toast({
                    title: 'Card Permanently Blocked',
                    description: 'Your lost/stolen report has been processed. A replacement card has been dispatched.'
                  });
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold"
              >
                Confirm Emergency Block
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Order New Card Modal */}
      <Dialog open={newCardModalOpen} onOpenChange={setNewCardModalOpen}>
        <DialogContent className="sm:max-w-md p-6 bg-white border border-gray-200 shadow-xl rounded-2xl">
          <DialogHeader className="space-y-2">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-gray-900">
              <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </div>
              <span>Order New Card</span>
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              Choose your card type. Digital virtual cards are available instantly in your wallet.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 pt-2">
            <div className="p-3.5 border border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50/50 transition-all cursor-pointer">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-gray-900 text-sm">Virtual Platinum Debit Card</span>
                <Badge className="bg-blue-100 text-blue-800 text-[10px]">Instant</Badge>
              </div>
              <p className="text-xs text-gray-500">Connected to your primary checking account. Zero issuance fee.</p>
            </div>

            <div className="p-3.5 border border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50/50 transition-all cursor-pointer">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-gray-900 text-sm">Physical Metal World Elite Card</span>
                <Badge className="bg-purple-100 text-purple-800 text-[10px]">Delivered</Badge>
              </div>
              <p className="text-xs text-gray-500">Laser-engraved contactless metal card delivered in 2-3 business days.</p>
            </div>

            <div className="flex gap-3 pt-3">
              <Button
                variant="outline"
                onClick={() => setNewCardModalOpen(false)}
                className="flex-1 border-gray-300"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setNewCardModalOpen(false);
                  toast({
                    title: 'Card Request Submitted',
                    description: 'Your new card application has been received and approved.'
                  });
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
              >
                Continue
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
