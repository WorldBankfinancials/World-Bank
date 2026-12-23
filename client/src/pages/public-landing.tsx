import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { BankLogo } from "@/components/BankLogo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ShieldCheck, 
  Globe2, 
  ArrowRight, 
  Building2, 
  TrendingUp, 
  CreditCard, 
  Lock, 
  CheckCircle2, 
  Smartphone, 
  Landmark, 
  DollarSign, 
  ChevronRight, 
  Clock, 
  MapPin, 
  Headphones, 
  Zap, 
  Percent, 
  Check, 
  Shield, 
  ArrowUpRight, 
  ChevronDown, 
  Menu, 
  X,
  UserCheck,
  FileText,
  Award
} from "lucide-react";

export default function PublicLanding() {
  const [, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"personal" | "business">("personal");

  // APY Calculator state
  const [depositAmount, setDepositAmount] = useState<number>(25000);
  const [timeHorizon, setTimeHorizon] = useState<number>(1); // 1, 2, or 3 years

  const apyRate = 0.0485; // 4.85% APY
  const traditionalRate = 0.0005; // 0.05% traditional bank average

  const calculateEarnings = (rate: number, years: number) => {
    const total = depositAmount * Math.pow(1 + rate / 365, 365 * years);
    return {
      total,
      interest: Math.max(0, total - depositAmount)
    };
  };

  const wbEarnings = calculateEarnings(apyRate, timeHorizon);
  const traditionalEarnings = calculateEarnings(traditionalRate, timeHorizon);
  const diffInterest = wbEarnings.interest - traditionalEarnings.interest;

  // Active FX Rates
  const liveRates = [
    { pair: "EUR / USD", rate: "1.0892", change: "+0.14%", up: true },
    { pair: "GBP / USD", rate: "1.2745", change: "+0.22%", up: true },
    { pair: "USD / JPY", rate: "151.30", change: "-0.08%", up: false },
    { pair: "USD / CHF", rate: "0.8841", change: "+0.05%", up: true },
    { pair: "USD / CAD", rate: "1.3520", change: "-0.11%", up: false },
    { pair: "AUD / USD", rate: "0.6580", change: "+0.31%", up: true }
  ];

  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: "How are my deposits protected at World Bank?",
      a: "All personal and business deposit accounts are insured by the Federal Deposit Insurance Corporation (FDIC) up to $250,000 per depositor, for each account ownership category. Your funds are protected by the full faith and credit of the United States Government."
    },
    {
      q: "What are the account opening requirements for new customers?",
      a: "Applying online takes less than 3 minutes. You will need a valid government-issued photo ID (Driver's License, State ID, or Passport), Social Security Number or Tax Identification Number, and a verifiable residential address."
    },
    {
      q: "How fast do domestic wire transfers and SWIFT international payments settle?",
      a: "Domestic wire transfers clear via the Federal Reserve Fedwire® Funds Service in real-time within minutes during operating hours. Outward international SWIFT wires typically clear same-day or within 24 hours via direct ISO 20022 correspondent rails."
    },
    {
      q: "Are there any monthly service fees or ATM surcharges?",
      a: "World Bank Checking has $0 monthly service fees when maintaining an active relationship or setting up qualifying direct deposits. Clients also enjoy fee-free access at over 65,000 participating network ATMs across the United States."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* ─── 1. TOP UTILITY BAR (Official US Bank Header Structure) ─── */}
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Left Segment Tabs */}
          <div className="flex items-center space-x-5 text-[11px] sm:text-xs">
            <span className="font-semibold text-white border-b-2 border-blue-500 pb-0.5 cursor-pointer">
              Personal
            </span>
            <span className="hover:text-white transition-colors cursor-pointer text-slate-400">
              Business
            </span>
            <span className="hover:text-white transition-colors cursor-pointer text-slate-400 hidden md:inline">
              Commercial Treasury
            </span>
            <span className="hover:text-white transition-colors cursor-pointer text-slate-400 hidden lg:inline">
              Private Wealth
            </span>
          </div>

          {/* Right Trust & Help Links */}
          <div className="flex items-center space-x-4 text-[11px]">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Status: Active</span>
            </span>
            <span className="text-slate-700 hidden sm:inline">|</span>
            <span className="hidden sm:inline text-slate-300 font-medium">
              Member FDIC • Cert #33918
            </span>
            <span className="text-slate-700 hidden sm:inline">|</span>
            <Link href="/find-branches" className="hover:text-white transition-colors flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              <span className="hidden sm:inline">ATMs & Branches</span>
            </Link>
            <span className="text-slate-700">|</span>
            <Link href="/customer-support" className="hover:text-white transition-colors flex items-center gap-1">
              <Headphones className="w-3 h-3 text-slate-400" />
              <span>Support</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ─── 2. MAIN NAVIGATION BAR ─── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
          {/* Bank Logo */}
          <div className="flex items-center space-x-6">
            <Link href="/" className="flex items-center gap-3 cursor-pointer">
              <BankLogo size="md" />
              <div className="flex flex-col">
                <span className="font-black text-slate-900 text-lg tracking-tight leading-none">
                  WORLD BANK
                </span>
                <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase mt-0.5">
                  National Association • Est. 1944
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-6 text-sm font-semibold text-slate-700 pl-4 border-l border-slate-200">
              <Link href="/accounts" className="hover:text-blue-700 transition-colors">
                Checking & Savings
              </Link>
              <Link href="/cards" className="hover:text-blue-700 transition-colors">
                Credit Cards
              </Link>
              <Link href="/wealth-management" className="hover:text-blue-700 transition-colors">
                Wealth Management
              </Link>
              <Link href="/services" className="hover:text-blue-700 transition-colors">
                Commercial Services
              </Link>
              <Link href="/about" className="hover:text-blue-700 transition-colors">
                About Us
              </Link>
            </nav>
          </div>

          {/* Action Buttons */}
          <div className="hidden sm:flex items-center space-x-3">
            <Link href="/login">
              <Button
                variant="outline"
                className="h-10 px-5 text-xs font-bold text-slate-800 border-slate-300 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button
                className="h-10 px-5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <span>Open an Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-2.5 text-sm font-semibold text-slate-800">
              <Link href="/accounts" className="p-2 hover:bg-slate-50 rounded-lg">Checking & Savings</Link>
              <Link href="/cards" className="p-2 hover:bg-slate-50 rounded-lg">Credit Cards</Link>
              <Link href="/wealth-management" className="p-2 hover:bg-slate-50 rounded-lg">Wealth Management</Link>
              <Link href="/services" className="p-2 hover:bg-slate-50 rounded-lg">Commercial Services</Link>
              <Link href="/about" className="p-2 hover:bg-slate-50 rounded-lg">About Us</Link>
              <Link href="/customer-support" className="p-2 hover:bg-slate-50 rounded-lg">Customer Support</Link>
            </nav>
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              <Link href="/login" className="w-full">
                <Button variant="outline" className="w-full justify-center h-10 font-bold text-xs">
                  Sign In
                </Button>
              </Link>
              <Link href="/register" className="w-full">
                <Button className="w-full justify-center h-10 font-bold bg-blue-600 text-white text-xs">
                  Open an Account
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ─── 3. HERO SECTION (Classic Institutional Banking Split Layout) ─── */}
      <section className="relative bg-gradient-to-b from-white via-slate-50/80 to-slate-100 border-b border-slate-200/80 py-12 md:py-20 overflow-hidden">
        {/* Subtle decorative background elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column: Value Proposition & Authority */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-semibold">
                <Award className="w-3.5 h-3.5 text-blue-600" />
                <span>Ranked #1 for Digital Banking Security & Client Trust</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-5xl font-black text-slate-900 tracking-tight leading-[1.15]">
                Banking Built For <br className="hidden sm:inline" />
                <span className="text-blue-700">What’s Ahead.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Experience institutional-grade checking with $0 monthly maintenance fees, 4.85% APY high-yield savings, and same-day Fedwire® funds clearing.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link href="/register">
                  <Button
                    size="lg"
                    className="h-12 px-7 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-sm cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>Open an Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/accounts">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 px-7 bg-white hover:bg-slate-50 text-slate-800 border-slate-300 font-bold text-sm rounded-xl cursor-pointer"
                  >
                    Compare Accounts
                  </Button>
                </Link>
              </div>

              {/* Trust Indicators Strip */}
              <div className="pt-6 border-t border-slate-200/80 grid grid-cols-3 gap-4 text-xs">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-900 block">Member FDIC</span>
                    <span className="text-slate-500 text-[11px]">Insured up to $250,000</span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-900 block">Zero Surcharges</span>
                    <span className="text-slate-500 text-[11px]">65,000+ Fee-Free ATMs</span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-900 block">Real-Time Wires</span>
                    <span className="text-slate-500 text-[11px]">Fedwire® & SWIFT Rails</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Authentic US Bank Sign-In & Quick Apply Card */}
            <div className="lg:col-span-5">
              <Card className="bg-white rounded-3xl shadow-xl border border-slate-200/90 overflow-hidden">
                <div className="bg-slate-900 text-white p-5 sm:p-6 text-center">
                  <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider block mb-1">
                    Digital Banking Access
                  </span>
                  <h2 className="text-xl font-bold tracking-tight text-white">
                    Sign In to Your Account
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Secure 256-bit encrypted online & mobile banking portal
                  </p>
                </div>

                <CardContent className="p-6 space-y-4">
                  {/* Account Type Selector Tab */}
                  <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setActiveTab("personal")}
                      className={`py-2 rounded-lg transition-all cursor-pointer ${
                        activeTab === "personal"
                          ? "bg-white text-blue-700 shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Personal Banking
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("business")}
                      className={`py-2 rounded-lg transition-all cursor-pointer ${
                        activeTab === "business"
                          ? "bg-white text-blue-700 shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Business & Treasury
                    </button>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">
                        Username / Online ID
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your username"
                        defaultValue="client@worldbank.com"
                        className="w-full h-11 px-3.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-600 focus:bg-white focus:outline-hidden font-medium text-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-700">
                          Password
                        </label>
                        <Link href="/login" className="text-[11px] text-blue-600 hover:text-blue-700 font-semibold">
                          Forgot Password?
                        </Link>
                      </div>
                      <input
                        type="password"
                        placeholder="Enter your password"
                        defaultValue="••••••••••••"
                        className="w-full h-11 px-3.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-600 focus:bg-white focus:outline-hidden font-medium text-slate-900 font-mono"
                      />
                    </div>
                  </div>

                  <Link href="/login" className="block pt-1">
                    <Button
                      className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Sign In to Digital Banking</span>
                    </Button>
                  </Link>

                  <div className="pt-4 border-t border-slate-100 text-center space-y-2">
                    <span className="text-xs text-slate-500 block">
                      Not enrolled in digital banking yet?
                    </span>
                    <Link href="/register">
                      <Button
                        variant="outline"
                        className="w-full h-10 border-slate-300 text-slate-800 hover:bg-slate-50 font-bold text-xs rounded-xl cursor-pointer"
                      >
                        Open a New Account (3 Min)
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>

          </div>
        </div>
      </section>

      {/* ─── 4. LIVE FX & TREASURY RATES TICKER ─── */}
      <div className="bg-white border-b border-slate-200 py-3 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto gap-6 scrollbar-none text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-700 whitespace-nowrap flex-shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Real-Time Interbank Rates:</span>
          </div>

          <div className="flex items-center gap-6 overflow-x-auto py-1">
            {liveRates.map((r) => (
              <div key={r.pair} className="flex items-center gap-2 whitespace-nowrap flex-shrink-0 font-mono text-xs">
                <span className="text-slate-600 font-sans font-semibold">{r.pair}</span>
                <span className="font-bold text-slate-900">{r.rate}</span>
                <span className={`text-[10px] font-bold ${r.up ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {r.change}
                </span>
              </div>
            ))}
          </div>

          <Link href="/exchange" className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap flex-shrink-0">
            View All FX →
          </Link>
        </div>
      </div>

      {/* ─── 5. CORE BANKING PRODUCTS GRID ─── */}
      <section className="py-16 md:py-20 bg-slate-50/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs px-3 py-1 font-bold">
              Account Solutions
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Comprehensive Financial Products
            </h2>
            <p className="text-sm text-slate-600">
              Designed for individual depositors, high-growth enterprises, and institutional treasuries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* 1. Everyday Checking */}
            <Card className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-400 transition-all p-6 flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <Badge variant="outline" className="text-[10px] bg-slate-50 text-slate-700 border-slate-200 mb-2">
                    Primary Everyday
                  </Badge>
                  <h3 className="text-lg font-bold text-slate-900">
                    Checking Account
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    $0 monthly maintenance fee, direct deposit up to 2 days early, and worldwide contactless Visa Platinum Debit card.
                  </p>
                </div>
                <div className="space-y-1.5 pt-2 text-xs text-slate-700">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>$0 Monthly Maintenance Fee</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>65,000+ Fee-Free ATMs</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Instant Digital Card Freeze</span>
                  </div>
                </div>
              </div>
              <div className="pt-6">
                <Link href="/register">
                  <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold h-10 cursor-pointer">
                    Open Checking
                  </Button>
                </Link>
              </div>
            </Card>

            {/* 2. High-Yield Savings */}
            <Card className="bg-white rounded-2xl border border-blue-200 shadow-xs hover:shadow-md hover:border-blue-500 transition-all p-6 flex flex-col justify-between relative group">
              <div className="absolute top-4 right-4">
                <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  4.85% APY
                </span>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 mb-2">
                    High Yield
                  </Badge>
                  <h3 className="text-lg font-bold text-slate-900">
                    High-Yield Savings
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Earn more than 9x the national bank average with automatic round-ups and daily compounding interest.
                  </p>
                </div>
                <div className="space-y-1.5 pt-2 text-xs text-slate-700">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>4.85% Annual Percentage Yield</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>No Lock-In Periods or Penalties</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Full FDIC Insurance Backing</span>
                  </div>
                </div>
              </div>
              <div className="pt-6">
                <Link href="/register">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold h-10 cursor-pointer">
                    Start Saving
                  </Button>
                </Link>
              </div>
            </Card>

            {/* 3. Commercial & Business Banking */}
            <Card className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-400 transition-all p-6 flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <Badge variant="outline" className="text-[10px] bg-slate-50 text-slate-700 border-slate-200 mb-2">
                    Commercial & SMB
                  </Badge>
                  <h3 className="text-lg font-bold text-slate-900">
                    Business Banking
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Full corporate treasury services with same-day Fedwire® settlements, multi-user role permissions, and merchant processing.
                  </p>
                </div>
                <div className="space-y-1.5 pt-2 text-xs text-slate-700">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Fedwire & SWIFT ISO 20022 Rails</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Automated Payroll & Tax Filing</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Commercial Revolving Credit</span>
                  </div>
                </div>
              </div>
              <div className="pt-6">
                <Link href="/business-banking">
                  <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold h-10 cursor-pointer">
                    Business Solutions
                  </Button>
                </Link>
              </div>
            </Card>

            {/* 4. Private Wealth Management */}
            <Card className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-400 transition-all p-6 flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Landmark className="w-6 h-6" />
                </div>
                <div>
                  <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-800 border-amber-200 mb-2">
                    Private Client
                  </Badge>
                  <h3 className="text-lg font-bold text-slate-900">
                    Wealth Management
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Dedicated Chartered Financial Analysts (CFA), bespoke Lombard credit lines, and cross-border trust planning.
                  </p>
                </div>
                <div className="space-y-1.5 pt-2 text-xs text-slate-700">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Dedicated Private Client Advisor</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Asset-Backed Lombard Credit</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Dynasty Trust & Estate Structuring</span>
                  </div>
                </div>
              </div>
              <div className="pt-6">
                <Link href="/wealth-management">
                  <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold h-10 cursor-pointer">
                    Wealth Advisory
                  </Button>
                </Link>
              </div>
            </Card>
          </div>

        </div>
      </section>

      {/* ─── 6. APY INTEREST GROWTH CALCULATOR ─── */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <Card className="rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
            <div className="p-6 sm:p-10 space-y-8">
              <div className="text-center max-w-xl mx-auto space-y-2">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block">
                  Interest Yield Simulator
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  See What You Earn with 4.85% APY
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Calculate your guaranteed returns backed by full FDIC statutory insurance protection.
                </p>
              </div>

              {/* Calculator Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-2">
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-bold text-slate-700">Initial Deposit Amount</label>
                      <span className="font-mono font-black text-base text-blue-700">
                        ${depositAmount.toLocaleString()} USD
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {[5000, 25000, 100000, 250000].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setDepositAmount(val)}
                          className={`py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                            depositAmount === val
                              ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          ${val >= 1000 ? `${val / 1000}k` : val}
                        </button>
                      ))}
                    </div>

                    <input
                      type="range"
                      min={1000}
                      max={250000}
                      step={1000}
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(Number(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-2">Savings Time Horizon</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[1, 2, 3].map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setTimeHorizon(yr)}
                          className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                            timeHorizon === yr
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {yr} {yr === 1 ? 'Year' : 'Years'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Results Card */}
                <div className="bg-slate-900 text-white p-6 sm:p-7 rounded-2xl shadow-md space-y-4">
                  <div>
                    <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider block">
                      Total Interest Earned (4.85% APY)
                    </span>
                    <div className="text-3xl sm:text-4xl font-black font-mono mt-1 text-white">
                      +${wbEarnings.interest.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <span className="text-xs text-slate-400 mt-0.5 block font-mono">
                      Projected Total Balance: ${wbEarnings.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>Traditional Bank (0.05% Avg):</span>
                      <span className="font-mono font-medium">${traditionalEarnings.interest.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-400 font-bold">
                      <span>Extra With World Bank:</span>
                      <span className="font-mono">+${diffInterest.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  <Link href="/register" className="block pt-2">
                    <Button className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs h-10 rounded-xl cursor-pointer">
                      Open High-Yield Savings
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* ─── 7. SECURITY & COMPLIANCE STATUTORY BANNER ─── */}
      <section className="py-14 bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-white text-base">Federal Deposit Insurance</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Every eligible deposit account is protected up to $250,000 under federal law through FDIC Certificate #33918.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center flex-shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-white text-base">256-Bit TLS Bank Security</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Military-grade encryption, biometric multi-factor authentication, and proactive fraud prevention algorithms.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center flex-shrink-0">
                <Globe2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-white text-base">Fedwire® & SWIFT Network</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Direct connection into Federal Reserve Bank routing systems and global ISO 20022 clearing gateways.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 8. FREQUENTLY ASKED QUESTIONS ─── */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Clear answers regarding account security, deposits, and transfers.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between text-left font-bold text-sm text-slate-900 hover:text-blue-700 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${
                      expandedFaq === idx ? "rotate-180 text-blue-600" : ""
                    }`}
                  />
                </button>
                {expandedFaq === idx && (
                  <div className="px-4 pb-5 sm:px-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 9. CALL TO ACTION STRIP ─── */}
      <section className="py-12 bg-blue-700 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
            Ready to Experience Institutional Banking?
          </h3>
          <p className="text-xs sm:text-sm text-blue-100 max-w-lg mx-auto">
            Open your World Bank account online in under 3 minutes with zero account minimums and $0 monthly maintenance fees.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link href="/register">
              <Button
                size="lg"
                className="h-11 px-6 bg-white hover:bg-slate-100 text-blue-800 font-bold text-xs rounded-xl shadow-md cursor-pointer"
              >
                Open an Account
              </Button>
            </Link>
            <Link href="/login">
              <Button
                variant="outline"
                size="lg"
                className="h-11 px-6 bg-transparent hover:bg-blue-800 text-white border-white/40 font-bold text-xs rounded-xl cursor-pointer"
              >
                Sign In to Banking
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 10. INSTITUTIONAL FOOTER ─── */}
      <footer className="bg-slate-950 text-slate-400 text-xs py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="col-span-2 space-y-3">
              <div className="flex items-center gap-2.5">
                <BankLogo size="sm" />
                <span className="font-bold text-white text-base tracking-tight">WORLD BANK</span>
              </div>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                World Bank Group, National Association. Providing premier personal banking, commercial treasury management, and private wealth solutions.
              </p>
              <div className="text-[11px] text-slate-500 font-mono pt-1">
                Headquarters: 1818 H Street NW, Washington, D.C. 20433
              </div>
            </div>

            <div className="space-y-2.5">
              <span className="font-bold text-white block">Products</span>
              <ul className="space-y-1.5 text-[11px]">
                <li><Link href="/accounts" className="hover:text-white transition-colors">Checking Accounts</Link></li>
                <li><Link href="/accounts" className="hover:text-white transition-colors">High-Yield Savings</Link></li>
                <li><Link href="/cards" className="hover:text-white transition-colors">Credit & Debit Cards</Link></li>
                <li><Link href="/services" className="hover:text-white transition-colors">Bill Pay & Utilities</Link></li>
                <li><Link href="/exchange" className="hover:text-white transition-colors">Foreign Exchange</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <span className="font-bold text-white block">Commercial</span>
              <ul className="space-y-1.5 text-[11px]">
                <li><Link href="/business-banking" className="hover:text-white transition-colors">Treasury Solutions</Link></li>
                <li><Link href="/wealth-management" className="hover:text-white transition-colors">Wealth Advisory</Link></li>
                <li><Link href="/transfer" className="hover:text-white transition-colors">Fedwire® Transfers</Link></li>
                <li><Link href="/international-transfer" className="hover:text-white transition-colors">SWIFT ISO 20022</Link></li>
                <li><Link href="/statements-reports" className="hover:text-white transition-colors">Audited Statements</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <span className="font-bold text-white block">Company & Legal</span>
              <ul className="space-y-1.5 text-[11px]">
                <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Banking Agreement</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Notice</Link></li>
                <li><Link href="/security-center" className="hover:text-white transition-colors">Security Center</Link></li>
                <li><Link href="/admin-login" className="hover:text-white transition-colors">Staff Portal</Link></li>
              </ul>
            </div>
          </div>

          {/* Statutory Regulatory Disclosures */}
          <div className="pt-8 border-t border-slate-900 text-[11px] text-slate-400 space-y-3 leading-relaxed">
            <div className="flex flex-wrap items-center gap-4 text-slate-300 font-semibold">
              <span>Member FDIC</span>
              <span>•</span>
              <span>Equal Housing Lender ⌂</span>
              <span>•</span>
              <span>Federal Reserve System Direct Participant</span>
              <span>•</span>
              <span>Routing Transit #: 021000021</span>
            </div>

            <p>
              Depository products are offered by World Bank Group, N.A., Member FDIC. Credit and loan products are subject to credit approval. Investment and treasury advisory services are offered through World Bank Wealth Management, a division of World Bank Group, N.A.
            </p>

            <p className="text-slate-400">
              © {new Date().getFullYear()} World Bank Group, National Association. All rights reserved. World Bank, the Bank Logo, and related marks are registered trademarks of World Bank Group, N.A.
            </p>
          </div>

        </div>
      </footer>
    </div>
  );
}
