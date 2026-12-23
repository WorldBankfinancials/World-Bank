import React, { useState, useEffect, useMemo } from "react";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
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
  Download,
  Eye,
  EyeOff,
  ArrowDownLeft,
  ArrowUpRight,
  Shield,
  Clock,
  CheckCircle2,
  Share2,
  Search,
  ExternalLink,
  Layers,
  Sparkles,
  Lock,
  Building
} from "lucide-react";

export type AccountTypeKey = 'checking' | 'investment' | 'savings' | 'business';

interface AccountMeta {
  key: AccountTypeKey;
  id: number;
  type: string;
  title: string;
  category: string;
  badge: string;
  badgeColor: string;
  insurance: string;
  number: string;
  balance: number;
  clearedBalance: number;
  metricLabel1: string;
  metricValue1: string;
  metricLabel2: string;
  metricValue2: string;
  gradientClass: string;
  accentColor: string;
  icon: any;
  privileges: Array<{ title: string; desc: string }>;
}

export default function AccountDetailsPage() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [location, setLocation] = useLocation();

  // Read URL query params or path to identify initial account
  const getInitialTab = (): AccountTypeKey => {
    if (typeof window === 'undefined') return 'checking';
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get('type')?.toLowerCase();
    const idParam = params.get('id');

    if (typeParam?.includes('invest') || idParam === '2') return 'investment';
    if (typeParam?.includes('saving') || idParam === '3') return 'savings';
    if (typeParam?.includes('business') || idParam === '4') return 'business';
    if (window.location.pathname.includes('savings')) return 'savings';
    if (window.location.pathname.includes('investment')) return 'investment';
    if (window.location.pathname.includes('business')) return 'business';
    return 'checking';
  };

  const [activeTab, setActiveTab] = useState<AccountTypeKey>(getInitialTab);
  const [showFullNumber, setShowFullNumber] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const [txFilter, setTxFilter] = useState<'all' | 'in' | 'out'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync state when URL search changes
  useEffect(() => {
    setActiveTab(getInitialTab());
  }, [location]);

  const { data: fetchedAccounts = [] } = useQuery<any[]>({
    queryKey: ['/api/accounts'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const res = await authenticatedFetch('/api/accounts');
        return res.ok ? await res.json() : [];
      } catch (e) {
        return [];
      }
    }
  });

  const { data: latestUserData } = useQuery<any>({
    queryKey: ['/api/user'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const res = await authenticatedFetch('/api/user');
        return res.ok ? await res.json() : null;
      } catch {
        return null;
      }
    },
    refetchInterval: 3000
  });

  const checkingAcc = fetchedAccounts.find(a => (a.type || a.accountType || '').toLowerCase().includes('check'));
  const investAcc = fetchedAccounts.find(a => (a.type || a.accountType || '').toLowerCase().includes('invest'));
  const savingsAcc = fetchedAccounts.find(a => (a.type || a.accountType || '').toLowerCase().includes('sav'));
  const bizAcc = fetchedAccounts.find(a => (a.type || a.accountType || '').toLowerCase().includes('bus') || (a.type || a.accountType || '').toLowerCase().includes('comm'));

  const checkingBalance = (latestUserData?.balance !== undefined && latestUserData?.balance !== null)
    ? parseFloat(String(latestUserData.balance))
    : (userProfile?.balance !== undefined && userProfile?.balance !== null)
    ? parseFloat(String(userProfile.balance))
    : (checkingAcc ? parseFloat(String(checkingAcc.balance || '0')) : 0);
  const checkingNumber = latestUserData?.accountNumber || userProfile?.accountNumber || checkingAcc?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-7654` : '—');

  const accountsData: Record<AccountTypeKey, AccountMeta> = useMemo(() => ({
    checking: {
      key: 'checking',
      id: checkingAcc?.id || 1,
      type: 'Checking',
      title: checkingAcc?.accountName || 'Checking Account',
      category: 'Primary Operating Account',
      badge: 'Active & Verified',
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-400/40',
      insurance: 'FDIC Insured to $250,000',
      number: checkingNumber,
      balance: checkingBalance,
      clearedBalance: checkingBalance,
      metricLabel1: 'Daily Wire Limit',
      metricValue1: '$250,000.00',
      metricLabel2: 'Transfer Speed',
      metricValue2: 'Same-Day Instant',
      gradientClass: 'bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 border-blue-900/50',
      accentColor: 'text-blue-600',
      icon: Wallet,
      privileges: [
        {
          title: 'Real-Time Fedwire & Direct ACH Clearing',
          desc: 'Same-day settlement for all outgoing and incoming domestic bank transfers.'
        },
        {
          title: 'Zero Account Maintenance Fees',
          desc: 'Tier-1 institutional member waiver active with zero minimum balance penalty.'
        },
        {
          title: 'Unlimited Visa Platinum Debit Access',
          desc: 'Real-time card authorization across global terminals and contactless points.'
        },
        {
          title: 'Statutory Federal Deposit Insurance',
          desc: 'Backed by full federal regulatory deposit protection up to $250,000 USD.'
        }
      ]
    },
    investment: {
      key: 'investment',
      id: investAcc?.id || 2,
      type: 'Investment',
      title: investAcc?.accountName || 'Investment Account',
      category: 'Institutional Wealth & Brokerage',
      badge: '+14.85% All-Time Return',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40',
      insurance: 'SIPC Protected to $500,000',
      number: investAcc?.accountNumber || `${checkingNumber.slice(0, -4)}5512`,
      balance: investAcc ? parseFloat(String(investAcc.balance || '0')) : 45000.00,
      clearedBalance: investAcc ? parseFloat(String(investAcc.balance || '0')) : 45000.00,
      metricLabel1: 'Unrealized Gain YTD',
      metricValue1: '+$16,120.00',
      metricLabel2: 'Available Buying Power',
      metricValue2: '$38,400.00',
      gradientClass: 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-indigo-900/50',
      accentColor: 'text-indigo-600',
      icon: TrendingUp,
      privileges: [
        {
          title: 'Direct NYSE & NASDAQ Market Execution',
          desc: 'Real-time DMA order routing with sub-second execution speeds.'
        },
        {
          title: 'Securities Investor Protection (SIPC)',
          desc: 'Custody securities protected up to $500,000 including $250,000 for cash.'
        },
        {
          title: 'Automated Dividend Reinvestment (DRIP)',
          desc: 'Zero-commission reinvestment into qualified treasury index holdings.'
        },
        {
          title: 'Institutional Research & Trading Desk',
          desc: 'Dedicated private wealth desk with access to syndicated fixed income yields.'
        }
      ]
    },
    savings: {
      key: 'savings',
      id: savingsAcc?.id || 3,
      type: 'Savings',
      title: savingsAcc?.accountName || 'Savings Account',
      category: 'High-Yield Liquidity Reserve',
      badge: '4.85% APY Daily Compounding',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
      insurance: 'FDIC Insured to $250,000',
      number: savingsAcc?.accountNumber || `${checkingNumber.slice(0, -4)}9821`,
      balance: savingsAcc ? parseFloat(String(savingsAcc.balance || '0')) : 25000.00,
      clearedBalance: savingsAcc ? parseFloat(String(savingsAcc.balance || '0')) : 25000.00,
      metricLabel1: 'Accrued Interest YTD',
      metricValue1: '+$1,842.15',
      metricLabel2: 'Next Monthly Yield Credit',
      metricValue2: '1st of Month',
      gradientClass: 'bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 border-emerald-900/50',
      accentColor: 'text-emerald-600',
      icon: Building2,
      privileges: [
        {
          title: 'Tier-1 High-Yield 4.85% APY Compounding',
          desc: 'Interest calculated daily on available balance and credited on the first of each month.'
        },
        {
          title: 'Instant Internal Liquidity Sweep to Checking',
          desc: 'Zero-fee instant transfer between checking and savings with no delay.'
        },
        {
          title: 'Automated Savings Target Allocations',
          desc: 'Set custom goal vaults and automated payroll percentage allocations.'
        },
        {
          title: 'Statutory Federal Deposit Insurance',
          desc: 'Protected up to $250,000 under federal regulatory insurance guarantee.'
        }
      ]
    },
    business: {
      key: 'business',
      id: bizAcc?.id || 4,
      type: 'Business',
      title: bizAcc?.accountName || 'Business Account',
      category: 'Enterprise Commercial Operating',
      badge: 'Dual-Signatory Authorized',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
      insurance: 'Corporate Treasury Clearance',
      number: bizAcc?.accountNumber || `${checkingNumber.slice(0, -4)}4433`,
      balance: bizAcc ? parseFloat(String(bizAcc.balance || '0')) : 12500.00,
      clearedBalance: bizAcc ? parseFloat(String(bizAcc.balance || '0')) : 12500.00,
      metricLabel1: 'Corporate Wire Limit',
      metricValue1: '$500,000.00',
      metricLabel2: 'Tax Identification Number',
      metricValue2: 'XX-XXX4910',
      gradientClass: 'bg-gradient-to-br from-slate-900 via-zinc-900 to-amber-950/40 border-amber-900/50',
      accentColor: 'text-amber-600',
      icon: Briefcase,
      privileges: [
        {
          title: 'High-Volume Commercial Wire Routing',
          desc: 'Support for batch payroll disbursement and vendor wires up to $500,000/day.'
        },
        {
          title: 'Dual-Signatory Enterprise Controls',
          desc: 'Multi-user permission levels and multi-signature authorization workflow.'
        },
        {
          title: 'Corporate Tax ID & 1099 Integration',
          desc: 'Automated monthly accounting reconciliation exports for QuickBooks and Xero.'
        },
        {
          title: 'Priority Commercial Banker Access',
          desc: 'Dedicated institutional account officer with 24/7 priority desk line.'
        }
      ]
    }
  }), [checkingBalance, checkingNumber]);

  const current = accountsData[activeTab];
  const routingNumber = '021000021';
  const swiftBic = 'GLBLUS33';
  const maskedNumber = `•••• •••• •••• ${String(current.number).slice(-4)}`;

  // Tab change handler updates active tab and updates history state
  const handleTabChange = (key: AccountTypeKey) => {
    setActiveTab(key);
    const newUrl = `/account-details?id=${accountsData[key].id}&type=${key}`;
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', newUrl);
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLabel(label);
    toast({
      title: "Copied to Clipboard",
      description: `${label} (${text}) copied.`
    });
    setTimeout(() => setCopiedLabel(null), 2000);
  };

  const copyFullWireForm = () => {
    const wireData = `OFFICIAL INSTITUTIONAL WIRE & DIRECT DEPOSIT INSTRUCTIONS:
