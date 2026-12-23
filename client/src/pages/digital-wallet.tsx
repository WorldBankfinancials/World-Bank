import { useState } from "react";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { 
  Wallet, 
  Smartphone, 
  QrCode, 
  CreditCard, 
  Shield, 
  Zap, 
  Globe, 
  Plus,
  Send,
  Eye,
  EyeOff,
  History,
  Lock,
  Wifi,
  Copy,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  Scan,
  Sparkles,
  SmartphoneNfc
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function DigitalWallet() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const [, navigate] = useLocation();
  const [showBalance, setShowBalance] = useState(true);
  const [isCardFrozen, setIsCardFrozen] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  const { data: user, isLoading } = useQuery<any>({
    queryKey: ['/api/user'],
  });

  const { data: recentTransactions = [] } = useQuery<any[]>({
    queryKey: ['/api/transactions'],
    staleTime: 30000
  });

  const accountNumber = userProfile?.accountNumber || user?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-7654` : '—');
  const walletBalance = (user?.balance !== undefined && user?.balance !== null)
    ? parseFloat(String(user.balance))
    : (userProfile?.balance ? parseFloat(String(userProfile.balance)) : 0);

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(accountNumber);
    setCopiedAccount(true);
    toast({ title: "Copied!", description: "Account number copied to clipboard." });
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleToggleFreeze = () => {
    setIsCardFrozen(!isCardFrozen);
    toast({
      title: isCardFrozen ? "Card Unfrozen" : "Card Frozen",
      description: isCardFrozen ? "Your digital wallet card is active." : "Digital wallet card temporarily locked."
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">{t('loading')}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header title="Wallet" onBack={() => navigate('/me')} />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm text-gray-500">
              Contactless NFC payments, multi-currency wallet & virtual cards
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={() => navigate('/add-money')} 
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl shadow-xs"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add Funds
            </Button>
            <Button 
              onClick={() => navigate('/cards')} 
              variant="outline" 
              size="sm"
              className="text-xs border-gray-300 font-semibold"
            >
              <CreditCard className="w-4 h-4 mr-1.5 text-gray-600" />
              Cards Hub
            </Button>
          </div>
        </div>

        {/* Digital Wallet Card - Premium Platinum Obsidian */}
        <div className="relative overflow-hidden rounded-3xl p-6 sm:p-7 text-white shadow-2xl bg-gradient-to-tr from-slate-950 via-slate-900 to-blue-950 border border-slate-700/60">
          {/* Subtle Security Holographic Glow */}
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col justify-between min-h-[220px]">
            {/* Top Bar: Bank Logo & Contactless */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/20">
                  <span className="font-extrabold text-sm tracking-wider text-white">WB</span>
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wider text-slate-200">WORLD BANK</p>
                  <p className="text-[10px] text-blue-300 font-mono tracking-widest uppercase">Platinum Digital</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px] py-0.5 px-2 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>NFC Enabled</span>
                </Badge>
                <Wifi className="w-5 h-5 text-slate-300 rotate-90" />
              </div>
            </div>

            {/* Chip & EMV Visual */}
            <div className="my-4 flex items-center justify-between">
              <div className="w-11 h-8 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 shadow-inner flex items-center justify-center border border-amber-300/40">
                <div className="w-8 h-5 border border-amber-800/40 rounded-sm opacity-60 grid grid-cols-2 gap-0.5">
                  <div className="border-r border-amber-800/40" />
                  <div />
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-1.5 justify-end">
                  <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Available Balance</p>
                  <button 
                    onClick={() => setShowBalance(!showBalance)}
                    className="p-1 hover:bg-white/10 rounded-full transition-colors text-slate-300"
                    title={showBalance ? "Hide Balance" : "Show Balance"}
                  >
                    {showBalance ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="text-2xl sm:text-3xl font-black font-sans tracking-tight text-white mt-0.5">
                  {showBalance ? `$${walletBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "••••••••••"}
                </div>
              </div>
            </div>

            {/* Account Details & Cardholder */}
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-slate-400 font-medium text-[11px]">Account Number</p>
                  <button 
                    onClick={handleCopyAccount}
                    className="p-1 hover:bg-white/10 rounded transition-colors text-blue-300"
                    title="Copy Account Number"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-white font-mono font-bold tracking-wider text-sm mt-0.5">
                  {showBalance ? accountNumber : `•••• •••• •••• ${String(accountNumber).slice(-4)}`}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div>
                  <p className="text-slate-400 font-medium text-[11px]">Account Status</p>
                  <p className="text-emerald-300 font-semibold text-xs mt-0.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
                    Verified
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium text-[11px]">Cardholder</p>
                  <p className="text-white font-semibold text-xs mt-0.5">{userProfile?.fullName || user?.fullName || 'World Bank Client'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => navigate("/transfer-funds")}
            className="p-4 bg-white rounded-2xl border border-gray-200 hover:border-blue-400 hover:shadow-sm transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2.5 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Send className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-gray-900">Send Money</div>
            <div className="text-[11px] text-gray-500 mt-0.5">Direct bank transfer</div>
          </button>

          <button
            onClick={() => navigate("/mobile-pay")}
            className="p-4 bg-white rounded-2xl border border-gray-200 hover:border-emerald-400 hover:shadow-sm transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2.5 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <SmartphoneNfc className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-gray-900">NFC Mobile Pay</div>
            <div className="text-[11px] text-gray-500 mt-0.5">Tap & pay at terminal</div>
          </button>

          <button
            onClick={() => navigate("/receive")}
            className="p-4 bg-white rounded-2xl border border-gray-200 hover:border-purple-400 hover:shadow-sm transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-2.5 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-gray-900">QR Code Pay</div>
            <div className="text-[11px] text-gray-500 mt-0.5">Show or scan QR token</div>
          </button>

          <button
            onClick={() => navigate("/transaction-history")}
            className="p-4 bg-white rounded-2xl border border-gray-200 hover:border-amber-400 hover:shadow-sm transition-all text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-2.5 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <History className="w-5 h-5" />
            </div>
            <div className="font-bold text-sm text-gray-900">Wallet Activity</div>
            <div className="text-[11px] text-gray-500 mt-0.5">Statements & history</div>
          </button>
        </div>

        {/* Digital Wallet Security & Provisioning */}
        <Card className="border-gray-200 shadow-xs bg-white">
          <CardHeader className="py-4 border-b border-gray-100">
            <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              Digital Tokenization & Wallet Security
            </CardTitle>
            <CardDescription className="text-xs text-gray-500">
              Biometric tokenization certified under EMVCo Level 3 and FIPS 140-2
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 space-y-3.5">
            <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Apple Pay & Google Wallet Status</p>
                  <p className="text-xs text-emerald-600 font-medium">● Token Active on Secure Enclave</p>
                </div>
              </div>
              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">
                Synchronized
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Emergency Instant Freeze</p>
                  <p className="text-xs text-gray-500">Temporarily suspend digital NFC and online transactions</p>
                </div>
              </div>
              <Button 
                onClick={handleToggleFreeze}
                variant={isCardFrozen ? "destructive" : "outline"}
                size="sm"
                className="text-xs font-semibold"
              >
                {isCardFrozen ? "Unfreeze Card" : "Freeze Card"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Wallet Activity */}
        <Card className="border-gray-200 shadow-xs bg-white">
          <CardHeader className="py-4 border-b border-gray-100 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-600" />
              Recent Wallet Transactions
            </CardTitle>
            <Button 
              onClick={() => navigate("/transaction-history")} 
              variant="ghost" 
              size="sm" 
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
            >
              View
            </Button>
          </CardHeader>
          <CardContent className="p-5">
            <div className="space-y-3">
              {recentTransactions.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-xs">
                  No digital transactions recorded this billing cycle.
                </div>
              ) : (
                recentTransactions.slice(0, 5).map((tx: any, idx: number) => (
                  <div 
                    key={`wallet-tx-${tx.id || idx}`}
                    onClick={() => navigate(`/receipt/${tx.id}`)}
                    className="flex items-center justify-between p-3 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        tx.type === 'credit' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                      }`}>
                        {tx.type === 'credit' ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{tx.description || tx.recipientName || 'Settlement'}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-gray-400 font-mono">
                            {new Date(tx.createdAt || tx.date || Date.now()).toLocaleDateString()}
                          </span>
                          <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono">
                            {tx.category || (tx.type === 'credit' ? 'Wallet Top-up' : 'Digital Payment')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold font-mono ${tx.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {tx.type === 'credit' ? '+' : '-'}${Number(tx.amount || 0).toFixed(2)}
                      </p>
                      <Badge variant="outline" className="text-[10px] py-0 capitalize bg-gray-50 text-gray-600">
                        {tx.status || 'completed'}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
