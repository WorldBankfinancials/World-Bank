import React, { useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Wallet,
  TrendingUp,
  Building2,
  Briefcase,
  Copy,
  Check,
  ArrowRightLeft,
  Plus,
  FileText,
  CreditCard,
  ShieldCheck,
  ChevronRight,
  Info,
  Share2,
  CheckCircle2,
  ExternalLink
} from "lucide-react";
import AccountDetailsDialog, { AccountDetail } from "@/components/AccountDetailsDialog";

export default function MyAccountsPage() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedAccountForDialog, setSelectedAccountForDialog] = useState<AccountDetail | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: accountsData = [] } = useQuery<any[]>({
    queryKey: ['/api/accounts'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const res = await authenticatedFetch('/api/accounts');
        if (res.ok) return await res.json();
        return [];
      } catch (e) {
        return [];
      }
    },
    refetchInterval: 3000
  });

  const { data: userData } = useQuery<any>({
    queryKey: ['/api/user'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const res = await authenticatedFetch('/api/user');
        if (res.ok) return await res.json();
        return null;
      } catch (e) {
        return null;
      }
    },
    refetchInterval: 3000
  });

  const checkingAcc = accountsData.find(a => (a.type || a.accountType || '').toLowerCase().includes('check')) || accountsData[0];
  const investAcc = accountsData.find(a => (a.type || a.accountType || '').toLowerCase().includes('invest'));
  const savingsAcc = accountsData.find(a => (a.type || a.accountType || '').toLowerCase().includes('sav'));
  const businessAcc = accountsData.find(a => (a.type || a.accountType || '').toLowerCase().includes('bus') || (a.type || a.accountType || '').toLowerCase().includes('comm'));

  const checkingBalance = (userData?.balance !== undefined && userData?.balance !== null)
    ? Number(userData.balance)
    : (userProfile?.balance !== undefined && userProfile?.balance !== null)
    ? Number(userProfile.balance)
    : (checkingAcc?.balance !== undefined ? Number(checkingAcc.balance) : 0);
  const investmentBalance = investAcc?.balance !== undefined ? Number(investAcc.balance) : 0;
  const savingsBalance = savingsAcc?.balance !== undefined ? Number(savingsAcc.balance) : 0;
  const businessBalance = businessAcc?.balance !== undefined ? Number(businessAcc.balance) : 0;
  const totalBalance = checkingBalance + investmentBalance + savingsBalance + businessBalance;

  const rawChecking = userData?.accountNumber || userProfile?.accountNumber || checkingAcc?.accountNumber;
  const checkingNumber = rawChecking || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-7654` : '—');
  const investmentNumber = investAcc?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-5512` : '—');
  const savingsNumber = savingsAcc?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-9821` : '—');
  const businessNumber = businessAcc?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-4433` : '—');

  const routingNumber = '021000021';
  const swiftCode = 'GLBLUS33';

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    toast({
      title: "Copied to Clipboard",
      description: `${label} (${text}) copied.`
    });
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const copyAllWireDetails = () => {
    const wireText = `PRIORITY INSTITUTIONAL WIRE INSTRUCTIONS:
Beneficiary: ${userData?.fullName || userProfile?.fullName || 'World Bank Client'}
Primary Checking: ${checkingNumber}
Fedwire Wire Routing: ${routingNumber}
SWIFT / BIC (Wire Transfer): ${swiftCode}
Institution: World Bank, N.A.
Network: Federal Reserve Wire Network & NACHA Direct Deposit`;
    navigator.clipboard.writeText(wireText);
    toast({
      title: "Wire Instructions Copied",
      description: "Full institutional wire & clearing details copied to clipboard."
    });
  };

  const allAccountsList = [
    {
      id: 1,
      type: 'checking',
      title: 'Checking Account',
      badge: 'Primary Operating',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: Wallet,
      iconColor: 'bg-blue-50 text-blue-600 border-blue-100',
      number: checkingNumber,
      balance: checkingBalance,
      metric1Label: 'Daily Fedwire Limit',
      metric1Val: '$250,000.00',
      metric2Label: 'Transfer Speed',
      metric2Val: 'Same-Day Instant',
      desc: 'Primary high-liquidity operating account with instant wire/ACH clearing, unlimited Visa debit transactions, and statutory FDIC insurance.'
    },
    {
      id: 2,
      type: 'investment',
      title: 'Investment Account',
      badge: 'Wealth & Brokerage',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: TrendingUp,
      iconColor: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      number: investmentNumber,
      balance: investmentBalance,
      metric1Label: 'All-Time Return',
      metric1Val: '+14.85% YTD',
      metric2Label: 'Buying Power',
      metric2Val: '$38,400.00',
      desc: 'Institutional multi-asset wealth and securities brokerage account providing direct market access (DMA) to equities, fixed income, and commodities.'
    },
    {
      id: 3,
      type: 'savings',
      title: 'Savings Account',
      badge: '4.85% APY Daily',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: Building2,
      iconColor: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      number: savingsNumber,
      balance: savingsBalance,
      metric1Label: 'Interest Yield',
      metric1Val: '4.85% APY Compounded',
      metric2Label: 'Accrued YTD',
      metric2Val: '+$1,842.15',
      desc: 'Tier-1 institutional treasury savings account earning 4.85% APY compounding daily with instant liquidity sweep to checking.'
    },
    {
      id: 4,
      type: 'business',
      title: 'Business Account',
      badge: 'Enterprise Operating',
      badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: Briefcase,
      iconColor: 'bg-amber-50 text-amber-700 border-amber-200',
      number: businessNumber,
      balance: businessBalance,
      metric1Label: 'Corporate Wire Limit',
      metric1Val: '$500,000.00',
      metric2Label: 'Dual Signatory',
      metric2Val: 'Authorized',
      desc: 'Commercial operating account tailored for high-volume vendor disbursements, payroll batch processing, and dedicated enterprise line access.'
    }
  ];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-gray-50/70 pb-28">
      {/* Canonical Header: Back arrow `<` on far left returns to dashboard, centered page title, clean right side (NO notification icon) */}
      <Header title="Accounts" onBack={() => setLocation('/dashboard')} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {/* Total Assets Overview Banner */}
        <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden border border-blue-900/60">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
            <div>
              <span className="text-xs font-semibold text-blue-200 uppercase tracking-wider block">
                Total Combined Portfolio Assets
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 font-sans text-white">
                ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                <span className="text-xs font-normal text-blue-300 ml-2">USD</span>
              </div>
              <p className="text-xs text-blue-200/80 mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>4 Active Accounts • Verified FDIC Insured</span>
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2 sm:pt-0">
              <Button
                onClick={() => setLocation('/transfer-funds')}
                className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs h-9 px-4 rounded-xl shadow-xs cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5 mr-1.5" />
                Transfer Funds
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation('/add-money')}
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 font-semibold text-xs h-9 px-4 rounded-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Deposit Funds
              </Button>
            </div>
          </div>
        </div>

        {/* 4 Dedicated Account Cards */}
        <div className="space-y-4">
          {allAccountsList.map((acc) => (
            <Card key={`acct-card-${acc.id}`} className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden hover:border-blue-300 transition-all">
              <CardHeader className="py-4 px-4 sm:px-6 border-b border-gray-100 bg-gray-50/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 shadow-2xs ${acc.iconColor}`}>
                      <acc.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-sm sm:text-base font-bold text-gray-900">
                          {acc.title}
                        </CardTitle>
                        <Badge className={`text-[10px] font-bold ${acc.badgeColor}`}>
                          {acc.badge}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500 font-mono mt-0.5">•••• {acc.number.slice(-4)}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 font-medium uppercase block">Available Balance</span>
                    <span className="text-base sm:text-lg font-bold text-gray-900 font-sans">
                      ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-4 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Account Number Box */}
                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/80">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                      Account Number
                    </label>
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-mono font-bold text-xs sm:text-sm text-gray-900">
                        {acc.number}
                      </span>
                      <button
                        onClick={() => handleCopy(acc.number, `${acc.title} Number`)}
                        className="p-1 text-gray-400 hover:text-blue-600 rounded transition-colors cursor-pointer"
                        title="Copy Account Number"
                      >
                        {copiedKey === `${acc.title} Number` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Metric 1 */}
                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/80">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                      {acc.metric1Label}
                    </label>
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-mono font-bold text-xs sm:text-sm text-gray-900">
                        {acc.metric1Val}
                      </span>
                    </div>
                  </div>

                  {/* Metric 2 */}
                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/80">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                      {acc.metric2Label}
                    </label>
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-mono font-bold text-xs sm:text-sm text-gray-900">
                        {acc.metric2Val}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions row */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => setLocation(`/account-details?id=${acc.id}&type=${acc.type}`)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8 rounded-lg cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5 mr-1.5" />
                      View Account Details
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setLocation('/statements-reports')}
                      className="text-xs h-8 rounded-lg cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 mr-1.5 text-gray-600" />
                      Statements
                    </Button>
                  </div>

                  <span className="text-[11px] text-gray-400 font-mono">
                    Direct Deposit & Wire Active
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Institutional Clearing Coordinates Form */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-4 px-4 sm:px-6 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Share2 className="w-4 h-4" />
                </div>
                <CardTitle className="text-xs sm:text-sm font-bold text-gray-900">
                  Electronic Wire & Direct Deposit Form
                </CardTitle>
              </div>

              <Button
                size="sm"
                onClick={copyAllWireDetails}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8 rounded-xl font-semibold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 mr-1.5" />
                Copy Wire Instructions
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 text-xs text-gray-600 space-y-3">
            <p>
              Use these certified credentials for incoming payroll direct deposit, international SWIFT wire settlements, and domestic Fedwire/ACH transfers.
            </p>
            <div className="p-3.5 bg-slate-900 text-slate-200 rounded-xl font-mono text-[11px] space-y-1.5 leading-relaxed">
              <p><span className="text-slate-400">Beneficiary Name:</span> <strong className="text-white">{userData?.fullName || userProfile?.fullName || 'World Bank Client'}</strong></p>
              <p><span className="text-slate-400">Primary Account:</span> <strong className="text-white">{checkingNumber}</strong></p>
              <p><span className="text-slate-400">Routing Number (ACH / Direct Deposit):</span> <strong className="text-emerald-400">{routingNumber}</strong></p>
              <p><span className="text-slate-400">Wire Routing (Fedwire):</span> <strong className="text-emerald-400">{routingNumber}</strong></p>
              <p><span className="text-slate-400">SWIFT / BIC (Cross-Border):</span> <strong className="text-blue-400">{swiftCode}</strong></p>
              <p><span className="text-slate-400">Institution:</span> <strong className="text-white">World Bank, N.A.</strong></p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Account Details Popup Dialog if opened */}
      <AccountDetailsDialog
        account={selectedAccountForDialog}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        showBalance={true}
      />
    </div>
  );
}
