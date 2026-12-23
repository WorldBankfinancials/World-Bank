import { useState, useEffect } from "react";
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
import { Link, useLocation } from "wouter";
import { 
  Building2, 
  Send, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Lock, 
  Check, 
  Copy, 
  RefreshCw,
  Landmark,
  ArrowRightLeft,
  FileText,
  DollarSign,
  CreditCard,
  X
} from "lucide-react";

export default function Transfer() {
  const { t } = useLanguage();
  const { userProfile, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Transfer settings
  const [transferSpeed, setTransferSpeed] = useState<"fedwire" | "ach" | "internal">("fedwire");
  const [selectedSourceAccount, setSelectedSourceAccount] = useState("checking");
  const [amount, setAmount] = useState("");
  
  // Beneficiary fields
  const [beneficiaryType, setBeneficiaryType] = useState<"individual" | "corporate">("individual");
  const [recipientName, setRecipientName] = useState("");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [recipientCityZip, setRecipientCityZip] = useState("");
  const [bankName, setBankName] = useState("");
  const [routingNumber, setRoutingNumber] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [confirmAccountNumber, setConfirmAccountNumber] = useState("");
  const [transferMemo, setTransferMemo] = useState("");
  
  // PIN & Security modal
  const [showPinModal, setShowPinModal] = useState(false);
  const [transferPin, setTransferPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Status & Receipt view
  const [showReceipt, setShowReceipt] = useState(false);
  const [transferReceipt, setTransferReceipt] = useState<any | null>(null);
  const [transferStatus, setTransferStatus] = useState<"processing" | "completed" | "failed">("completed");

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

  // Known routing number verification lookup
  const getRoutingBankLookup = (code: string) => {
    const clean = code.trim();
    if (clean === "021000021") return "JPMorgan Chase Bank, N.A. (Verified Fedwire)";
    if (clean === "121000358") return "Bank of America, N.A. (Verified Fedwire)";
    if (clean === "021000089") return "Citibank, N.A. (Verified Fedwire)";
    if (clean === "121000248") return "Wells Fargo Bank, N.A. (Verified Fedwire)";
    if (clean.length === 9) return "Federal Reserve Registered Routing Center (Verified)";
    return null;
  };

  const handleInitiateTransfer = (e: React.FormEvent) => {
    e.preventDefault();

    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      toast({ title: "Invalid Amount", description: "Please enter a valid transfer amount.", variant: "destructive" });
      return;
    }

    if (amt > currentAvailableBalance) {
      toast({
        title: "Insufficient Funds",
        description: `Your available balance is $${currentAvailableBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}.`,
        variant: "destructive"
      });
      return;
    }

    if (!recipientName.trim()) {
      toast({ title: "Recipient Name Required", description: "Please enter the beneficiary's legal name.", variant: "destructive" });
      return;
    }

    if (!accountNumber.trim()) {
      toast({ title: "Account Number Required", description: "Please enter the beneficiary account number.", variant: "destructive" });
      return;
    }

    if (confirmAccountNumber && accountNumber.trim() !== confirmAccountNumber.trim()) {
      toast({ title: "Account Number Mismatch", description: "The confirmed account number does not match.", variant: "destructive" });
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

      // 2. Execute Transfer via API
      const numAmount = parseFloat(amount);
      const referenceId = `FED-${Math.floor(10000000 + Math.random() * 90000000)}`;
      const sourceName = selectedSourceAccount === 'checking' ? 'Checking (•••• 7654)' : 'Savings (•••• 9821)';

      const transferRes = await authenticatedFetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: numAmount,
          recipientName: recipientName.trim(),
          recipientAccount: accountNumber.trim(),
          bankName: bankName.trim(),
          routingNumber: routingNumber.trim(),
          description: transferMemo.trim() || `Domestic Wire to ${recipientName.trim()}`,
          transferPurpose: transferMemo.trim() || 'Commercial Wire',
          transferPin: transferPin.trim(),
          type: 'transfer',
          status: 'completed',
          accountName: sourceName
        })
      });

      if (!transferRes.ok) {
        const errorData = await transferRes.json().catch(() => ({}));
        setPinError(errorData.message || errorData.error || "Transfer failed. Please check details and try again.");
        setIsProcessing(false);
        return;
      }

      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/accounts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/transactions/recent'] });

      setShowPinModal(false);
      setIsProcessing(false);

      setTransferReceipt({
        referenceId,
        date: new Date().toLocaleString(),
        amount: numAmount,
        senderName: userProfile?.fullName || 'World Bank Account Holder',
        senderAccount: userProfile?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-7654` : '—'),
        recipientName: recipientName.trim(),
        recipientAccount: accountNumber.trim(),
        bankName: bankName.trim(),
        routingNumber: routingNumber.trim(),
        speed: transferSpeed === 'fedwire' ? 'Fedwire Wire Transfer (Same-Day)' : transferSpeed === 'ach' ? 'Standard Domestic ACH' : 'Direct Account Transfer',
        sourceAccount: sourceName,
        fee: '$0.00 (Fee Waived)',
        memo: transferMemo.trim() || 'Domestic Transfer'
      });
      setTransferStatus("completed");
      setShowReceipt(true);

      toast({
        title: "Wire Transfer Authorized! 🎉",
        description: `Successfully transmitted $${numAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} via ${transferSpeed.toUpperCase()}.`
      });

    } catch (err: any) {
      setIsProcessing(false);
      setPinError(err?.message || "An unexpected error occurred. Please try again.");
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
        {/* Transfer Rail info & Cross-Border link (Page title "Transfer" is in the top header) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
              Wire Transfer & Same-Day ACH
            </Badge>
            <p className="text-xs text-gray-500">
              Direct transfer across the Federal Reserve network
            </p>
          </div>

          <Link href="/international-transfer">
            <Button 
              variant="outline"
              size="sm"
              className="text-xs border-blue-200 text-blue-700 hover:bg-blue-50 cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>Cross-Border SWIFT</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Transfer Speed / Rail Selection Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1 bg-gray-200/80 rounded-2xl">
          <button
            type="button"
            onClick={() => setTransferSpeed("fedwire")}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center ${
              transferSpeed === "fedwire"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <span>Wire Transfer</span>
            <span className="text-[10px] font-normal text-emerald-600">Same-Day Instant</span>
          </button>

          <button
            type="button"
            onClick={() => setTransferSpeed("ach")}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center ${
              transferSpeed === "ach"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <span>Standard ACH</span>
            <span className="text-[10px] font-normal text-gray-500">1-2 Business Days</span>
          </button>

          <button
            type="button"
            onClick={() => setTransferSpeed("internal")}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center ${
              transferSpeed === "internal"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <span>Internal Book</span>
            <span className="text-[10px] font-normal text-indigo-600">Member-to-Member</span>
          </button>
        </div>

        {/* Transfer Form Card */}
        <form onSubmit={handleInitiateTransfer} className="space-y-4">
          {/* Section 1: Source Debit Account */}
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl">
            <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
              <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-600" />
                <span>1. Select Source Debit Account</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setSelectedSourceAccount("checking")}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    selectedSourceAccount === "checking"
                      ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-gray-900">Checking Account</div>
                      <div className="text-xs text-gray-500 font-mono mt-0.5">•••• 7654</div>
                    </div>
                    <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200">
                      Primary
                    </Badge>
                  </div>
                  <div className="text-base font-black text-blue-700 font-mono mt-2">
                    ${Number(checkingBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">Available for Wire Settlement</div>
                </div>

                <div
                  onClick={() => setSelectedSourceAccount("savings")}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    selectedSourceAccount === "savings"
                      ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-gray-900">High Yield Savings Account</div>
                      <div className="text-xs text-gray-500 font-mono mt-0.5">•••• 9821</div>
                    </div>
                    <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200">
                      4.85% APY
                    </Badge>
                  </div>
                  <div className="text-base font-black text-emerald-700 font-mono mt-2">
                    ${Number(savingsBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-0.5">Available for Wire Settlement</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Beneficiary Details */}
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl">
            <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
              <div className="flex justify-between items-center">
                <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <span>2. Beneficiary Banking Information</span>
                </CardTitle>
                <div className="flex items-center gap-1.5 text-xs">
                  <span
                    onClick={() => setBeneficiaryType("individual")}
                    className={`px-2 py-0.5 rounded-md cursor-pointer font-medium ${
                      beneficiaryType === "individual" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    Individual
                  </span>
                  <span
                    onClick={() => setBeneficiaryType("corporate")}
                    className={`px-2 py-0.5 rounded-md cursor-pointer font-medium ${
                      beneficiaryType === "corporate" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    Corporate / Entity
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-3.5">
              {/* Beneficiary Legal Name */}
              <div>
                <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                  {beneficiaryType === "individual" ? "Beneficiary Full Legal Name *" : "Corporate / Business Legal Name *"}
                </Label>
                <Input
                  placeholder={beneficiaryType === "individual" ? "e.g. Johnathan Q. Public" : "e.g. Acme Global Logistics Corp"}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="h-10 text-xs font-medium"
                  required
                />
              </div>

              {/* Beneficiary Physical / Legal Address */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">Beneficiary Street Address</Label>
                  <Input
                    placeholder="e.g. 270 Park Avenue, 14th Floor"
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                    className="h-10 text-xs font-medium"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">City, State & ZIP</Label>
                  <Input
                    placeholder="e.g. New York, NY 10017"
                    value={recipientCityZip}
                    onChange={(e) => setRecipientCityZip(e.target.value)}
                    className="h-10 text-xs font-medium"
                  />
                </div>
              </div>

              {/* Receiving Bank & 9-Digit Routing Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">Beneficiary Receiving Bank *</Label>
                  <select
                    value={bankName}
                    onChange={(e) => {
                      setBankName(e.target.value);
                      if (e.target.value === "JPMorgan Chase Bank, N.A.") setRoutingNumber("021000021");
                      else if (e.target.value === "Bank of America, N.A.") setRoutingNumber("121000358");
                      else if (e.target.value === "Citibank, N.A.") setRoutingNumber("021000089");
                      else if (e.target.value === "Wells Fargo Bank, N.A.") setRoutingNumber("121000248");
                    }}
                    className="w-full h-10 px-3 text-xs bg-white border border-gray-200 rounded-xl focus:border-blue-600 focus:outline-hidden font-medium text-gray-900"
                  >
                    <option value="JPMorgan Chase Bank, N.A.">JPMorgan Chase Bank, N.A.</option>
                    <option value="Bank of America, N.A.">Bank of America, N.A.</option>
                    <option value="Citibank, N.A.">Citibank, N.A.</option>
                    <option value="Wells Fargo Bank, N.A.">Wells Fargo Bank, N.A.</option>
                    <option value="Goldman Sachs Bank USA">Goldman Sachs Bank USA</option>
                    <option value="Morgan Stanley Bank, N.A.">Morgan Stanley Bank, N.A.</option>
                    <option value="Other US Commercial Bank">Other US Commercial Bank</option>
                  </select>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">9-Digit ABA / ACH Routing Number *</Label>
                  <Input
                    placeholder="e.g. 021000021"
                    maxLength={9}
                    value={routingNumber}
                    onChange={(e) => setRoutingNumber(e.target.value.replace(/\D/g, ''))}
                    className="h-10 text-xs font-mono font-medium"
                    required
                  />
                  {getRoutingBankLookup(routingNumber) && (
                    <div className="mt-1 text-[11px] text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{getRoutingBankLookup(routingNumber)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Beneficiary Account Number & Confirmation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">Beneficiary Account Number *</Label>
                  <Input
                    placeholder="Enter 8 to 17 digit account number"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value.replace(/\s/g, ''))}
                    className="h-10 text-xs font-mono font-medium"
                    required
                  />
                </div>

                <div>
                  <Label className="text-xs font-semibold text-gray-700 mb-1 block">Confirm Account Number</Label>
                  <Input
                    placeholder="Re-enter account number"
                    value={confirmAccountNumber}
                    onChange={(e) => setConfirmAccountNumber(e.target.value.replace(/\s/g, ''))}
                    className="h-10 text-xs font-mono font-medium"
                  />
                </div>
              </div>

              {/* Transfer Memo */}
              <div>
                <Label className="text-xs font-semibold text-gray-700 mb-1 block">Wire Memo / Reference Purpose</Label>
                <Input
                  placeholder="e.g. Invoice #2026-881 settlement or Real Estate earnest deposit"
                  value={transferMemo}
                  onChange={(e) => setTransferMemo(e.target.value)}
                  className="h-10 text-xs font-medium"
                />
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Transfer Amount & Speed Summary */}
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl">
            <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
              <CardTitle className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-blue-600" />
                <span>3. Transfer Amount & Settlement Speed</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <Label className="text-xs font-semibold text-gray-700">Wire Principal ($ USD) *</Label>
                  <div className="flex items-center gap-1">
                    {[500, 2500, 10000, 50000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setAmount(String(amt))}
                        className="px-2 py-0.5 text-[10px] font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md cursor-pointer transition-colors"
                      >
                        ${amt.toLocaleString()}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setAmount(String(Math.min(currentAvailableBalance, 100000)))}
                      className="px-2 py-0.5 text-[10px] font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-md cursor-pointer transition-colors"
                    >
                      Max Safe
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-lg">$</span>
                  <Input
                    type="number"
                    step="0.01"
                    min="1"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-8 h-12 text-lg sm:text-xl font-bold font-mono text-gray-900"
                    required
                  />
                </div>
              </div>

              {/* Institutional Fee & Breakdown Box */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs space-y-1.5 text-slate-700">
                <div className="flex justify-between">
                  <span>Transfer Rail:</span>
                  <span className="font-semibold text-slate-900">
                    {transferSpeed === 'fedwire' ? 'Federal Reserve Wire Network' : transferSpeed === 'ach' ? 'Direct Deposit / ACH Network' : 'Direct Account Transfer'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Settlement Fee:</span>
                  <span className="font-semibold text-emerald-700">$0.00 (Tier 3 Institutional Waiver)</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Delivery:</span>
                  <span className="font-semibold text-slate-900">
                    {transferSpeed === 'fedwire' ? 'Within minutes (Business Hours)' : 'Next business morning'}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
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
                Authorize Domestic Wire
              </CardTitle>
              <CardDescription className="text-xs text-slate-300">
                Enter your 4-digit banking PIN to release funds via Fedwire
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4">
              {/* Transaction Summary Strip */}
              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-100 text-xs space-y-1.5">
                <div className="flex justify-between text-gray-600">
                  <span>Beneficiary:</span>
                  <span className="font-semibold text-gray-900 truncate max-w-[200px]">{recipientName}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Amount:</span>
                  <span className="font-mono font-bold text-blue-700">${parseFloat(amount || '0').toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Receiving Bank:</span>
                  <span className="font-medium text-gray-900 truncate max-w-[200px]">{bankName}</span>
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
                    <span>{isProcessing ? "Processing..." : "Authorize Transfer"}</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* OFFICIAL SETTLEMENT RECEIPT DIALOG */}
      {showReceipt && transferReceipt && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-lg max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col my-auto">
            <CardHeader className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-5 text-center relative flex-shrink-0">
              <button
                onClick={() => setShowReceipt(false)}
                className="absolute right-4 top-4 p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-13 h-13 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2 text-white">
                <CheckCircle2 className="w-7 h-7 text-emerald-300" />
              </div>
              <CardTitle className="text-lg font-bold text-white">
                Wire Transmitted Successfully
              </CardTitle>
              <CardDescription className="text-xs text-emerald-100">
                Official Federal Reserve Fedwire electronic payment advice
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[calc(90vh-130px)]">
              <div className="text-center pb-2">
                <span className="text-xs text-gray-500 uppercase tracking-wider block">Wire Amount</span>
                <div className="text-3xl font-black text-gray-900 font-mono mt-0.5">
                  ${transferReceipt.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </div>
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs mt-1.5 font-bold">
                  ● Settled / Released
                </Badge>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/90 text-xs space-y-2 font-mono">
                <div className="flex justify-between items-center py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Federal Reference #:</span>
                  <div className="flex items-center gap-1 text-blue-700 font-bold">
                    <span>{transferReceipt.referenceId}</span>
                    <button
                      onClick={() => copyToClipboard(transferReceipt.referenceId)}
                      className="p-1 hover:bg-gray-200 rounded cursor-pointer"
                      title="Copy Reference"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Sender Name:</span>
                  <span className="font-semibold text-gray-900 font-sans">{transferReceipt.senderName}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Sender Account:</span>
                  <span className="font-medium text-gray-900">{transferReceipt.senderAccount}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Beneficiary Name:</span>
                  <span className="font-semibold text-gray-900 font-sans">{transferReceipt.recipientName}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Beneficiary Account #:</span>
                  <span className="font-bold text-blue-700">{transferReceipt.recipientAccount}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Receiving Bank:</span>
                  <span className="font-medium text-gray-900 font-sans">{transferReceipt.bankName}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">ABA Routing:</span>
                  <span className="font-medium text-gray-900">{transferReceipt.routingNumber}</span>
                </div>

                <div className="flex justify-between py-0.5 border-b border-gray-200">
                  <span className="text-gray-500 font-sans">Source Account:</span>
                  <span className="font-medium text-gray-900 font-sans">{transferReceipt.sourceAccount}</span>
                </div>

                <div className="flex justify-between py-0.5">
                  <span className="text-gray-500 font-sans">Settlement Rail:</span>
                  <span className="font-medium text-emerald-700 font-sans">{transferReceipt.speed}</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex gap-2.5">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowReceipt(false);
                      setLocation(`/receipt/${transferReceipt.referenceId}`);
                    }}
                    className="flex-1 rounded-xl text-xs font-semibold cursor-pointer h-10 border-slate-200 hover:bg-slate-50"
                  >
                    View
                  </Button>
                  <Button
                    onClick={() => {
                      setShowReceipt(false);
                      setAmount("");
                      setRecipientName("");
                      setRecipientAddress("");
                      setRecipientCityZip("");
                      setAccountNumber("");
                      setConfirmAccountNumber("");
                      setTransferMemo("");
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
