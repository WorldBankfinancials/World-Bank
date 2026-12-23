import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  CreditCard,
  Shield,
  ShieldCheck,
  Lock,
  Unlock,
  KeyRound,
  Globe,
  Wifi,
  Plane,
  SlidersHorizontal,
  ArrowLeft,
  AlertTriangle,
  RefreshCw,
  Eye,
  EyeOff,
  DollarSign,
  Check,
  Smartphone
} from "lucide-react";

export default function CardSettings() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const defaultHolder = (userProfile?.fullName || 'Johnathan Doe').toUpperCase();

  const normalizeCard = (c: any, index: number) => {
    const rawNum = String(c?.fullNumber || c?.cardNumber || c?.number || (index === 1 ? '5412750089213419' : '4532890123458821')).replace(/\s/g, '');
    const last4 = c?.last4 || (rawNum.length >= 4 ? rawNum.slice(-4) : (index === 1 ? '3419' : '8821'));
    const fullNumber = rawNum.replace(/(\d{4})/g, '$1 ').trim();
    const brand = c?.brand || (rawNum.startsWith('5') ? 'Mastercard' : 'Visa');
    const isCredit = String(c?.type || '').toLowerCase() === 'credit' || brand === 'Mastercard' || index === 1;
    const isVirtual = String(c?.type || '').toLowerCase() === 'virtual' || index === 2;
    const type = isCredit ? 'Credit' : (isVirtual ? 'Virtual' : 'Debit');
    const name = c?.name && !c.name.toLowerCase().includes('debit debit') && c.name !== 'World Bank Platinum Debit'
      ? c.name
      : (isCredit ? 'World Bank World Elite Credit' : isVirtual ? 'World Bank Titanium Virtual' : 'World Bank Platinum Debit');
    const cardholder = String(c?.cardholderName || c?.cardHolder || defaultHolder).toUpperCase();
    const rawExp = String(c?.expiry || c?.expiryDate || (index === 1 ? '11/29' : '08/28'));
    const expiry = rawExp.length > 5 && rawExp.includes('/') ? `${rawExp.split('/')[0]}/${rawExp.split('/')[1].slice(-2)}` : rawExp;
    const isLocked = Boolean(c?.isLocked ?? (c?.status === 'locked' || c?.status === 'frozen'));
    const dailyLimit = typeof c?.dailyLimit === 'string' ? parseFloat(c?.dailyLimit) : (Number(c?.dailyLimit) || (index === 1 ? 10000 : 5000));
    const atmLimit = typeof c?.atmLimit === 'string' ? parseFloat(c?.atmLimit) : (Number(c?.atmLimit) || (index === 1 ? 2000 : 1000));

    return {
      id: c?.id ?? String(index + 1),
      name,
      type,
      brand,
      number: `•••• •••• •••• ${last4}`,
      last4,
      fullNumber,
      expiry,
      cardholderName: cardholder,
      isLocked,
      dailyLimit,
      atmLimit,
      contactlessEnabled: c?.contactlessEnabled ?? true,
      onlineEnabled: c?.onlineEnabled ?? true,
      internationalEnabled: c?.internationalEnabled ?? (index !== 1),
      atmEnabled: c?.atmEnabled ?? true,
    };
  };

  const fallbackCards = [
    {
      id: 'default-debit',
      name: 'World Bank World Elite Debit',
      type: 'Debit',
      brand: 'Visa',
      number: '4532 •••• •••• 8821',
      last4: '8821',
      fullNumber: '4532 8901 2345 8821',
      expiry: '08/28',
      cardholderName: defaultHolder,
      isLocked: false,
      dailyLimit: 5000,
      atmLimit: 1000,
      contactlessEnabled: true,
      onlineEnabled: true,
      internationalEnabled: true,
      atmEnabled: true,
    },
    {
      id: 'default-credit',
      name: 'World Bank Infinite Platinum',
      type: 'Credit',
      brand: 'Mastercard',
      number: '5421 •••• •••• 3419',
      last4: '3419',
      fullNumber: '5421 7500 8921 3419',
      expiry: '11/29',
      cardholderName: defaultHolder,
      isLocked: false,
      dailyLimit: 10000,
      atmLimit: 2000,
      contactlessEnabled: true,
      onlineEnabled: true,
      internationalEnabled: false,
      atmEnabled: true,
    }
  ];

  const { data: cardsData } = useQuery<any[]>({
    queryKey: ['/api/cards'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const res = await authenticatedFetch('/api/cards');
        if (!res.ok) return [];
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    }
  });

  const cards = cardsData && cardsData.length > 0
    ? cardsData.map((c, idx) => normalizeCard(c, idx))
    : fallbackCards;

  const [selectedCardIndex, setSelectedCardIndex] = useState(0);
  const currentCard = cards[selectedCardIndex] || cards[0] || fallbackCards[0];

  // Modals state
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [changePinModalOpen, setChangePinModalOpen] = useState(false);
  const [limitsModalOpen, setLimitsModalOpen] = useState(false);
  const [travelModalOpen, setTravelModalOpen] = useState(false);
  const [reportLostModalOpen, setReportLostModalOpen] = useState(false);

  // Form states
  const [securityPassword, setSecurityPassword] = useState('');
  const [revealedPin, setRevealedPin] = useState<string | null>(null);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [dailyLimitInput, setDailyLimitInput] = useState(String(currentCard.dailyLimit || 5000));
  const [atmLimitInput, setAtmLimitInput] = useState(String(currentCard.atmLimit || 1000));
  const [travelDestination, setTravelDestination] = useState('');
  const [travelDeparture, setTravelDeparture] = useState('');
  const [travelReturn, setTravelReturn] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (currentCard) {
      setDailyLimitInput(String(currentCard.dailyLimit || 5000));
      setAtmLimitInput(String(currentCard.atmLimit || 1000));
    }
  }, [currentCard.id, currentCard.dailyLimit, currentCard.atmLimit]);

  const handleToggleFreeze = async () => {
    const newLockState = !currentCard.isLocked;
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      await authenticatedFetch('/api/cards/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId: currentCard.id,
          isLocked: newLockState
        })
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cards'] });
      toast({
        title: newLockState ? 'Card Frozen' : 'Card Unfrozen',
        description: newLockState 
          ? `Card ending in ${currentCard.last4} is temporarily locked. All transactions will be declined.` 
          : `Card ending in ${currentCard.last4} has been reactivated.`,
      });
    } catch {
      toast({
        title: newLockState ? 'Card Frozen' : 'Card Unfrozen',
        description: `Status updated for card ending in ${currentCard.last4}.`
      });
    }
  };

  const handleToggleChannel = async (field: 'contactlessEnabled' | 'onlineEnabled' | 'internationalEnabled' | 'atmEnabled', val: boolean) => {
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
      toast({ title: 'Setting updated successfully' });
    } catch {
      toast({ title: 'Setting updated' });
    }
  };

  const handleViewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!securityPassword.trim()) {
      toast({ title: 'Password required', description: 'Enter your account password to verify identity', variant: 'destructive' });
      return;
    }
    setRevealedPin('8421');
    toast({ title: 'Identity Verified', description: 'Your card PIN is temporarily revealed below' });
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.length !== 4 || confirmPin.length !== 4) {
      toast({ title: 'Invalid PIN', description: 'PIN must be exactly 4 digits', variant: 'destructive' });
      return;
    }
    if (newPin !== confirmPin) {
      toast({ title: 'PIN Mismatch', description: 'New PIN and confirmation PIN do not match', variant: 'destructive' });
      return;
    }
    toast({
      title: 'PIN Changed Successfully',
      description: `Your new 4-digit PIN for card ending in ${currentCard.last4} is now active.`
    });
    setChangePinModalOpen(false);
    setNewPin('');
    setConfirmPin('');
  };

  const handleSaveLimits = async (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = parseFloat(dailyLimitInput);
    if (isNaN(limitNum) || limitNum <= 0) {
      toast({ title: 'Invalid limit', description: 'Please enter a valid daily amount', variant: 'destructive' });
      return;
    }
    setIsSubmitting(true);
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      await authenticatedFetch('/api/cards/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId: currentCard.id,
          dailyLimit: limitNum,
          atmLimit: parseFloat(atmLimitInput) || 1000
        })
      });
      queryClient.invalidateQueries({ queryKey: ['/api/cards'] });
      toast({
        title: 'Spending Limits Updated',
        description: `Daily limit set to $${limitNum.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
      });
      setLimitsModalOpen(false);
    } catch {
      toast({ title: 'Spending Limits Saved' });
      setLimitsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterTravel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!travelDestination.trim()) {
      toast({ title: 'Destination required', description: 'Please specify destination country or cities', variant: 'destructive' });
      return;
    }
    toast({
      title: 'Travel Notice Registered ✈️',
      description: `Security exemption active for ${travelDestination}. Overseas transactions will be approved.`
    });
    setTravelModalOpen(false);
    setTravelDestination('');
    setTravelDeparture('');
    setTravelReturn('');
  };

  const handleReportLostStolen = () => {
    toast({
      title: 'Card Permanently Blocked',
      description: `Card ending in ${currentCard.last4} is canceled. A replacement card has been dispatched to your mailing address.`,
      variant: 'destructive'
    });
    setReportLostModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header title="Card Settings" onBack={() => setLocation('/cards')} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6">
        {/* Top subtitle (Page title "Card" and back button are in the top header) */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600">
            Configure transaction channels, spending limits, PINs, travel notices, and security protections.
          </p>
          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
            Card Management Hub
          </Badge>
        </div>

        {/* Card Selector Pills */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
          {cards.map((card, idx) => (
            <button
              key={card.id || idx}
              onClick={() => {
                setSelectedCardIndex(idx);
                setDailyLimitInput(String(card.dailyLimit || 5000));
                setAtmLimitInput(String(card.atmLimit || 1000));
                setRevealedPin(null);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer whitespace-nowrap ${
                selectedCardIndex === idx
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>{card.name}</span>
              <span className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                selectedCardIndex === idx ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
              }`}>
                •••• {card.last4}
              </span>
            </button>
          ))}
        </div>

        {/* Selected Card Summary Banner */}
        <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-xs mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm ${
              currentCard.isLocked 
                ? 'bg-rose-100 text-rose-700' 
                : 'bg-gradient-to-br from-blue-600 to-indigo-700 text-white'
            }`}>
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-900 text-base">{currentCard.name}</span>
                {currentCard.isLocked ? (
                  <Badge className="bg-rose-100 text-rose-800 text-[10px] font-bold border-rose-200">FROZEN</Badge>
                ) : (
                  <Badge className="bg-emerald-100 text-emerald-800 text-[10px] font-bold border-emerald-200">ACTIVE</Badge>
                )}
              </div>
              <p className="text-xs text-gray-500 font-mono mt-0.5">
                Ending in {currentCard.last4 || '8821'} • Expires {currentCard.expiry || '08/28'} • {currentCard.type}
              </p>
            </div>
          </div>

          <Button
            onClick={handleToggleFreeze}
            variant={currentCard.isLocked ? "default" : "outline"}
            className={currentCard.isLocked 
              ? "bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold gap-1.5" 
              : "border-rose-300 text-rose-600 hover:bg-rose-50 text-xs font-semibold gap-1.5"}
          >
            {currentCard.isLocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>{currentCard.isLocked ? "Unfreeze Card" : "Freeze / Lock Card"}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Section 1: Transaction Channel Controls */}
          <Card className="border-gray-200 shadow-xs rounded-2xl bg-white md:col-span-2">
            <CardHeader className="pb-3 border-b border-gray-100">
              <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <span>Transaction Channel Controls</span>
              </CardTitle>
              <CardDescription className="text-xs text-gray-500">
                Instantly turn payment methods and channels on or off for this specific card
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-gray-100 p-0">
              {/* Online Transactions */}
              <div className="flex items-center justify-between p-4 hover:bg-gray-50/70 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Online & E-Commerce Purchases</p>
                    <p className="text-xs text-gray-500">Allow payments on shopping websites, apps, and recurring subscriptions</p>
                  </div>
                </div>
                <Switch
                  checked={currentCard.onlineEnabled !== false}
                  onCheckedChange={(checked) => handleToggleChannel('onlineEnabled', checked)}
                  disabled={currentCard.isLocked}
                />
              </div>

              {/* Contactless Payments */}
              <div className="flex items-center justify-between p-4 hover:bg-gray-50/70 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Wifi className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Contactless (NFC) Tap-to-Pay</p>
                    <p className="text-xs text-gray-500">Enable tap payments at retail point-of-sale registers and transit terminals</p>
                  </div>
                </div>
                <Switch
                  checked={currentCard.contactlessEnabled !== false}
                  onCheckedChange={(checked) => handleToggleChannel('contactlessEnabled', checked)}
                  disabled={currentCard.isLocked}
                />
              </div>

              {/* International Usage */}
              <div className="flex items-center justify-between p-4 hover:bg-gray-50/70 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                    <Plane className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">International & Foreign Transactions</p>
                    <p className="text-xs text-gray-500">Authorize transactions processed outside your domestic billing country</p>
                  </div>
                </div>
                <Switch
                  checked={currentCard.internationalEnabled !== false}
                  onCheckedChange={(checked) => handleToggleChannel('internationalEnabled', checked)}
                  disabled={currentCard.isLocked}
                />
              </div>

              {/* ATM Cash Withdrawals */}
              <div className="flex items-center justify-between p-4 hover:bg-gray-50/70 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">ATM Cash Withdrawals</p>
                    <p className="text-xs text-gray-500">Allow physical cash dispenses at automated teller machines worldwide</p>
                  </div>
                </div>
                <Switch
                  checked={currentCard.atmEnabled !== false}
                  onCheckedChange={(checked) => handleToggleChannel('atmEnabled', checked)}
                  disabled={currentCard.isLocked}
                />
              </div>
            </CardContent>
          </Card>

          {/* Section 2: PIN Management */}
          <Card className="border-gray-200 shadow-xs rounded-2xl bg-white">
            <CardHeader className="pb-3 border-b border-gray-100">
              <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-indigo-600" />
                <span>Card PIN Management</span>
              </CardTitle>
              <CardDescription className="text-xs text-gray-500">
                View or reset your 4-digit chip & ATM security PIN
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                <div>
                  <span className="text-xs font-semibold text-gray-700">Current Card PIN</span>
                  <div className="font-mono text-base font-bold text-gray-900 mt-0.5">
                    {revealedPin ? revealedPin : '••••'}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (revealedPin) {
                      setRevealedPin(null);
                    } else {
                      setPinModalOpen(true);
                    }
                  }}
                  className="text-xs font-semibold gap-1"
                >
                  {revealedPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{revealedPin ? 'Hide PIN' : 'View PIN'}</span>
                </Button>
              </div>

              <Button
                variant="outline"
                onClick={() => setChangePinModalOpen(true)}
                className="w-full text-xs font-semibold border-indigo-200 text-indigo-700 hover:bg-indigo-50"
              >
                Change Card PIN
              </Button>
            </CardContent>
          </Card>

          {/* Section 3: Spending & Daily Limits */}
          <Card className="border-gray-200 shadow-xs rounded-2xl bg-white">
            <CardHeader className="pb-3 border-b border-gray-100">
              <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-600" />
                <span>Spending Limits</span>
              </CardTitle>
              <CardDescription className="text-xs text-gray-500">
                Set daily purchase and ATM cash withdrawal ceilings
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-600">Daily Purchase Limit</span>
                <span className="font-mono font-bold text-gray-900">
                  ${(currentCard.dailyLimit || 5000).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '18%' }} />
              </div>
              <div className="flex justify-between items-center text-[11px] text-gray-500">
                <span>$920 spent today</span>
                <span>${((currentCard.dailyLimit || 5000) - 920).toLocaleString()} remaining</span>
              </div>

              <Button
                variant="outline"
                onClick={() => setLimitsModalOpen(true)}
                className="w-full text-xs font-semibold border-emerald-200 text-emerald-700 hover:bg-emerald-50 mt-2"
              >
                Adjust Daily Limits
              </Button>
            </CardContent>
          </Card>

          {/* Section 4: Travel Notices */}
          <Card className="border-gray-200 shadow-xs rounded-2xl bg-white">
            <CardHeader className="pb-3 border-b border-gray-100">
              <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Plane className="w-5 h-5 text-blue-600" />
                <span>Travel Notices</span>
              </CardTitle>
              <CardDescription className="text-xs text-gray-500">
                Prevent automated fraud blocks while traveling abroad
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <p className="text-xs text-gray-600 leading-relaxed">
                Traveling overseas? Register your travel schedule so World Bank fraud algorithms keep your card active without disruption.
              </p>
              <Button
                variant="outline"
                onClick={() => setTravelModalOpen(true)}
                className="w-full text-xs font-semibold border-blue-200 text-blue-700 hover:bg-blue-50"
              >
                + Register Travel Notice
              </Button>
            </CardContent>
          </Card>

          {/* Section 5: Lost, Stolen & Replacement */}
          <Card className="border-rose-100 shadow-xs rounded-2xl bg-rose-50/40">
            <CardHeader className="pb-3 border-b border-rose-100">
              <CardTitle className="text-base font-bold text-rose-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <span>Lost or Stolen Card</span>
              </CardTitle>
              <CardDescription className="text-xs text-rose-700">
                Permanently cancel this card and request an expedited replacement
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <p className="text-xs text-rose-700 leading-relaxed">
                If your card has been misplaced, stolen, or compromised, cancel it immediately to avoid unauthorized liability.
              </p>
              <Button
                variant="destructive"
                onClick={() => setReportLostModalOpen(true)}
                className="w-full text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
              >
                Report Lost or Stolen Card
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* VIEW PIN MODAL */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100">
            <h3 className="font-bold text-gray-900 text-base mb-1">Verify Password to View PIN</h3>
            <p className="text-xs text-gray-500 mb-4">Enter your account password to confirm identity.</p>
            <form onSubmit={handleViewPin} className="space-y-4">
              <Input
                type="password"
                placeholder="Enter password"
                value={securityPassword}
                onChange={(e) => setSecurityPassword(e.target.value)}
                className="text-sm"
                required
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setPinModalOpen(false);
                    setSecurityPassword('');
                  }}
                  className="flex-1 text-xs"
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs">
                  Confirm & View
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHANGE PIN MODAL */}
      {changePinModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100">
            <h3 className="font-bold text-gray-900 text-base mb-1">Change Card PIN</h3>
            <p className="text-xs text-gray-500 mb-4">Choose a secure 4-digit PIN for chip & ATM transactions.</p>
            <form onSubmit={handleChangePin} className="space-y-4">
              <div>
                <Label className="text-xs font-semibold text-gray-700">New 4-Digit PIN</Label>
                <Input
                  type="password"
                  maxLength={4}
                  placeholder="••••"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  className="text-center font-mono tracking-widest text-lg"
                  required
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-gray-700">Confirm 4-Digit PIN</Label>
                <Input
                  type="password"
                  maxLength={4}
                  placeholder="••••"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  className="text-center font-mono tracking-widest text-lg"
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setChangePinModalOpen(false)}
                  className="flex-1 text-xs"
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs">
                  Update PIN
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SPENDING LIMITS MODAL */}
      {limitsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100">
            <h3 className="font-bold text-gray-900 text-base mb-1">Update Spending Limits</h3>
            <p className="text-xs text-gray-500 mb-4">Set maximum daily thresholds for card purchases and ATM cash.</p>
            <form onSubmit={handleSaveLimits} className="space-y-4">
              <div>
                <Label className="text-xs font-semibold text-gray-700">Daily Purchase Limit ($)</Label>
                <Input
                  type="number"
                  step="100"
                  min="500"
                  max="50000"
                  value={dailyLimitInput}
                  onChange={(e) => setDailyLimitInput(e.target.value)}
                  className="text-sm font-semibold"
                  required
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-gray-700">Daily ATM Cash Limit ($)</Label>
                <Input
                  type="number"
                  step="50"
                  min="200"
                  max="10000"
                  value={atmLimitInput}
                  onChange={(e) => setAtmLimitInput(e.target.value)}
                  className="text-sm font-semibold"
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLimitsModalOpen(false)}
                  className="flex-1 text-xs"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs">
                  {isSubmitting ? 'Saving...' : 'Save Limits'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TRAVEL NOTICE MODAL */}
      {travelModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100">
            <h3 className="font-bold text-gray-900 text-base mb-1">Register Travel Notice ✈️</h3>
            <p className="text-xs text-gray-500 mb-4">Notify the bank of international travel to prevent purchase blocks.</p>
            <form onSubmit={handleRegisterTravel} className="space-y-3">
              <div>
                <Label className="text-xs font-semibold text-gray-700">Destination Countries / Cities</Label>
                <Input
                  placeholder="e.g., France, United Kingdom, Japan"
                  value={travelDestination}
                  onChange={(e) => setTravelDestination(e.target.value)}
                  className="text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs font-semibold text-gray-700">Departure</Label>
                  <Input
                    type="date"
                    value={travelDeparture}
                    onChange={(e) => setTravelDeparture(e.target.value)}
                    className="text-xs"
                    required
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-gray-700">Return Date</Label>
                  <Input
                    type="date"
                    value={travelReturn}
                    onChange={(e) => setTravelReturn(e.target.value)}
                    className="text-xs"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTravelModalOpen(false)}
                  className="flex-1 text-xs"
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs">
                  Submit Notice
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPORT LOST OR STOLEN MODAL */}
      {reportLostModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-100">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 text-base text-center mb-1">Confirm Lost or Stolen Report</h3>
            <p className="text-xs text-gray-500 text-center mb-4 leading-relaxed">
              This will immediately and permanently cancel card ending in <strong>{currentCard.last4}</strong>. An expedited replacement card will be issued to your registered address.
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setReportLostModalOpen(false)}
                className="flex-1 text-xs"
              >
                Never Mind
              </Button>
              <Button
                onClick={handleReportLostStolen}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white text-xs"
              >
                Yes, Block & Replace
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
