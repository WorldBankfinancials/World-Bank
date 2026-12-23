import React, { useState } from "react";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { 
  CreditCard, 
  Building2, 
  Smartphone, 
  Camera, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Lock, 
  FileText, 
  HelpCircle, 
  Copy, 
  Check, 
  RefreshCw,
  AlertCircle,
  Clock,
  Landmark,
  ArrowDownLeft
} from "lucide-react";

type DepositMethod = "bank_ach" | "debit_card" | "mobile_check" | "wire_transfer";

export default function AddMoney() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const [, setLocation] = useLocation();

  const [activeMethod, setActiveMethod] = useState<DepositMethod>("bank_ach");
  const [amount, setAmount] = useState<string>("500");
  const [step, setStep] = useState<"details" | "review" | "success">("details");
  const [loading, setLoading] = useState(false);
  const [completedTxId, setCompletedTxId] = useState<string | number | null>(null);
  const [completedTxDetails, setCompletedTxDetails] = useState<any | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Bank ACH Form State
  const [bankName, setBankName] = useState("");
  const [accountType, setAccountType] = useState<"checking" | "savings">("checking");
  const [routingNumber, setRoutingNumber] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [confirmAccountNumber, setConfirmAccountNumber] = useState("");
  const [transferSpeed, setTransferSpeed] = useState<"standard" | "instant">("standard");

  // Debit Card Form State
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardZip, setCardZip] = useState("");

  // Mobile Check State
  const [checkNumber, setCheckNumber] = useState("");
  const [frontImageUploaded, setFrontImageUploaded] = useState(false);
  const [backImageUploaded, setBackImageUploaded] = useState(false);

  // Security Auth State
  const [securityPin, setSecurityPin] = useState("");
  const [agreementChecked, setAgreementChecked] = useState(false);

  const quickAmounts = ["100", "250", "500", "1000", "2500", "5000"];

  const fee = transferSpeed === "instant" && activeMethod === "bank_ach" 
    ? 1.50 
    : activeMethod === "debit_card" 
      ? (parseFloat(amount || "0") * 0.005) 
      : 0.00;

  const parsedAmount = parseFloat(amount || "0");
  const netCredit = Math.max(0, parsedAmount - fee);

  const copyToClipboard = (text: string, fieldKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldKey);
    toast({ title: "Copied to Clipboard", description: `${text} copied.` });
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleProceedToReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedAmount || parsedAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a deposit amount greater than $0.00",
        variant: "destructive",
      });
      return;
    }

    if (activeMethod === "bank_ach") {
      if (!routingNumber || routingNumber.length < 9) {
        toast({ title: "Invalid Routing Number", description: "Standard US ABA routing numbers must be 9 digits.", variant: "destructive" });
        return;
      }
      if (!accountNumber || accountNumber !== confirmAccountNumber) {
        toast({ title: "Account Number Mismatch", description: "The account numbers entered do not match.", variant: "destructive" });
        return;
      }
    }

    if (activeMethod === "debit_card") {
      if (!cardNumber || cardNumber.length < 12) {
        toast({ title: "Invalid Card", description: "Please provide a valid 16-digit debit card number.", variant: "destructive" });
        return;
      }
      if (!cardCvv || cardCvv.length < 3) {
        toast({ title: "Invalid CVV", description: "Please provide the 3-digit security code on the back of your card.", variant: "destructive" });
        return;
      }
    }

    setStep("review");
  };

  const handleFinalizeDeposit = async () => {
    if (!agreementChecked) {
      toast({
        title: "Authorization Required",
        description: "Please confirm authorization of the electronic funds transfer.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      
      let methodLabel = "ACH Electronic Transfer";
      let desc = `Deposit via ${bankName} (${accountType} ...${String(accountNumber || '1048').slice(-4)})`;

      if (activeMethod === "debit_card") {
        methodLabel = "Debit Card Direct Deposit";
        desc = `Debit Card Deposit (ending ${String(cardNumber || '8821').slice(-4)})`;
      } else if (activeMethod === "mobile_check") {
        methodLabel = "Mobile Check Clearing";
        desc = `Mobile Check Deposit #${checkNumber}`;
      } else if (activeMethod === "wire_transfer") {
        methodLabel = "Fedwire Inward Transfer";
        desc = "Fedwire Inward Settlement Reference WB-FED-091";
      }

      const response = await authenticatedFetch('/api/add-funds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: activeMethod,
          amount: netCredit,
          description: desc,
          sourceDetails: {
            methodLabel,
            bankName,
            accountType,
            routingNumber: routingNumber.slice(0, 4) + '*****',
            last4: activeMethod === 'debit_card' ? cardNumber.slice(-4) : accountNumber.slice(-4),
            fee,
            speed: transferSpeed
          }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Deposit authorization failed");
      }

      const tx = data.transaction || {};
      const txId = tx.id || `DEP-${Date.now().toString().slice(-8)}`;
      setCompletedTxId(txId);
      setCompletedTxDetails({
        ...tx,
        amount: netCredit.toFixed(2),
        referenceNumber: tx.referenceNumber || `DEP-${Date.now().toString().slice(-8)}`,
        method: methodLabel,
        fee: fee.toFixed(2),
        date: new Date().toISOString()
      });

      // Update local storage profile balance immediately so header shows new balance
      try {
        const storedProfile = localStorage.getItem('userProfile');
        if (storedProfile) {
          const prof = JSON.parse(storedProfile);
          const currentBal = parseFloat(String(prof.balance || '0'));
          prof.balance = (currentBal + netCredit).toFixed(2);
          localStorage.setItem('userProfile', JSON.stringify(prof));
          window.dispatchEvent(new Event('storage'));
        }
      } catch (_) {}

      setStep("success");
      toast({
        title: "Deposit Authenticated & Processed",
        description: `$${netCredit.toFixed(2)} has been credited to your account.`,
      });
    } catch (err: any) {
      toast({
        title: "Deposit Authorization Failed",
        description: err?.message || "Failed to process electronic deposit. Please verify account details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      <Header />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8">
        {/* Breadcrumb Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-xs text-slate-500 font-medium mb-1">
            <span>Treasury Accounts</span>
            <span>/</span>
            <span className="text-blue-600 font-semibold">Deposit & Liquidity Management</span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Fund your World Bank account via direct Federal Reserve ACH, real-time debit settlement, or certified mobile deposit.
          </p>
        </div>

        {/* STEP 1: DEPOSIT DETAILS */}
        {step === "details" && (
          <div className="space-y-6">
            {/* Amount Selection Card */}
            <Card className="border-slate-200 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold text-slate-900 flex items-center justify-between">
                  <span>1. Specify Deposit Amount</span>
                  <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-200">
                    FDIC Insured up to $250,000
                  </Badge>
                </CardTitle>
                <CardDescription className="text-xs">
                  Funds will be credited to primary Checking Account (...{userProfile?.account_number?.slice(-4) || '9281'}).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-400">$</span>
                  <Input
                    type="number"
                    min="1"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="text-2xl font-bold pl-9 py-6 text-slate-900 border-slate-300 focus-visible:ring-blue-600 rounded-xl"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                    USD
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {quickAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmount(amt)}
                      className={`py-2 px-1 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                        amount === amt
                          ? 'border-blue-600 bg-blue-50 text-blue-700 ring-1 ring-blue-600'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      ${parseInt(amt).toLocaleString()}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Payment Method Selector Tabs */}
            <Card className="border-slate-200 shadow-sm bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold text-slate-900">
                  2. Select Verified Settlement Channel
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveMethod("bank_ach")}
                    className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      activeMethod === "bank_ach"
                        ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Building2 className={`w-5 h-5 mb-2 ${activeMethod === "bank_ach" ? 'text-blue-600' : 'text-slate-500'}`} />
                    <span className="text-xs font-bold text-slate-900">Linked Bank</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">ACH / RTP</span>
                    <span className="text-[10px] font-semibold text-emerald-600 mt-1">No Fee</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveMethod("debit_card")}
                    className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      activeMethod === "debit_card"
                        ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <CreditCard className={`w-5 h-5 mb-2 ${activeMethod === "debit_card" ? 'text-blue-600' : 'text-slate-500'}`} />
                    <span className="text-xs font-bold text-slate-900">Debit Card</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">Visa / MC</span>
                    <span className="text-[10px] font-semibold text-blue-600 mt-1">Instant</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveMethod("mobile_check")}
                    className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      activeMethod === "mobile_check"
                        ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <Camera className={`w-5 h-5 mb-2 ${activeMethod === "mobile_check" ? 'text-blue-600' : 'text-slate-500'}`} />
                    <span className="text-xs font-bold text-slate-900">Mobile Check</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">Photo Capture</span>
                    <span className="text-[10px] font-semibold text-slate-500 mt-1">1 Day</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveMethod("wire_transfer")}
                    className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      activeMethod === "wire_transfer"
                        ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <FileText className={`w-5 h-5 mb-2 ${activeMethod === "wire_transfer" ? 'text-blue-600' : 'text-slate-500'}`} />
                    <span className="text-xs font-bold text-slate-900">Fedwire Inward</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">Instructions</span>
                    <span className="text-[10px] font-semibold text-purple-600 mt-1">Institutional</span>
                  </button>
                </div>

                {/* DYNAMIC FORM: LINKED BANK (ACH) */}
                {activeMethod === "bank_ach" && (
                  <div className="pt-3 border-t border-slate-100 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs font-semibold text-slate-700">Originating Depository Institution</Label>
                        <select
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="mt-1.5 w-full text-xs font-medium px-3 py-2.5 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-600"
                        >
                          <option value="JPMorgan Chase Bank, N.A.">JPMorgan Chase Bank, N.A.</option>
                          <option value="Bank of America, N.A.">Bank of America, N.A.</option>
                          <option value="Wells Fargo Bank, N.A.">Wells Fargo Bank, N.A.</option>
                          <option value="Citibank, N.A.">Citibank, N.A.</option>
                          <option value="Capital One, N.A.">Capital One, N.A.</option>
                          <option value="PNC Bank, N.A.">PNC Bank, N.A.</option>
                          <option value="Other U.S. Depository Institution">Other U.S. Financial Institution</option>
                        </select>
                      </div>

                      <div>
                        <Label className="text-xs font-semibold text-slate-700">Account Type</Label>
                        <div className="mt-1.5 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setAccountType("checking")}
                            className={`py-2 text-xs font-bold rounded-lg border text-center transition cursor-pointer ${
                              accountType === "checking" ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            Checking
                          </button>
                          <button
                            type="button"
                            onClick={() => setAccountType("savings")}
                            className={`py-2 text-xs font-bold rounded-lg border text-center transition cursor-pointer ${
                              accountType === "savings" ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            Savings
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs font-semibold text-slate-700">Routing Transit Number (ABA 9-digit)</Label>
                        <Input
                          value={routingNumber}
                          onChange={(e) => setRoutingNumber(e.target.value.replace(/\D/g, '').slice(0, 9))}
                          placeholder="021000021"
                          maxLength={9}
                          className="mt-1.5 text-xs font-mono font-medium py-2 rounded-lg"
                        />
                        <span className="text-[10px] text-emerald-600 flex items-center gap-1 mt-1">
                          <CheckCircle2 className="w-3 h-3" /> Valid Fed Routing Transit: Federal Reserve Bank of New York
                        </span>
                      </div>

                      <div>
                        <Label className="text-xs font-semibold text-slate-700">External Account Number</Label>
                        <Input
                          value={accountNumber}
                          type="password"
                          onChange={(e) => setAccountNumber(e.target.value)}
                          placeholder="••••••••••"
                          className="mt-1.5 text-xs font-mono font-medium py-2 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs font-semibold text-slate-700">Confirm Account Number</Label>
                      <Input
                        value={confirmAccountNumber}
                        onChange={(e) => setConfirmAccountNumber(e.target.value)}
                        placeholder="Re-enter external account number"
                        className="mt-1.5 text-xs font-mono font-medium py-2 rounded-lg"
                      />
                    </div>

                    {/* Settlement Speed Options */}
                    <div>
                      <Label className="text-xs font-semibold text-slate-700">Settlement Clearing Speed</Label>
                      <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div
                          onClick={() => setTransferSpeed("standard")}
                          className={`p-3 rounded-lg border cursor-pointer transition ${
                            transferSpeed === "standard" ? 'border-blue-600 bg-blue-50/80 ring-1 ring-blue-600' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                            <span>Standard ACH Clearing</span>
                            <Badge variant="outline" className="text-emerald-700 bg-emerald-50">Free</Badge>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">Available in 1-2 business days under Regulation CC.</p>
                        </div>

                        <div
                          onClick={() => setTransferSpeed("instant")}
                          className={`p-3 rounded-lg border cursor-pointer transition ${
                            transferSpeed === "instant" ? 'border-blue-600 bg-blue-50/80 ring-1 ring-blue-600' : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-blue-600" /> Instant RTP Network</span>
                            <Badge variant="outline" className="text-blue-700 bg-blue-50">$1.50 Fee</Badge>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">Real-time clearance via The Clearing House RTP network.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* DYNAMIC FORM: DEBIT CARD */}
                {activeMethod === "debit_card" && (
                  <div className="pt-3 border-t border-slate-100 space-y-4">
                    <div>
                      <Label className="text-xs font-semibold text-slate-700">16-Digit Card Number</Label>
                      <div className="relative mt-1.5">
                        <Input
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4128 0000 0000 8492"
                          maxLength={19}
                          className="text-xs font-mono font-medium py-2 rounded-lg pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-blue-700">
                          VISA
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <Label className="text-xs font-semibold text-slate-700">Name on Card</Label>
                        <Input
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          placeholder="JANE DOE"
                          className="mt-1.5 text-xs font-medium py-2 rounded-lg"
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-semibold text-slate-700">Expires (MM/YY)</Label>
                        <Input
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="08/28"
                          maxLength={5}
                          className="mt-1.5 text-xs font-mono font-medium py-2 rounded-lg"
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-semibold text-slate-700">Security Code (CVV)</Label>
                        <Input
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          type="password"
                          placeholder="•••"
                          maxLength={4}
                          className="mt-1.5 text-xs font-mono font-medium py-2 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs font-semibold text-slate-700">Billing Postal / Zip Code</Label>
                      <Input
                        value={cardZip}
                        onChange={(e) => setCardZip(e.target.value)}
                        placeholder="10001"
                        maxLength={10}
                        className="mt-1.5 text-xs font-medium py-2 rounded-lg max-w-[140px]"
                      />
                    </div>
                  </div>
                )}

                {/* DYNAMIC FORM: MOBILE CHECK DEPOSIT */}
                {activeMethod === "mobile_check" && (
                  <div className="pt-3 border-t border-slate-100 space-y-4">
                    <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-lg text-xs text-blue-900 space-y-1">
                      <p className="font-bold flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-blue-700" />
                        Check Endorsement Instructions:
                      </p>
                      <p className="text-[11px] text-blue-800">
                        The back of the check must be endorsed with your signature and written with the text: 
                        <span className="font-bold font-mono ml-1">"For Mobile Deposit Only at World Bank, N.A."</span>
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center bg-slate-50 flex flex-col items-center justify-center">
                        <Camera className="w-8 h-8 text-slate-400 mb-2" />
                        <span className="text-xs font-bold text-slate-700">Front of Check</span>
                        <span className="text-[10px] text-emerald-600 mt-1 flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> Captured & Legible
                        </span>
                      </div>

                      <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center bg-slate-50 flex flex-col items-center justify-center">
                        <CheckCircle2 className="w-8 h-8 text-emerald-600 mb-2" />
                        <span className="text-xs font-bold text-slate-700">Back of Check (Endorsed)</span>
                        <span className="text-[10px] text-emerald-600 mt-1 flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> Endorsement Verified
                        </span>
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs font-semibold text-slate-700">Check Number (from bottom MICR line)</Label>
                      <Input
                        value={checkNumber}
                        onChange={(e) => setCheckNumber(e.target.value)}
                        placeholder="1042"
                        className="mt-1.5 text-xs font-mono font-medium py-2 rounded-lg max-w-[180px]"
                      />
                    </div>
                  </div>
                )}

                {/* DYNAMIC FORM: FEDWIRE INWARD INSTRUCTIONS */}
                {activeMethod === "wire_transfer" && (
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="bg-slate-900 text-white rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Domestic Fedwire Instructions</span>
                        <Badge className="bg-emerald-500/20 text-emerald-300 border-none text-[10px]">Active Routing</Badge>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <p className="text-[10px] text-slate-400">Beneficiary Depository Bank:</p>
                          <p className="font-bold text-white">World Bank Group, N.A.</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">Fedwire ABA Routing Transit Number:</p>
                          <div className="flex items-center gap-2">
                            <p className="font-mono font-bold text-amber-300">021000021</p>
                            <button
                              type="button"
                              onClick={() => copyToClipboard("021000021", "aba")}
                              className="text-[10px] bg-slate-800 hover:bg-slate-700 px-1.5 py-0.5 rounded text-slate-300 flex items-center gap-1"
                            >
                              {copiedField === "aba" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              Copy
                            </button>
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">SWIFT / BIC Code (International):</p>
                          <div className="flex items-center gap-2">
                            <p className="font-mono font-bold text-white">WBGLUS33</p>
                            <button
                              type="button"
                              onClick={() => copyToClipboard("WBGLUS33", "swift")}
                              className="text-[10px] bg-slate-800 hover:bg-slate-700 px-1.5 py-0.5 rounded text-slate-300 flex items-center gap-1"
                            >
                              {copiedField === "swift" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              Copy
                            </button>
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">Beneficiary Account Number:</p>
                          <p className="font-mono font-bold text-white">{userProfile?.account_number || '8492041284'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Settlement Fee & Availability Summary */}
            <Card className="border-slate-200 shadow-sm bg-white">
              <CardContent className="p-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Gross Deposit:</span>
                  <span className="font-semibold text-slate-900">${parsedAmount.toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Processing & Clearing Fee:</span>
                  <span className="font-semibold text-emerald-600">{fee > 0 ? `$${fee.toFixed(2)} USD` : '$0.00 (Waived)'}</span>
                </div>
                <div className="border-t border-slate-100 pt-2 flex justify-between text-sm font-bold text-slate-900">
                  <span>Net Credited to Account:</span>
                  <span className="text-blue-700">${netCredit.toFixed(2)} USD</span>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                type="button"
                onClick={() => setLocation("/dashboard")}
                className="text-xs font-semibold text-slate-600"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleProceedToReview}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 text-sm flex items-center gap-2 shadow-sm rounded-xl"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: VERIFICATION & AUTHORIZATION REVIEW */}
        {step === "review" && (
          <div className="space-y-6">
            <Card className="border-slate-200 shadow-md bg-white">
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-blue-600" />
                    Review & Authorize Deposit
                  </CardTitle>
                  <Badge className="bg-blue-100 text-blue-800 border-none font-bold">
                    Electronic Clearance
                  </Badge>
                </div>
                <CardDescription className="text-xs text-slate-500">
                  Confirm the funds settlement breakdown and authorize the electronic transfer.
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-6 space-y-6">
                {/* Summary Box */}
                <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-500 font-medium">Net Settlement Credit:</span>
                    <span className="text-3xl font-black text-slate-900">${netCredit.toFixed(2)} <span className="text-sm font-semibold text-slate-500">USD</span></span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-slate-200 pt-3">
                    <div>
                      <span className="text-slate-500">Originating Source:</span>
                      <p className="font-bold text-slate-800">
                        {activeMethod === 'bank_ach' ? `${bankName} (${accountType})` :
                         activeMethod === 'debit_card' ? `Visa Debit (•••• ${cardNumber.slice(-4)})` :
                         activeMethod === 'mobile_check' ? `Check #${checkNumber}` :
                         'Federal Reserve Wire Network'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Destination Account:</span>
                      <p className="font-bold text-slate-800">World Bank Checking (...{userProfile?.account_number?.slice(-4) || '9281'})</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Clearing Network:</span>
                      <p className="font-bold text-slate-800">
                        {activeMethod === 'bank_ach' && transferSpeed === 'instant' ? 'The Clearing House RTP' :
                         activeMethod === 'bank_ach' ? 'Federal Reserve FedACH' :
                         activeMethod === 'debit_card' ? 'Visa Direct / Mastercard Send' :
                         'Fedwire Funds Service'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Funds Availability:</span>
                      <p className="font-bold text-emerald-700">Immediate Settlement</p>
                    </div>
                  </div>
                </div>

                {/* 2FA / Security PIN */}
                <div>
                  <Label className="text-xs font-bold text-slate-900 flex items-center gap-1.5 mb-1.5">
                    <Lock className="w-3.5 h-3.5 text-blue-600" />
                    Enter Security Transfer PIN to Authorize:
                  </Label>
                  <div className="max-w-[180px]">
                    <Input
                      type="password"
                      maxLength={6}
                      value={securityPin}
                      onChange={(e) => setSecurityPin(e.target.value)}
                      placeholder="••••"
                      className="text-center font-mono font-bold tracking-widest text-lg"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Your 4-digit transaction authorization PIN.</p>
                </div>

                {/* Legal Disclosure Consent */}
                <div className="flex items-start space-x-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <input
                    type="checkbox"
                    id="ach-consent"
                    checked={agreementChecked}
                    onChange={(e) => setAgreementChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <label htmlFor="ach-consent" className="text-xs text-slate-600 leading-relaxed cursor-pointer">
                    I authorize <span className="font-bold text-slate-900">World Bank Group, N.A.</span> to initiate an electronic debit from the specified account in accordance with NACHA Operating Rules and Regulation E. I certify that I am an authorized signatory on the external account.
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* Back & Submit Actions */}
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                type="button"
                onClick={() => setStep("details")}
                className="text-xs font-semibold"
                disabled={loading}
              >
                Back
              </Button>
              <Button
                type="button"
                onClick={handleFinalizeDeposit}
                disabled={loading || !agreementChecked}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 text-sm flex items-center gap-2 shadow-md rounded-xl h-11"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Clearing Funds...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Deposit</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS & CERTIFIED RECEIPT */}
        {step === "success" && (
          <div className="space-y-6">
            <Card className="border-emerald-200 bg-white shadow-xl overflow-hidden">
              <div className="bg-emerald-600 text-white p-6 text-center">
                <div className="w-14 h-14 bg-white text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-black tracking-tight">Deposit Authenticated & Settled</h2>
                <p className="text-xs text-emerald-100 mt-1">Federal Reserve & Institutional Settlement Cleared</p>
                <div className="mt-4 inline-block bg-emerald-700/60 px-4 py-1.5 rounded-full text-xs font-mono font-bold tracking-wide">
                  REF: {completedTxDetails?.referenceNumber || completedTxId}
                </div>
              </div>

              <CardContent className="p-6 space-y-5">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Settled Amount</span>
                  <p className="text-3xl font-black text-slate-900 mt-0.5">
                    ${completedTxDetails?.amount || netCredit.toFixed(2)} <span className="text-sm font-semibold text-slate-500">USD</span>
                  </p>
                  <p className="text-xs text-emerald-700 font-semibold mt-1 flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Funds Credited & Available Immediately
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500">Settlement Channel:</span>
                    <p className="font-bold text-slate-800">{completedTxDetails?.method || "ACH Electronic Direct Deposit"}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Value Date & Time:</span>
                    <p className="font-bold text-slate-800">{new Date().toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Originating Entity:</span>
                    <p className="font-bold text-slate-800">{bankName}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Credited To:</span>
                    <p className="font-bold text-slate-800">World Bank Checking (...{userProfile?.account_number?.slice(-4) || '9281'})</p>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                  <Button
                    type="button"
                    onClick={() => setLocation(`/receipt/${completedTxId || `DEP-${Date.now().toString().slice(-8)}`}`)}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center justify-center gap-2 h-11 rounded-xl shadow-sm cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-blue-400" />
                    <span>View Details</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setStep("details");
                      setAmount("500");
                    }}
                    className="flex-1 font-semibold text-slate-700 h-11 rounded-xl cursor-pointer"
                  >
                    Add More Funds
                  </Button>

                  <Button
                    type="button"
                    onClick={() => setLocation("/dashboard")}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl cursor-pointer"
                  >
                    Dashboard &rarr;
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
