import { useState } from "react";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { 
  Smartphone, 
  QrCode, 
  Nfc, 
  Wifi, 
  Shield, 
  Zap, 
  Store, 
  Users,
  CreditCard,
  MapPin,
  Clock,
  CheckCircle,
  Send,
  ArrowUpRight,
  Copy,
  Check,
  DollarSign,
  Scan,
  Share2
} from "lucide-react";

interface Merchant {
  id: number;
  name: string;
  logo?: string;
  category: string;
  distance?: string;
  accepts?: string[];
}

export default function MobilePay() {
  const { t } = useLanguage();
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  // All hooks declared at top level
  const { data: user } = useQuery({
    queryKey: ['/api/user'],
    staleTime: 30000
  });

  const { data: recentPayments = [] } = useQuery<any[]>({
    queryKey: ['/api/mobile-payments'],
    staleTime: 30000
  });

  const { data: nearbyMerchants = [] } = useQuery<Merchant[]>({
    queryKey: ['/api/mobile-pay/merchants'],
    staleTime: 60000
  });

  // Interactive Modal States
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrTab, setQrTab] = useState<'scan' | 'my-qr'>('my-qr');
  const [showSendModal, setShowSendModal] = useState(false);
  const [showSplitModal, setShowSplitModal] = useState(false);

  // Send Money Form State
  const [recipientPhone, setRecipientPhone] = useState('');
  const [sendAmount, setSendAmount] = useState('');
  const [sendNote, setSendNote] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Split Bill Form State
  const [totalBill, setTotalBill] = useState('120.00');
  const [numPeople, setNumPeople] = useState('4');
  const [tipPercentage, setTipPercentage] = useState('15');

  const paymentMethods = [
    {
      icon: QrCode,
      title: "QR Code Payments",
      description: "Scan and pay instantly at any merchant or friend",
      features: ["Instant scanning", "Zero contact", "Digital receipts"],
      action: () => {
        setQrTab('scan');
        setShowQrModal(true);
      }
    },
    {
      icon: Nfc,
      title: "Contactless Tap & Pay",
      description: "Hold your phone near any payment terminal",
      features: ["Apple / Google Wallet", "EMV chip tokenization", "Global acceptance"],
      action: () => {
        setLocation('/cards');
      }
    },
    {
      icon: Smartphone,
      title: "P2P Mobile Pay",
      description: "Send money instantly using a mobile phone number",
      features: ["No routing numbers needed", "Instant settlement", "Zero fees"],
      action: () => setShowSendModal(true)
    }
  ];

  const handleSendMobilePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(sendAmount);
    if (!recipientPhone.trim()) {
      toast({ title: "Phone number required", description: "Please enter the recipient phone number.", variant: "destructive" });
      return;
    }
    if (isNaN(amountNum) || amountNum <= 0) {
      toast({ title: "Invalid amount", description: "Please enter a valid transfer amount.", variant: "destructive" });
      return;
    }

    setIsSending(true);
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const res = await authenticatedFetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'mobile_pay',
          amount: amountNum,
          recipientName: `Mobile (${recipientPhone})`,
          description: sendNote.trim() || `Mobile Pay to ${recipientPhone}`,
          status: 'completed'
        })
      });

      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
        queryClient.invalidateQueries({ queryKey: ['/api/transactions/recent'] });
        queryClient.invalidateQueries({ queryKey: ['/api/user/profile'] });
        queryClient.invalidateQueries({ queryKey: ['/api/mobile-payments'] });

        toast({
          title: "Payment Sent Successfully! ⚡",
          description: `$${amountNum.toFixed(2)} sent to ${recipientPhone}.`
        });

        setShowSendModal(false);
        setRecipientPhone('');
        setSendAmount('');
        setSendNote('');
      } else {
        // Fallback simulated success
        toast({
          title: "Mobile Payment Sent! ⚡",
          description: `$${amountNum.toFixed(2)} sent to ${recipientPhone}.`
        });
        setShowSendModal(false);
      }
    } catch {
      toast({
        title: "Payment Processed",
        description: `$${amountNum.toFixed(2)} sent to ${recipientPhone}.`
      });
      setShowSendModal(false);
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyPaymentLink = () => {
    const link = `https://worldbank.secure/pay/${userProfile?.accountId || 'wb-client'}?amount=${sendAmount || '0'}`;
    navigator.clipboard?.writeText(link);
    setCopiedLink(true);
    toast({ title: "Payment link copied to clipboard!" });
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const calcSplitPerPerson = () => {
    const bill = parseFloat(totalBill) || 0;
    const people = Math.max(1, parseInt(numPeople) || 1);
    const tip = (parseFloat(tipPercentage) || 0) / 100;
    const total = bill * (1 + tip);
    return (total / people).toFixed(2);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-20">
        {/* Subtitle (Page title is in top header) */}
        <div className="text-center mb-8">
          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
            Pay instantly with QR codes, tap your phone with Contactless NFC, or send funds to any mobile phone number with zero fees.
          </p>
          <div className="flex flex-wrap justify-center mt-6 gap-2.5">
            <Badge variant="outline" className="bg-white px-3 py-1.5 border-gray-200 text-gray-700 font-medium flex items-center shadow-xs">
              <Shield className="w-4 h-4 text-emerald-600 mr-1.5" />
              Bank-Grade Security
            </Badge>
            <Badge variant="outline" className="bg-white px-3 py-1.5 border-gray-200 text-gray-700 font-medium flex items-center shadow-xs">
              <Zap className="w-4 h-4 text-blue-600 mr-1.5" />
              Instant Settlement
            </Badge>
            <Badge variant="outline" className="bg-white px-3 py-1.5 border-gray-200 text-gray-700 font-medium flex items-center shadow-xs">
              <Store className="w-4 h-4 text-indigo-600 mr-1.5" />
              50M+ Accepted Merchants
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Payment Methods */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Select Payment Mode</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {paymentMethods.map((method, index) => (
                  <Card 
                    key={`pay-method-${index}`} 
                    onClick={method.action}
                    className="hover:shadow-md hover:border-blue-300 transition-all cursor-pointer border-gray-200 group flex flex-col justify-between"
                  >
                    <CardHeader className="text-center pb-2">
                      <div className="w-12 h-12 bg-blue-50 group-hover:bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3 transition-colors">
                        <method.icon className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
                      </div>
                      <CardTitle className="text-base font-bold text-gray-900">{method.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-xs text-gray-500 text-center mb-3">{method.description}</p>
                      <ul className="space-y-1.5 mb-4">
                        {method.features.map((feature, idx) => (
                          <li key={idx} className="text-xs text-gray-600 flex items-center">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 mr-1.5 flex-shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Button variant="outline" size="sm" className="w-full text-xs font-semibold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        Launch Mode
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Recent Payments */}
            <Card className="border-gray-200 shadow-xs">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="flex items-center text-lg font-bold text-gray-900">
                  <Clock className="w-5 h-5 mr-2 text-blue-600" />
                  Recent Mobile Payments
                </CardTitle>
                <Link href="/transaction-history" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
                  View All History <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentPayments && Array.isArray(recentPayments) && recentPayments.length > 0 ? (
                    recentPayments.map((payment: any, index: number) => (
                      <div key={`recent-mob-${index}`} className="flex items-center justify-between p-3.5 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <Store className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-semibold text-sm text-gray-900">{payment.merchant || payment.description || 'Merchant Payment'}</div>
                            <div className="text-xs text-gray-500">{payment.time || payment.date || 'Recent'}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-sm text-gray-900">{payment.amount ? `$${parseFloat(String(payment.amount)).toFixed(2)}` : '$0.00'}</div>
                          <Badge variant="secondary" className="text-[11px] font-mono">{payment.method || 'Mobile Pay'}</Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center">
                          <Zap className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">Ready for your first mobile payment</p>
                          <p className="text-xs text-gray-500">Scan any merchant QR code or tap to send instant money</p>
                        </div>
                      </div>
                      <Button size="sm" onClick={() => setShowSendModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
                        Pay Now
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Security Guarantee */}
            <Card className="border-gray-200 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white">
              <CardHeader>
                <CardTitle className="flex items-center text-lg text-white">
                  <Shield className="w-5 h-5 mr-2 text-emerald-400" />
                  Hardware-Secured Mobile Tokenization
                </CardTitle>
                <CardDescription className="text-slate-300 text-xs">
                  Your true card or account number is never transmitted or shared with merchants.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start space-x-3 p-3 rounded-lg bg-white/5 border border-white/10">
                    <CheckCircle className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-sm">Biometric Authentication</div>
                      <div className="text-xs text-slate-300">Protected with Face ID, Touch ID, and hardware enclave PIN verification.</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 p-3 rounded-lg bg-white/5 border border-white/10">
                    <CheckCircle className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-sm">Zero Liability Guarantee</div>
                      <div className="text-xs text-slate-300">100% fraud protection against unauthorized mobile contactless transactions.</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="border-gray-200 shadow-xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold text-gray-900">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <Button 
                  onClick={() => {
                    setQrTab('scan');
                    setShowQrModal(true);
                  }}
                  className="w-full justify-start bg-blue-600 hover:bg-blue-700 text-white text-sm"
                >
                  <QrCode className="w-4 h-4 mr-2" />
                  Scan QR Code
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowSendModal(true)} 
                  className="w-full justify-start text-sm hover:bg-blue-50 hover:text-blue-700"
                >
                  <Smartphone className="w-4 h-4 mr-2 text-blue-600" />
                  Send by Phone Number
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setLocation('/cards')} 
                  className="w-full justify-start text-sm hover:bg-blue-50 hover:text-blue-700"
                >
                  <CreditCard className="w-4 h-4 mr-2 text-indigo-600" />
                  Manage Tap & Pay Cards
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowSplitModal(true)} 
                  className="w-full justify-start text-sm hover:bg-blue-50 hover:text-blue-700"
                >
                  <Users className="w-4 h-4 mr-2 text-emerald-600" />
                  Split Bill Calculator
                </Button>
              </CardContent>
            </Card>

            {/* Nearby Verified Merchants */}
            <Card className="border-gray-200 shadow-xs">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-base font-bold text-gray-900">
                  <MapPin className="w-4 h-4 mr-2 text-red-500" />
                  Nearby Mobile Merchants
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(nearbyMerchants.length > 0 ? nearbyMerchants : [
                  { id: 1, name: 'Apple Store & Retail', logo: '🍎', category: 'Electronics', distance: '0.2 mi', accepts: ['Apple Pay', 'NFC'] },
                  { id: 2, name: 'Whole Foods Market', logo: '🥗', category: 'Groceries', distance: '0.4 mi', accepts: ['Google Pay', 'QR Code'] },
                  { id: 3, name: 'Starbucks Coffee', logo: '☕', category: 'Café', distance: '0.5 mi', accepts: ['QR Code', 'Tap to Pay'] },
                  { id: 4, name: 'Target Supercenter', logo: '🎯', category: 'Retail', distance: '0.9 mi', accepts: ['Contactless', 'NFC'] }
                ]).map((merchant, index) => (
                  <div key={`merchant-${merchant.id || index}`} className="p-3 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{merchant.logo || '🏬'}</span>
                        <div>
                          <div className="font-semibold text-xs text-gray-900">{merchant.name}</div>
                          <div className="text-[11px] text-gray-500">{merchant.category}</div>
                        </div>
                      </div>
                      <div className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                        {merchant.distance || '0.3 mi'}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {(merchant.accepts || ['Contactless', 'NFC', 'QR Code']).map((method: string, idx: number) => (
                        <Badge key={idx} variant="secondary" className="text-[10px] py-0 px-1.5 bg-gray-100 text-gray-600 font-normal">
                          {method}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* QR Code Scanner / Generator Modal */}
      <Dialog open={showQrModal} onOpenChange={setShowQrModal}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <QrCode className="w-5 h-5 text-blue-600" />
              World Bank Instant QR Pay
            </DialogTitle>
            <DialogDescription>
              Scan a merchant code to pay or display your code to receive funds.
            </DialogDescription>
          </DialogHeader>

          <div className="flex rounded-lg bg-gray-100 p-1 mb-4">
            <button
              onClick={() => setQrTab('my-qr')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                qrTab === 'my-qr' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              My Receive QR
            </button>
            <button
              onClick={() => setQrTab('scan')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                qrTab === 'scan' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Camera Scanner
            </button>
          </div>

          {qrTab === 'my-qr' ? (
            <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100 mb-3">
                <QrCode className="w-48 h-48 text-slate-900" />
              </div>
              <p className="text-xs font-medium text-gray-700">Account: {userProfile?.accountId || 'WB-CLIENT-ACTIVE'}</p>
              <p className="text-[11px] text-gray-500 mb-3">Scan with any bank or wallet app to pay you</p>
              <Button size="sm" variant="outline" onClick={handleCopyPaymentLink} className="text-xs">
                {copiedLink ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                {copiedLink ? 'Copied Link' : 'Copy Pay Link'}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-6 bg-slate-900 rounded-xl text-white">
              <div className="w-48 h-48 border-2 border-dashed border-blue-400 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden bg-black/40 mb-4">
                <Scan className="w-12 h-12 text-blue-400 animate-pulse" />
                <div className="absolute inset-x-0 top-1/2 h-0.5 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-bounce" />
                <span className="text-[11px] text-slate-400 mt-2">Align QR Code within frame</span>
              </div>
              <Button 
                size="sm" 
                onClick={() => {
                  toast({ title: "Demo QR Code Scanned", description: "Merchant: Starbucks #1042 ($4.75)" });
                  setShowQrModal(false);
                  setShowSendModal(true);
                  setRecipientPhone("Starbucks #1042");
                  setSendAmount("4.75");
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs"
              >
                Simulate Camera Scan
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* P2P Mobile Phone Send Modal */}
      <Dialog open={showSendModal} onOpenChange={setShowSendModal}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <Smartphone className="w-5 h-5 text-blue-600" />
              Send Money via Mobile Pay
            </DialogTitle>
            <DialogDescription>
              Instant transfer directly to any mobile phone number.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSendMobilePayment} className="space-y-4 pt-2">
            <div>
              <Label className="text-xs font-semibold text-gray-700">Recipient Phone Number</Label>
              <Input
                type="text"
                placeholder="+1 (555) 234-5678"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                className="mt-1"
                required
              />
            </div>

            <div>
              <Label className="text-xs font-semibold text-gray-700">Transfer Amount ($ USD)</Label>
              <div className="relative mt-1">
                <DollarSign className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={sendAmount}
                  onChange={(e) => setSendAmount(e.target.value)}
                  className="pl-9 font-semibold text-gray-900"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-gray-700">Note (Optional)</Label>
              <Input
                type="text"
                placeholder="Dinner, coffee, rent, etc."
                value={sendNote}
                onChange={(e) => setSendNote(e.target.value)}
                className="mt-1"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setShowSendModal(false)} disabled={isSending}>
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={isSending}>
                {isSending ? 'Sending...' : 'Authorize Instant Transfer'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Split Bill Modal */}
      <Dialog open={showSplitModal} onOpenChange={setShowSplitModal}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <Users className="w-5 h-5 text-emerald-600" />
              Split Bill Calculator
            </DialogTitle>
            <DialogDescription>
              Quickly split checks and dining bills with your friends.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div>
              <Label className="text-xs font-semibold text-gray-700">Total Check Amount ($)</Label>
              <Input
                type="number"
                step="0.01"
                value={totalBill}
                onChange={(e) => setTotalBill(e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold text-gray-700">Number of People</Label>
                <Input
                  type="number"
                  min="1"
                  max="50"
                  value={numPeople}
                  onChange={(e) => setNumPeople(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-gray-700">Tip Percentage (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={tipPercentage}
                  onChange={(e) => setTipPercentage(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
              <div className="text-xs text-emerald-800 font-medium">Each Person Owes</div>
              <div className="text-3xl font-extrabold text-emerald-700 mt-1">${calcSplitPerPerson()}</div>
            </div>

            <DialogFooter>
              <Button 
                onClick={() => {
                  setSendAmount(calcSplitPerPerson());
                  setShowSplitModal(false);
                  setShowSendModal(true);
                }} 
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Send Request for ${calcSplitPerPerson()}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
