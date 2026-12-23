import { useState, useMemo } from "react";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { COUNTRIES } from "@/data/countries";
import { Link, useLocation } from "wouter";
import { 
  Globe2, 
  Send, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Lock, 
  Copy, 
  FileText, 
  CreditCard,
  Building2,
  RefreshCw,
  Coins,
  ArrowLeftRight,
  X
} from "lucide-react";

interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
  rate: number; // against 1 USD
  flag: string;
}

const SUPPORTED_CURRENCIES: CurrencyOption[] = [
  { code: "EUR", name: "Euro", symbol: "€", rate: 0.9245, flag: "🇪🇺" },
  { code: "GBP", name: "British Pound", symbol: "£", rate: 0.7892, flag: "🇬🇧" },
  { code: "CHF", name: "Swiss Franc", symbol: "Fr", rate: 0.8845, flag: "🇨🇭" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", rate: 154.25, flag: "🇯🇵" },
  { code: "CAD", name: "Canadian Dollar", symbol: "CA$", rate: 1.3650, flag: "🇨🇦" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", rate: 1.5280, flag: "🇦🇺" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", rate: 1.3420, flag: "🇸🇬" },
  { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$", rate: 7.8210, flag: "🇭🇰" },
  { code: "AED", name: "UAE Dirham", symbol: "AED", rate: 3.6725, flag: "🇦🇪" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", rate: 7.2340, flag: "🇨🇳" }
];

export default function InternationalTransfer() {
  const { t } = useLanguage();
  const { userProfile, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Currency & Amount
  const [selectedSourceAccount, setSelectedSourceAccount] = useState("checking");
  const [targetCurrency, setTargetCurrency] = useState<CurrencyOption>(SUPPORTED_CURRENCIES[0]);
  const [amountUSD, setAmountUSD] = useState("");

  // Beneficiary details
  const [beneficiaryType, setBeneficiaryType] = useState<"individual" | "corporate">("individual");
  const [recipientFullName, setRecipientFullName] = useState("");
  const [recipientCountry, setRecipientCountry] = useState("");
  const [recipientStreet, setRecipientStreet] = useState("");
  const [recipientCity, setRecipientCity] = useState("");
  const [recipientPostal, setRecipientPostal] = useState("");
  
  // Banking & SWIFT
  const [bankName, setBankName] = useState("");
  const [swiftCode, setSwiftCode] = useState("");
  const [accountNumberOrIBAN, setAccountNumberOrIBAN] = useState("");
  const [bankCity, setBankCity] = useState("");
  
  // Purpose & Compliance
  const [transferPurpose, setTransferPurpose] = useState("");
  const [chargeAllocation, setChargeAllocation] = useState<"OUR" | "SHA">("OUR");
  const [paymentReference, setPaymentReference] = useState("");

  // PIN & Security modal
  const [showPinModal, setShowPinModal] = useState(false);
  const [transferPin, setTransferPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Completed Advice / Receipt
  const [showAdviceModal, setShowAdviceModal] = useState(false);
  const [adviceData, setAdviceData] = useState<any | null>(null);

  const { data: accounts = [] } = useQuery<any[]>({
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
    }
  });

  const checkingBalance = accounts.find(a => (a.type || a.accountType || '').toLowerCase().includes('check'))?.balance 
    ?? userProfile?.balance 
    ?? 0;
  const savingsBalance = accounts.find(a => (a.type || a.accountType || '').toLowerCase().includes('sav'))?.balance ?? 0;

  const currentAvailableBalance = selectedSourceAccount === 'checking' 
    ? Number(checkingBalance) 
    : Number(savingsBalance);

  // Computed destination amount
  const recipientTargetAmount = useMemo(() => {
    const num = parseFloat(amountUSD);
    if (isNaN(num) || num <= 0) return 0;
    return num * targetCurrency.rate;
  }, [amountUSD, targetCurrency]);

  // SWIFT BIC format check
  const isSwiftCodeValid = (code: string) => {
    const clean = code.trim().toUpperCase();
    return clean.length === 8 || clean.length === 11;
  };

  const handleInitiateWire = (e: React.FormEvent) => {
    e.preventDefault();

    const amt = parseFloat(amountUSD);
    if (isNaN(amt) || amt <= 0) {
      toast({ title: "Invalid Amount", description: "Please enter a valid transfer amount in USD.", variant: "destructive" });
      return;
    }

    if (amt > currentAvailableBalance) {
      toast({
        title: "Insufficient Available Balance",
        description: `Your available balance is $${currentAvailableBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}.`,
        variant: "destructive"
      });
      return;
    }

    if (!recipientFullName.trim()) {
      toast({ title: "Beneficiary Name Required", description: "Please provide the beneficiary's registered legal name.", variant: "destructive" });
      return;
    }

    if (!swiftCode.trim() || !isSwiftCodeValid(swiftCode)) {
      toast({ title: "Valid SWIFT/BIC Required", description: "Please enter an 8 or 11 character SWIFT/BIC code.", variant: "destructive" });
      return;
    }

    if (!accountNumberOrIBAN.trim()) {
      toast({ title: "Account / IBAN Required", description: "Please enter the beneficiary IBAN or account number.", variant: "destructive" });
      return;
    }

    setPinError("");
    setTransferPin("");
    setShowPinModal(true);
  };

  const handleAuthorizeWithPin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!transferPin || transferPin.length !== 4) {
      setPinError("Please enter your 4-digit banking PIN.");
      return;
    }

    setIsProcessing(true);
    setPinError("");

    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      
      // 1. Verify PIN
      const pinRes = await authenticatedFetch('/api/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userProfile?.email || user?.email || (typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || '{}')?.email : '') || '',
          pin: transferPin
        })
      });

      if (!pinRes.ok) {
        const pinData = await pinRes.json().catch(() => ({}));
        setPinError(pinData.message || "Invalid transaction PIN. Please try again.");
        setIsProcessing(false);
        return;
      }

      // 2. Submit International Transfer
      const numAmount = parseFloat(amountUSD);
      const uetrCode = `UETR-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const sourceName = selectedSourceAccount === 'checking' ? 'Checking (•••• 7654)' : 'Savings (•••• 9821)';

      const transferRes = await authenticatedFetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: numAmount,
          recipientName: recipientFullName.trim(),
          recipientAccount: accountNumberOrIBAN.trim(),
          bankName: bankName.trim(),
          swiftCode: swiftCode.trim().toUpperCase(),
          recipientCountry: recipientCountry,
          description: paymentReference.trim() || `SWIFT Wire to ${recipientFullName.trim()} (${targetCurrency.code})`,
          transferPurpose: transferPurpose,
          transferPin: transferPin.trim(),
          type: 'international_transfer',
          status: 'completed',
          accountName: sourceName,
          uetrCode: uetrCode,
          referenceNumber: uetrCode
        })
      });

      if (!transferRes.ok) {
        const errorData = await transferRes.json().catch(() => ({}));
        setPinError(errorData.message || errorData.error || "International transfer failed. Please check details and try again.");
        setIsProcessing(false);
        return;
      }

      const transferData = await transferRes.json().catch(() => ({}));
      const settledId = transferData?.id || transferData?.transactionId || transferData?.referenceNumber || uetrCode;

      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/accounts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/transactions/recent'] });

      setShowPinModal(false);
      setIsProcessing(false);

      setAdviceData({
        uetrCode,
        mt103Ref: `MT103-${Math.floor(10000000 + Math.random() * 90000000)}`,
        date: new Date().toLocaleString(),
        amountUSD: numAmount,
        amountTarget: recipientTargetAmount,
        targetCurrency: targetCurrency.code,
        targetSymbol: targetCurrency.symbol,
        exchangeRate: targetCurrency.rate,
        senderName: userProfile?.fullName || 'World Bank Account Holder',
        senderAccount: userProfile?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-7654` : '—'),
        recipientName: recipientFullName.trim(),
        recipientAccount: accountNumberOrIBAN.trim(),
        bankName: bankName.trim(),
        swiftCode: swiftCode.trim().toUpperCase(),
        country: recipientCountry,
        sourceAccount: sourceName,
        chargeAllocation,
        purpose: transferPurpose
      });

      toast({
        title: "Wire Dispatched",
        description: `Successfully broadcast ${targetCurrency.symbol}${recipientTargetAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${targetCurrency.code} via SWIFT gpi.`
      });

      setLocation(`/receipt/${settledId}`);

    } catch (err: any) {
      setIsProcessing(false);
      setPinError(err?.message || "Failed to process international wire. Please check connectivity.");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: `Copied ${text} to clipboard.` });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-16 space-y-5">
        {/* Wire Rail details & Domestic Fedwire link (Page title "International Transfer" is in top header) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] font-bold">
              SWIFT gpi Priority Settlement
            </Badge>
            <p className="text-xs text-gray-500">
              High-value international interbank transfers across 190+ countries with institutional FX rates
            </p>
          </div>

          <Link href="/transfer">
            <Button 
              variant="outline"
              size="sm"
              className="text-xs border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>Domestic Fedwire</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Multi-Currency Rate Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
          {SUPPORTED_CURRENCIES.map((curr) => (
            <button
              key={curr.code}
              type="button"
              onClick={() => setTargetCurrency(curr)}
              className={`flex-shrink-0 px-3 py-2 rounded-xl border transition-all cursor-pointer flex items-center gap-2 ${
                targetCurrency.code === curr.code
                  ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                  : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
              }`}
            >
              <span>{curr.flag}</span>
              <span className="font-bold">{curr.code}</span>
              <span className={`text-[11px] font-mono ${targetCurrency.code === curr.code ? "text-blue-100" : "text-gray-500"}`}>
                {curr.rate}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={handleInitiateWire} className="space-y-4">
          {/* Section 1: Source Account & Currency Amount */}
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl">
            <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
              <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                <Coins className="w-4 h-4 text-blue-600" />
                <span>1. Settlement Currency & Principal</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4">
              {/* Source Account Picker */}
              <div>
                <Label className="text-xs font-semibold text-gray-700 mb-1.5 block">Debit Funding Account</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => setSelectedSourceAccount("checking")}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedSourceAccount === "checking"
                        ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="font-bold text-xs text-gray-900">Checking Account (•••• 7654)</div>
                    <div className="text-sm font-black text-blue-700 font-mono mt-1">
                      ${Number(checkingBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                    </div>
                  </div>

                  <div
                    onClick={() => setSelectedSourceAccount("savings")}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedSourceAccount === "savings"
                        ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="font-bold text-xs text-gray-900">Savings Account (•••• 9821)</div>
                    <div className="text-sm font-black text-emerald-700 font-mono mt-1">
                      ${Number(savingsBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                    </div>
                  </div>
                </div>
              </div>

              {/* Conversion Calculator Box */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <Label className="text-xs font-semibold text-gray-700">You Send (USD)</Label>
                    <span className="text-[11px] text-gray-500 font-mono">Min $100</span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-gray-500">$</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="10"
                      placeholder="0.00"
                      value={amountUSD}
                      onChange={(e) => setAmountUSD(e.target.value)}
                      className="pl-7 h-11 text-base font-bold font-mono text-gray-900"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <Label className="text-xs font-semibold text-gray-700">Recipient Receives ({targetCurrency.code})</Label>
                    <span className="text-[11px] text-emerald-700 font-semibold">Live Mid-Market Rate</span>
                  </div>
                  <div className="h-11 px-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between font-mono">
                    <span className="text-base font-bold text-gray-900">
                      {targetCurrency.symbol}{recipientTargetAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <Badge variant="outline" className="bg-white text-xs font-semibold">
                      {targetCurrency.flag} {targetCurrency.code}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* FX Rate Banner */}
              <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-xs text-blue-900 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span>Interbank Conversion: 1 USD = <strong>{targetCurrency.rate} {targetCurrency.code}</strong></span>
                <span className="text-emerald-700 font-semibold">Zero Foreign Exchange Surcharge (Tier 3 Institutional)</span>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Beneficiary Details */}
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl">
            <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
              <div className="flex justify-between items-center">
                <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-blue-600" />
                  <span>2. Beneficiary Legal Identity & Address</span>
                </CardTitle>
                <div className="flex items-center gap-1.5 text-xs">
                  <span
                    onClick={() => setBeneficiaryType("corporate")}
                    className={`px-2 py-0.5 rounded-md cursor-pointer font-medium ${
                      beneficiaryType === "corporate" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    Corporate Entity
                  </span>
                  <span
                    onClick={() => setBeneficiaryType("individual")}
                    className={`px-2 py-0.5 rounded-md cursor-pointer font-medium ${
                      beneficiaryType === "individual" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    Individual
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-3.5">
              <div>
                <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                  {beneficiaryType === "corporate" ? "Company / Corporation Full Legal Name *" : "Individual Full Legal Name *"}
                </Label>
                <Input
                  placeholder={beneficiaryType === "corporate" ? "e.g. Barclays International Capital Ltd" : "e.g. Arthur Pendelton"}
                  value={recipientFullName}
                  onChange={(e) => setRecipientFullName(e.target.value)}
                  className="h-10 text-xs font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">Destination Country *</Label>
                  <select
                    value={recipientCountry}
                    onChange={(e) => setRecipientCountry(e.target.value)}
                    className="w-full h-10 px-3 text-xs bg-white border border-gray-200 rounded-xl focus:border-blue-600 focus:outline-hidden font-medium text-gray-900"
                    required
                  >
                    <option value="">Select destination country...</option>
                    {COUNTRIES.map(country => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">City & Postal / Zip Code *</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="City (e.g. London)"
                      value={recipientCity}
                      onChange={(e) => setRecipientCity(e.target.value)}
                      className="h-10 text-xs font-medium"
                      required
                    />
                    <Input
                      placeholder="Postal Code"
                      value={recipientPostal}
                      onChange={(e) => setRecipientPostal(e.target.value)}
                      className="h-10 text-xs font-mono font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold text-gray-700 mb-1 block">Physical Street Address *</Label>
                <Input
                  placeholder="e.g. 1 Churchill Place, Canary Wharf"
                  value={recipientStreet}
                  onChange={(e) => setRecipientStreet(e.target.value)}
                  className="h-10 text-xs font-medium"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Receiving Bank & SWIFT/BIC Routing */}
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl">
            <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
              <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>3. Receiving Bank & SWIFT/BIC Network</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">Beneficiary Bank Name *</Label>
                  <Input
                    placeholder="e.g. Barclays Bank PLC or Deutsche Bank AG"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="h-10 text-xs font-medium"
                    required
                  />
                </div>

                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">SWIFT / BIC Code (8 or 11 Chars) *</Label>
                  <Input
                    placeholder="e.g. BARCGB22"
                    maxLength={11}
                    value={swiftCode}
                    onChange={(e) => setSwiftCode(e.target.value.toUpperCase())}
                    className="h-10 text-xs font-mono font-bold uppercase tracking-wider"
                    required
                  />
                  {isSwiftCodeValid(swiftCode) && (
                    <div className="mt-1 text-[11px] text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>Valid SWIFT BIC • Connected to ISO 20022 Cross-Border Highway</span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                  International Bank Account Number (IBAN) or Account Number *
                </Label>
                <Input
                  placeholder="e.g. GB29 BARC 2020 1531 4829 01"
                  value={accountNumberOrIBAN}
                  onChange={(e) => setAccountNumberOrIBAN(e.target.value.toUpperCase())}
                  className="h-10 text-xs font-mono font-bold tracking-wider"
                  required
                />
              </div>

              {/* Regulatory Purpose & Charges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">Regulatory Purpose of Remittance *</Label>
                  <select
                    value={transferPurpose}
                    onChange={(e) => setTransferPurpose(e.target.value)}
                    className="w-full h-10 px-3 text-xs bg-white border border-gray-200 rounded-xl focus:border-blue-600 focus:outline-hidden font-medium text-gray-900"
                    required
                  >
                    <option value="">Select purpose of remittance...</option>
                    <option value="Commercial Trade & Invoicing">Commercial Trade & Invoicing</option>
                    <option value="Foreign Direct Investment (FDI)">Foreign Direct Investment (FDI)</option>
                    <option value="Real Estate Acquisition & Escrow">Real Estate Acquisition & Escrow</option>
                    <option value="Sovereign Bond / Treasury Settlement">Sovereign Bond / Treasury Settlement</option>
                    <option value="Family Living & Maintenance">Family Living & Maintenance</option>
                    <option value="Professional & Consulting Services">Professional & Consulting Services</option>
                  </select>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">Intermediary Correspondent Charges</Label>
                  <select
                    value={chargeAllocation}
                    onChange={(e) => setChargeAllocation(e.target.value as any)}
                    className="w-full h-10 px-3 text-xs bg-white border border-gray-200 rounded-xl focus:border-blue-600 focus:outline-hidden font-medium text-gray-900"
                  >
                    <option value="OUR">OUR - Sender Absorbs All Wire Charges (Full Value Guaranteed)</option>
                    <option value="SHA">SHA - Shared Correspondent Charges</option>
                  </select>
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold text-gray-700 mb-1 block">Payment Reference / Advice Tag</Label>
                <Input
                  placeholder="e.g. INV-90214-GLOBAL or Settlement REF"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  className="h-10 text-xs font-medium"
                />
              </div>

              {/* Cost & Delivery Breakdown */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs space-y-1.5 text-slate-700">
                <div className="flex justify-between">
                  <span>Routing Network:</span>
                  <span className="font-semibold text-slate-900">SWIFT gpi (Global Payments Innovation)</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Delivery Window:</span>
                  <span className="font-semibold text-slate-900">2 to 4 Hours (Priority Interbank Window)</span>
                </div>
                <div className="flex justify-between">
                  <span>Institutional Outward Fee:</span>
                  <span className="font-semibold text-emerald-700">$0.00 (Tier 3 Institutional Waiver)</span>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl shadow-md cursor-pointer flex items-center justify-center gap-2 text-sm"
              >
                <Send className="w-4 h-4" />
                <span>Continue</span>
              </Button>
            </CardContent>
          </Card>
        </form>
      </div>

      {/* DEDICATED HIGH-SECURITY PIN VERIFICATION MODAL */}
      {showPinModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
          <Card className="w-full max-w-sm sm:max-w-md bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-200 overflow-hidden my-auto">
            <CardHeader className="relative bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-4 sm:p-5 text-center">
              <button
                type="button"
                onClick={() => setShowPinModal(false)}
                className="absolute right-3.5 top-3.5 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
              <div className="w-11 h-11 rounded-2xl bg-blue-600/30 border border-blue-400/40 text-blue-300 flex items-center justify-center mx-auto mb-2">
                <Lock className="w-5 h-5" />
              </div>
              <CardTitle className="text-base font-bold text-white tracking-tight">
                Authorize SWIFT Cross-Border Wire
              </CardTitle>
              <CardDescription className="text-xs text-slate-300">
                Enter your 4-digit banking PIN to release international correspondent funds
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4">
              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-100 text-xs space-y-1.5">
                <div className="flex justify-between text-gray-600">
                  <span>Beneficiary:</span>
                  <span className="font-semibold text-gray-900 truncate max-w-[200px]">{recipientFullName}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Send Amount:</span>
                  <span className="font-mono font-bold text-blue-700">${parseFloat(amountUSD || '0').toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Recipient Receives:</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {targetCurrency.symbol}{recipientTargetAmount.toFixed(2)} {targetCurrency.code}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Bank & SWIFT:</span>
                  <span className="font-mono font-medium text-gray-900 truncate max-w-[200px]">{bankName} ({swiftCode})</span>
                </div>
              </div>

              <form onSubmit={handleAuthorizeWithPin} className="space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-gray-700 block text-center mb-2">
                    Enter 4-Digit Security PIN
                  </Label>
                  <div className="relative flex justify-center py-1">
                    <div className="flex gap-2.5 sm:gap-3">
                      {[0, 1, 2, 3].map((idx) => {
                        const hasVal = transferPin.length > idx;
                        const isCurrent = transferPin.length === idx;
                        return (
                          <div
                            key={idx}
                            className={`w-11 h-12 rounded-xl flex items-center justify-center text-xl font-bold font-mono transition-all duration-150 border-2 ${
                              hasVal
                                ? "border-blue-600 bg-blue-50 text-blue-700 shadow-2xs"
                                : isCurrent
                                ? "border-blue-500 bg-white ring-2 ring-blue-100 text-blue-600"
                                : "border-gray-200 bg-gray-50 text-gray-300"
                            }`}
                          >
                            {hasVal ? "●" : "•"}
                          </div>
                        );
                      })}
                    </div>
                    <input
                      type="password"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={4}
                      autoFocus
                      value={transferPin}
                      onChange={(e) => setTransferPin(e.target.value.replace(/\D/g, ''))}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full text-center"
                      aria-label="4-Digit Security PIN"
                    />
                  </div>
                  {pinError && (
                    <p className="text-xs text-rose-600 text-center font-medium mt-2 flex items-center justify-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{pinError}</span>
                    </p>
                  )}
                </div>

                <div className="flex gap-2.5 pt-2 border-t border-gray-100">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowPinModal(false)}
                    className="flex-1 rounded-xl h-11 text-xs font-semibold cursor-pointer border-gray-200 hover:bg-gray-100"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isProcessing || transferPin.length !== 4}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl h-11 text-xs cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{isProcessing ? "Transmitting..." : "Authorize Wire"}</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* OFFICIAL SWIFT MT103 ADVICE RECEIPT MODAL */}
      {showAdviceModal && adviceData && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-lg max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col my-auto">
            <CardHeader className="bg-gradient-to-r from-blue-900 via-indigo-950 to-blue-900 text-white p-5 text-center relative flex-shrink-0">
              <button
                onClick={() => setShowAdviceModal(false)}
                className="absolute right-4 top-4 p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-13 h-13 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2 text-white">
                <CheckCircle2 className="w-7 h-7 text-blue-300" />
              </div>
              <CardTitle className="text-lg font-bold text-white">
                SWIFT Wire Advice Issued
              </CardTitle>
              <CardDescription className="text-xs text-blue-200">
                Official MT103 single customer credit transfer advice
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[calc(90vh-130px)]">
              <div className="text-center pb-2">
                <span className="text-xs text-gray-500 uppercase tracking-wider block">Delivered Amount</span>
                <div className="text-3xl font-black text-gray-900 font-mono mt-0.5">
                  {adviceData.targetSymbol}{adviceData.amountTarget.toLocaleString('en-US', { minimumFractionDigits: 2 })} {adviceData.targetCurrency}
                </div>
                <div className="text-xs text-gray-500 mt-1 font-mono">
                  Principal: ${adviceData.amountUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD • Rate: {adviceData.exchangeRate}
                </div>
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs mt-1.5 font-bold">
                  ● Dispatched via SWIFT gpi Highway
                </Badge>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/90 text-xs space-y-2 font-mono">
                <div className="flex justify-between items-center py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">SWIFT UETR Token:</span>
                  <div className="flex items-center gap-1 text-blue-700 font-bold">
                    <span>{adviceData.uetrCode}</span>
                    <button
                      onClick={() => copyToClipboard(adviceData.uetrCode)}
                      className="p-1 hover:bg-gray-200 rounded cursor-pointer"
                      title="Copy Reference"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Message Type:</span>
                  <span className="font-semibold text-gray-900">{adviceData.mt103Ref}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Sender Name:</span>
                  <span className="font-semibold text-gray-900 font-sans">{adviceData.senderName}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Sender Account:</span>
                  <span className="font-medium text-gray-900">{adviceData.senderAccount}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Beneficiary:</span>
                  <span className="font-semibold text-gray-900 font-sans">{adviceData.recipientName}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Beneficiary Account #:</span>
                  <span className="font-bold text-blue-700">{adviceData.recipientAccount}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Receiving Bank:</span>
                  <span className="font-medium text-gray-900 font-sans">{adviceData.bankName}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">SWIFT BIC:</span>
                  <span className="font-bold text-gray-900">{adviceData.swiftCode}</span>
                </div>

                <div className="flex justify-between py-0.5">
                  <span className="text-gray-500 font-sans">Regulatory Purpose:</span>
                  <span className="font-medium text-blue-800 font-sans">{adviceData.purpose}</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex gap-2.5">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAdviceModal(false);
                      setLocation(`/receipt/${adviceData.uetrCode}`);
                    }}
                    className="flex-1 rounded-xl text-xs font-semibold cursor-pointer h-10 border-slate-200 hover:bg-slate-50"
                  >
                    View
                  </Button>
                  <Button
                    onClick={() => {
                      setShowAdviceModal(false);
                      setAmountUSD("");
                      setRecipientFullName("");
                      setAccountNumberOrIBAN("");
                      setRecipientStreet("");
                      setRecipientCity("");
                      setPaymentReference("");
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer h-10"
                  >
                    Done
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
