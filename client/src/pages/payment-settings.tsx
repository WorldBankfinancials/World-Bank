import React, { useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { 
  CreditCard, 
  KeyRound, 
  Fingerprint, 
  ChevronRight, 
  ShieldCheck, 
  Check, 
  Lock, 
  Smartphone,
  AlertCircle,
  HelpCircle
} from "lucide-react";

export default function PaymentSettingsPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Biometrics State
  const [payWithFaceId, setPayWithFaceId] = useState(true);

  // Modals State
  const [showChangePinModal, setShowChangePinModal] = useState(false);
  const [showForgotPinModal, setShowForgotPinModal] = useState(false);
  const [showVirtualCardPinModal, setShowVirtualCardPinModal] = useState(false);

  // Change PIN Form
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  // Forgot PIN Form
  const [forgotStep, setForgotStep] = useState<"otp" | "new_pin">("otp");
  const [otpCode, setOtpCode] = useState("");
  const [resetPin, setResetPin] = useState("");
  const [resetPinConfirm, setResetPinConfirm] = useState("");

  // Virtual Card PIN Form
  const [cardPin, setCardPin] = useState("");
  const [cardPinConfirm, setCardPinConfirm] = useState("");

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (oldPin.length !== 4 || newPin.length !== 4) {
      toast({
        title: "Invalid PIN Length",
        description: "Payment PIN must be exactly 4 digits.",
        variant: "destructive"
      });
      return;
    }
    if (newPin !== confirmPin) {
      toast({
        title: "PINs Do Not Match",
        description: "The confirmation PIN does not match your new PIN.",
        variant: "destructive"
      });
      return;
    }
    setShowChangePinModal(false);
    setOldPin("");
    setNewPin("");
    setConfirmPin("");
    toast({
      title: "Payment PIN Changed",
      description: "Your 4-digit payment PIN has been successfully updated."
    });
  };

  const handleForgotPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotStep === "otp") {
      if (otpCode.length < 4) {
        toast({
          title: "Invalid Verification Code",
          description: "Please enter the 6-digit SMS OTP code sent to your registered phone.",
          variant: "destructive"
        });
        return;
      }
      setForgotStep("new_pin");
    } else {
      if (resetPin.length !== 4 || resetPin !== resetPinConfirm) {
        toast({
          title: "PIN Mismatch",
          description: "Please enter and confirm a matching 4-digit PIN.",
          variant: "destructive"
        });
        return;
      }
      setShowForgotPinModal(false);
      setForgotStep("otp");
      setOtpCode("");
      setResetPin("");
      setResetPinConfirm("");
      toast({
        title: "PIN Reset Successful",
        description: "Your payment PIN has been reset and verified."
      });
    }
  };

  const handleVirtualCardPinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cardPin.length !== 4 || cardPin !== cardPinConfirm) {
      toast({
        title: "Invalid Card PIN",
        description: "Card PIN must be 4 digits and match confirmation.",
        variant: "destructive"
      });
      return;
    }
    setShowVirtualCardPinModal(false);
    setCardPin("");
    setCardPinConfirm("");
    toast({
      title: "Virtual Card PIN Set",
      description: "Your Virtual Visa Platinum PIN has been updated for POS and ATM authorizations."
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      <Header title="Payment Settings" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-4">
        {/* Section 1: Payment PIN */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Payment PIN
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
            {/* Change Payment PIN */}
            <div 
              onClick={() => setShowChangePinModal(true)}
              className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                    Change Payment PIN
                  </div>
                  <div className="text-xs text-gray-500">
                    Update your 4-digit transfer and wire authorization PIN
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
            </div>

            {/* Forgot Payment PIN > */}
            <div 
              onClick={() => {
                setForgotStep("otp");
                setShowForgotPinModal(true);
              }}
              className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 group-hover:text-amber-600 transition-colors">
                    Forgot Payment PIN
                  </div>
                  <div className="text-xs text-gray-500">
                    Verify identity via SMS/email OTP to reset PIN
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Card>
        </div>

        {/* Section 2: Biometrics */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Biometrics
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
            <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3.5 pr-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <Fingerprint className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <span>Pay with Face ID</span>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-semibold py-0">
                      Hardware Secured
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-500">
                    Fast biometric authorization for wires, transfers, and debit charges
                  </div>
                </div>
              </div>
              <Switch 
                checked={payWithFaceId} 
                onCheckedChange={(val) => {
                  setPayWithFaceId(val);
                  toast({
                    title: val ? "Face ID Payments Enabled" : "Face ID Payments Disabled",
                    description: val ? "Biometric authentication is active for payments." : "Payment PIN will be required for all transfers."
                  });
                }} 
              />
            </div>
          </Card>
        </div>

        {/* Section 3: Card Payment */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Card Payment
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
            {/* Manage Virtual Card PIN > */}
            <div 
              onClick={() => setShowVirtualCardPinModal(true)}
              className="p-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">
                    Manage Virtual Card PIN
                  </div>
                  <div className="text-xs text-gray-500">
                    Set or modify the PIN for your World Bank Virtual Platinum Card
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Card>
        </div>
      </div>

      {/* Change Payment PIN Modal */}
      <Dialog open={showChangePinModal} onOpenChange={setShowChangePinModal}>
        <DialogContent className="max-w-md bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <KeyRound className="w-5 h-5 text-purple-600" />
              <span>Change Payment PIN</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-600">
              Enter your current 4-digit PIN and set a new one for transaction authorizations.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleChangePin} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Current Payment PIN</Label>
              <Input
                type="password"
                maxLength={4}
                value={oldPin}
                onChange={(e) => setOldPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="h-10 text-center tracking-widest text-lg font-mono rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">New 4-Digit PIN</Label>
              <Input
                type="password"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="h-10 text-center tracking-widest text-lg font-mono rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Confirm New PIN</Label>
              <Input
                type="password"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="h-10 text-center tracking-widest text-lg font-mono rounded-xl"
                required
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setShowChangePinModal(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold">
                Update PIN
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Forgot Payment PIN Modal */}
      <Dialog open={showForgotPinModal} onOpenChange={setShowForgotPinModal}>
        <DialogContent className="max-w-md bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <HelpCircle className="w-5 h-5 text-amber-600" />
              <span>Reset Payment PIN</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-600">
              {forgotStep === "otp" 
                ? "We sent a 6-digit security verification code to your registered mobile (SMS 2FA active)."
                : "Create and confirm your new 4-digit payment PIN."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleForgotPinSubmit} className="space-y-4 pt-2">
            {forgotStep === "otp" ? (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-700">6-Digit Verification Code</Label>
                <Input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="884210"
                  className="h-11 text-center tracking-widest text-xl font-mono rounded-xl"
                  required
                />
                <p className="text-[11px] text-gray-500 text-center pt-1">
                  Did not receive code? <span className="text-blue-600 font-semibold cursor-pointer">Resend OTP</span>
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700">New 4-Digit Payment PIN</Label>
                  <Input
                    type="password"
                    maxLength={4}
                    value={resetPin}
                    onChange={(e) => setResetPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="h-10 text-center tracking-widest text-lg font-mono rounded-xl"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-700">Confirm New PIN</Label>
                  <Input
                    type="password"
                    maxLength={4}
                    value={resetPinConfirm}
                    onChange={(e) => setResetPinConfirm(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="h-10 text-center tracking-widest text-lg font-mono rounded-xl"
                    required
                  />
                </div>
              </>
            )}
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setShowForgotPinModal(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold">
                {forgotStep === "otp" ? "Verify Code" : "Save New PIN"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Manage Virtual Card PIN Modal */}
      <Dialog open={showVirtualCardPinModal} onOpenChange={setShowVirtualCardPinModal}>
        <DialogContent className="max-w-md bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-gray-900">
              <CreditCard className="w-5 h-5 text-emerald-600" />
              <span>Virtual Card PIN</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-600">
              Card: World Bank Visa Platinum •••• 4219. Set 4-digit PIN for ATM and merchant POS terminals.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleVirtualCardPinSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">New Card PIN</Label>
              <Input
                type="password"
                maxLength={4}
                value={cardPin}
                onChange={(e) => setCardPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="h-10 text-center tracking-widest text-lg font-mono rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-700">Confirm Card PIN</Label>
              <Input
                type="password"
                maxLength={4}
                value={cardPinConfirm}
                onChange={(e) => setCardPinConfirm(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="h-10 text-center tracking-widest text-lg font-mono rounded-xl"
                required
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setShowVirtualCardPinModal(false)} className="rounded-xl">
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold">
                Set Card PIN
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