Beneficiary: ${userProfile?.fullName || 'World Bank Client'}
Account Title: ${current.title}
Account Category: ${current.category}
Account Number: ${current.number}
Routing Transit (ACH / Direct Deposit): ${routingNumber}
Wire Routing Number (Fedwire): ${routingNumber}
SWIFT / BIC Code: ${swiftBic}
Currency: USD
Institution: World Bank, N.A.
Branch: Global Markets Executive Plaza, New York, NY
Network: Federal Reserve Wire Network & NACHA Direct Deposit
Status: Verified & Active`;

    navigator.clipboard.writeText(wireData);
    toast({
      title: "Wire Instructions Copied",
      description: "Full institutional wire & direct deposit form copied to clipboard."
    });
  };

  const handleDownloadStatement = () => {
    toast({
      title: "Generating Statement",
      description: `Official PDF statement for ${current.title} is being prepared for export.`
    });
    setTimeout(() => {
      toast({
        title: "Statement Ready",
        description: `Statement #${current.number.slice(-4)}-2026-M10 generated successfully.`
      });
    }, 1200);
  };

  // Distinct transaction history tailored per account
  const accountTransactions = useMemo(() => {
    if (activeTab === 'checking') {
      return [
        { id: 'TX-CHK-101', recipient: 'Morgan Stanley Treasury', desc: 'Inward Commercial Wire Settlement', amount: 12500.00, type: 'in', date: 'Oct 3, 2026', time: '14:22 UTC', status: 'Cleared', ref: 'WT-884210' },
        { id: 'TX-CHK-102', recipient: 'Apple Park Infinite Loop', desc: 'Visa Platinum Executive Debit', amount: -2499.00, type: 'out', date: 'Oct 2, 2026', time: '11:05 UTC', status: 'Cleared', ref: 'POS-99312' },
        { id: 'TX-CHK-103', recipient: 'Amazon Web Services Corp', desc: 'Monthly Infrastructure Cloud Settlement', amount: -482.50, type: 'out', date: 'Sep 30, 2026', time: '09:15 UTC', status: 'Cleared', ref: 'ACH-44109' },
        { id: 'TX-CHK-104', recipient: 'JPMorgan Chase NY', desc: 'Interbank Fedwire Transfer Credit', amount: 45000.00, type: 'in', date: 'Sep 28, 2026', time: '16:40 UTC', status: 'Cleared', ref: 'WT-771902' }
      ];
    } else if (activeTab === 'investment') {
      return [
        { id: 'TX-INV-201', recipient: 'Vanguard S&P 500 ETF (VOO)', desc: 'Quarterly Cash Dividend Payout', amount: 1640.25, type: 'in', date: 'Oct 1, 2026', time: '16:00 UTC', status: 'Cleared', ref: 'DIV-10992' },
        { id: 'TX-INV-202', recipient: 'BlackRock US Treasury Yield', desc: 'Fixed Income Coupon Distribution', amount: 890.00, type: 'in', date: 'Sep 26, 2026', time: '10:30 UTC', status: 'Cleared', ref: 'YLD-55210' },
        { id: 'TX-INV-203', recipient: 'Interactive Brokers Clearing', desc: 'DMA Stock Execution Settlement', amount: -12500.00, type: 'out', date: 'Sep 21, 2026', time: '14:15 UTC', status: 'Cleared', ref: 'SEC-88319' },
        { id: 'TX-INV-204', recipient: 'Berkshire Hathaway Cl B', desc: 'Strategic Portfolio Allocation', amount: -8400.00, type: 'out', date: 'Sep 15, 2026', time: '11:45 UTC', status: 'Cleared', ref: 'ORD-33201' }
      ];
    } else if (activeTab === 'savings') {
      return [
        { id: 'TX-SAV-301', recipient: 'Priority High-Yield Yield Desk', desc: 'September 2026 Compounded Interest Credit', amount: 195.12, type: 'in', date: 'Oct 1, 2026', time: '00:01 UTC', status: 'Cleared', ref: 'INT-202609' },
        { id: 'TX-SAV-302', recipient: 'Automated Treasury Sweep', desc: 'Monthly Surplus Liquidity Sweep from Checking', amount: 5000.00, type: 'in', date: 'Sep 25, 2026', time: '08:00 UTC', status: 'Cleared', ref: 'SWP-90214' },
        { id: 'TX-SAV-303', recipient: 'Priority High-Yield Yield Desk', desc: 'August 2026 Compounded Interest Credit', amount: 191.45, type: 'in', date: 'Sep 1, 2026', time: '00:01 UTC', status: 'Cleared', ref: 'INT-202608' },
        { id: 'TX-SAV-304', recipient: 'Premier Checking Sweep', desc: 'Internal Liquidity Transfer to Checking', amount: -2500.00, type: 'out', date: 'Aug 18, 2026', time: '13:10 UTC', status: 'Cleared', ref: 'INT-77401' }
      ];
    } else {
      return [
        { id: 'TX-BIZ-401', recipient: 'Apex Global Logistics Ltd', desc: 'Enterprise Client Invoice #4891 Settlement', amount: 28400.00, type: 'in', date: 'Oct 2, 2026', time: '15:10 UTC', status: 'Cleared', ref: 'INV-4891' },
        { id: 'TX-BIZ-402', recipient: 'Gusto Institutional Payroll', desc: 'Semi-Monthly Enterprise Payroll Batch', amount: -14250.00, type: 'out', date: 'Sep 30, 2026', time: '07:30 UTC', status: 'Cleared', ref: 'PAY-88201' },
        { id: 'TX-BIZ-403', recipient: 'Deloitte & Touche LLP', desc: 'Commercial Compliance & Audit Services', amount: -6500.00, type: 'out', date: 'Sep 22, 2026', time: '11:20 UTC', status: 'Cleared', ref: 'VND-39102' },
        { id: 'TX-BIZ-404', recipient: 'Stripe Corporate Treasury', desc: 'Merchant E-Commerce Gateway Batch Payout', amount: 18950.00, type: 'in', date: 'Sep 18, 2026', time: '04:15 UTC', status: 'Cleared', ref: 'STR-99410' }
      ];
    }
  }, [activeTab]);

  const filteredTransactions = useMemo(() => {
    return accountTransactions.filter(tx => {
      if (txFilter === 'in' && tx.type !== 'in') return false;
      if (txFilter === 'out' && tx.type !== 'out') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tx.recipient.toLowerCase().includes(q) ||
          tx.desc.toLowerCase().includes(q) ||
          tx.ref.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [accountTransactions, txFilter, searchQuery]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-gray-50/70 pb-28">
      {/* Canonical Header: Back arrow `<` on far left returns to dashboard, centered page title, clean right side (NO notification icon) */}
      <Header title={current.title} onBack={() => setLocation('/dashboard')} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* 1. Account Switcher: All 4 Accounts (Checking, Investment, Savings, Business) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-gray-200/80 rounded-2xl shadow-inner">
          {(['checking', 'investment', 'savings', 'business'] as AccountTypeKey[]).map(key => {
            const acc = accountsData[key];
            const isSelected = activeTab === key;
            const IconComponent = acc.icon;
            return (
              <button
                key={`tab-${key}`}
                onClick={() => handleTabChange(key)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 sm:px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer truncate ${
                  isSelected
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/40'
                }`}
              >
                <IconComponent className={`w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0 ${
                  isSelected ? acc.accentColor : 'text-gray-500'
                }`} />
                <span className="truncate">{acc.type}</span>
                <span className="text-[10px] font-mono opacity-60 hidden md:inline">
                  •••• {acc.number.slice(-4)}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2. Executive Hero Account Card - Compact & Sleek */}
        <div className={`relative overflow-hidden rounded-2xl p-3.5 sm:p-4.5 text-white shadow-md border ${current.gradientClass}`}>
          {/* Subtle Ambient Glow */}
          <div className="absolute -right-20 -top-20 w-48 h-48 rounded-full blur-2xl pointer-events-none bg-white/10" />

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 relative z-10">
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-slate-300">
                  {current.category}
                </span>
                <Badge className={`text-[8.5px] sm:text-[9px] font-bold py-0 px-1.5 rounded-full border ${current.badgeColor}`}>
                  {current.badge}
                </Badge>
              </div>

              <h2 className="text-base sm:text-lg font-bold tracking-tight mt-0.5 text-white">
                {current.title}
              </h2>

              {/* Masked Account Number with Reveal / Copy */}
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[11px] sm:text-xs font-mono tracking-wider text-slate-300 font-semibold">
                  {showFullNumber ? current.number : maskedNumber}
                </span>
                <button
                  onClick={() => setShowFullNumber(!showFullNumber)}
                  className="p-0.5 text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
                  title={showFullNumber ? "Mask Account Number" : "Reveal Account Number"}
                >
                  {showFullNumber ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                </button>
                <button
                  onClick={() => handleCopy(current.number, "Account Number")}
                  className="p-0.5 text-slate-400 hover:text-white rounded transition-colors cursor-pointer"
                  title="Copy Account Number"
                >
                  {copiedLabel === "Account Number" ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>
            </div>

            {/* Right Regulatory Badge */}
            <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-1">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] font-semibold text-emerald-300 shadow-2xs">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>{current.insurance}</span>
              </div>
              <p className="text-[9.5px] text-slate-400 font-mono hidden sm:block">
                Status: Active & Cleared
              </p>
            </div>
          </div>

          {/* Balance Display */}
          <div className="mt-3.5 pt-2.5 border-t border-white/15 flex flex-col sm:flex-row sm:items-end justify-between gap-3 relative z-10">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold text-slate-300">
                  Available Balance
                </span>
                <button
                  onClick={() => setShowBalance(!showBalance)}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title={showBalance ? "Hide Balance" : "Show Balance"}
                >
                  {showBalance ? <EyeOff className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
                </button>
              </div>
              <div className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5 font-sans text-white">
                {showBalance ? (
                  `$${current.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                ) : (
                  <span className="font-mono tracking-widest text-slate-300">$ ••••••••</span>
                )}
                <span className="text-[11px] font-normal text-slate-300 ml-1.5">USD</span>
              </div>
            </div>

            {/* Account Specific Real Metrics */}
            <div className="flex items-center gap-2 text-xs font-mono">
              <div className="bg-white/10 px-2.5 py-1 rounded-lg border border-white/10 backdrop-blur-sm">
                <span className="text-slate-400 block text-[9px] uppercase font-sans font-medium">{current.metricLabel1}</span>
                <span className="font-bold text-white text-[11px] sm:text-xs">{current.metricValue1}</span>
              </div>
              <div className="bg-white/10 px-2.5 py-1 rounded-lg border border-white/10 backdrop-blur-sm">
                <span className="text-slate-400 block text-[9px] uppercase font-sans font-medium">{current.metricLabel2}</span>
                <span className="font-bold text-emerald-300 text-[11px] sm:text-xs">{current.metricValue2}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. High-Priority Action Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <Button
            onClick={() => setLocation('/transfer-funds')}
            className="h-11 sm:h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl sm:rounded-2xl flex items-center justify-center gap-2 font-bold shadow-xs cursor-pointer transition-all text-xs sm:text-sm"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Transfer / Wire</span>
          </Button>

          <Button
            onClick={() => setLocation('/add-money')}
            variant="outline"
            className="h-11 sm:h-12 bg-white hover:bg-gray-50 text-gray-800 border-gray-200 rounded-xl sm:rounded-2xl flex items-center justify-center gap-2 font-bold shadow-xs cursor-pointer transition-all text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4 text-blue-600" />
            <span>Deposit / Wire In</span>
          </Button>

          <Button
            onClick={handleDownloadStatement}
            variant="outline"
            className="h-11 sm:h-12 bg-white hover:bg-gray-50 text-gray-800 border-gray-200 rounded-xl sm:rounded-2xl flex items-center justify-center gap-2 font-bold shadow-xs cursor-pointer transition-all text-xs sm:text-sm"
          >
            <Download className="w-4 h-4 text-indigo-600" />
            <span>Export Statement</span>
          </Button>

          <Button
            onClick={copyFullWireForm}
            variant="outline"
            className="h-11 sm:h-12 bg-white hover:bg-gray-50 text-gray-800 border-gray-200 rounded-xl sm:rounded-2xl flex items-center justify-center gap-2 font-bold shadow-xs cursor-pointer transition-all text-xs sm:text-sm"
          >
            <Share2 className="w-4 h-4 text-emerald-600" />
            <span>Wire Instructions</span>
          </Button>
        </div>

        {/* 4. Certified Electronic Routing & Clearing Coordinates */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-6 border-b border-gray-100 bg-gray-50/50 flex flex-row items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Building className="w-4 h-4" />
              </div>
              <div>
                <CardTitle className="text-sm sm:text-base font-bold text-gray-900">
                  Electronic Routing & Wire Clearing Details
                </CardTitle>
                <p className="text-xs text-gray-500">Official clearing credentials for direct deposit and domestic/international wires</p>
              </div>
            </div>

            <Button
              size="sm"
              onClick={copyFullWireForm}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8 rounded-xl font-semibold cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 mr-1.5" />
              Copy Full Form
            </Button>
          </CardHeader>

          <CardContent className="p-4 sm:p-6 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Account Title */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Official Account Name</span>
                  <span className="font-bold text-gray-900 text-xs sm:text-sm mt-0.5 block truncate">{current.title}</span>
                </div>
                <button
                  onClick={() => handleCopy(current.title, "Account Name")}
                  className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
                  title="Copy"
                >
                  {copiedLabel === "Account Name" ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {/* Account Number */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Account Number</span>
                  <span className="font-mono font-bold text-gray-900 text-xs sm:text-sm mt-0.5 block">{current.number}</span>
                </div>
                <button
                  onClick={() => handleCopy(current.number, "Account Number")}
                  className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
                  title="Copy"
                >
                  {copiedLabel === "Account Number" ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {/* Routing Number ACH */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">ACH Routing (Direct Deposit)</span>
                  <span className="font-mono font-bold text-gray-900 text-xs sm:text-sm mt-0.5 block">{routingNumber}</span>
                </div>
                <button
                  onClick={() => handleCopy(routingNumber, "ACH Routing Number")}
                  className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
                  title="Copy"
                >
                  {copiedLabel === "ACH Routing Number" ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {/* Fedwire Wire Routing */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Wire Routing Transit (Fedwire)</span>
                  <span className="font-mono font-bold text-gray-900 text-xs sm:text-sm mt-0.5 block">{routingNumber}</span>
                </div>
                <button
                  onClick={() => handleCopy(routingNumber, "Wire Routing Number")}
                  className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
                  title="Copy"
                >
                  {copiedLabel === "Wire Routing Number" ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {/* SWIFT / BIC */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200/80 flex items-center justify-between sm:col-span-2">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">SWIFT / BIC Code (Cross-Border Global Wires)</span>
                  <span className="font-mono font-bold text-gray-900 text-xs sm:text-sm mt-0.5 block">{swiftBic}</span>
                </div>
                <button
                  onClick={() => handleCopy(swiftBic, "SWIFT Code")}
                  className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
                  title="Copy"
                >
                  {copiedLabel === "SWIFT Code" ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-blue-900">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <span>Beneficiary: <strong>{userProfile?.fullName || 'World Bank Client'}</strong> • Priority Commercial Banking, N.A.</span>
              </div>
              <Badge variant="outline" className="bg-white text-blue-700 border-blue-200 font-mono text-[10px] w-fit">
                USD Real-Time Gross Settlement
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* 5. Account Safeguards, Privileges & Capabilities */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-6 border-b border-gray-100 bg-gray-50/50">
            <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Privileges, Safeguards & Account Protection</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 text-xs text-gray-700">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {current.privileges.map((item, idx) => (
                <div key={`priv-${idx}`} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0 stroke-[3]" />
                  <div>
                    <strong className="text-gray-900 block font-semibold">{item.title}</strong>
                    <span className="text-gray-500 leading-relaxed">{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 6. Account Transaction Activity */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-4 px-4 sm:px-6 border-b border-gray-100 bg-gray-50/50">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <CardTitle className="text-sm sm:text-base font-bold text-gray-900">
                  {current.title} Activity
                </CardTitle>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex bg-gray-200/70 p-0.5 rounded-lg text-xs font-semibold">
                  <button
                    onClick={() => setTxFilter('all')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      txFilter === 'all' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setTxFilter('in')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      txFilter === 'in' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Inflow
                  </button>
                  <button
                    onClick={() => setTxFilter('out')}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      txFilter === 'out' ? 'bg-white text-blue-700 shadow-2xs' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Outflow
                  </button>
                </div>

                <Link href="/transaction-history">
                  <span className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer">
                    <span>All Transactions</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-gray-100">
            {filteredTransactions.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-xs">
                No matching transactions found for this account.
              </div>
            ) : (
              filteredTransactions.map((txn, idx) => {
                const isCredit = txn.type === 'in';
                const amountNum = Math.abs(txn.amount);
                return (
                  <div
                    key={txn.id || idx}
                    onClick={() => setLocation(`/receipt/${txn.id || txn.ref}`)}
                    className="p-3.5 sm:p-4 flex items-center justify-between hover:bg-gray-50/80 transition-colors cursor-pointer group"
                    title="View Transaction Details"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isCredit ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                      }`}>
                        {isCredit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors leading-tight">
                          {txn.recipient}
                        </h4>
                        <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{txn.desc}</p>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-gray-400 font-mono">
                          <span>{txn.date} • {txn.time}</span>
                          <span>•</span>
                          <span className="text-emerald-600 font-medium">Ref: {txn.ref}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0 ml-3">
                      <span className={`font-mono font-bold text-xs sm:text-sm ${
                        isCredit ? 'text-emerald-600' : 'text-gray-900'
                      }`}>
                        {isCredit ? `+$${amountNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : `-$${amountNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                      </span>
                      <span className="block text-[10px] text-gray-400 font-mono">USD Cleared</span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
