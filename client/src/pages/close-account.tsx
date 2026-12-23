import React, { useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { AlertTriangle, AlertOctagon, ShieldAlert, CheckCircle2, Headphones } from "lucide-react";

export default function CloseAccountPage() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [confirmText, setConfirmText] = useState("");
  const [securityPin, setSecurityPin] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [reason, setReason] = useState("");

  const handleInitiateClose = (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText.trim().toUpperCase() !== "CLOSE") {
      toast({
        title: "Confirmation Keyword Required",
        description: "Please type CLOSE in uppercase to proceed.",
        variant: "destructive"
      });
      return;
    }
    if (securityPin.length !== 4) {
      toast({
        title: "PIN Required",
        description: "Please enter your 4-digit payment PIN for authorization.",
        variant: "destructive"
      });
      return;
    }
    setShowConfirmModal(true);
  };

  const handleFinalClose = () => {
    setShowConfirmModal(false);
    toast({
      title: "Account Termination Review Dispatched",
      description: "A World Bank service representative has been assigned to finalize your account closure within 24 hours.",
      variant: "destructive"
    });
    setTimeout(() => {
      setLocation("/settings");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      <Header title="Close Account" />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-4">
        {/* Warning Banner */}
        <div className="rounded-3xl p-5 bg-red-50 border border-red-200 text-red-900 space-y-2">
          <div className="flex items-center gap-2.5">
            <AlertOctagon className="w-5 h-5 text-red-600 flex-shrink-0" />
            <h2 className="text-sm font-bold text-red-950">
              Account Termination Notice
            </h2>
          </div>
          <p className="text-xs text-red-800 leading-relaxed">
            Closing your account permanently revokes access to Fedwire settlement channels, institutional FDIC insurance clearance, credit lines, and high-yield vaults.
          </p>
        </div>

        {/* Requirements Checklist */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-4 space-y-2.5">
          <span className="text-xs font-bold text-gray-800 block uppercase tracking-wider">
            Mandatory Closure Checklist
          </span>
          <ul className="text-xs text-gray-600 space-y-2">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>All pending inward and outward wire transactions must be settled.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>Transfer all account balances ($0.00 balance required).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>All virtual and physical debit cards will be immediately destroyed.</span>
            </li>
          </ul>
        </Card>

        {/* Closure Form */}
        <form onSubmit={handleInitiateClose} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-gray-700">Reason for Closing</Label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="Transferring to another entity">Transferring treasury to another entity</option>
              <option value="Temporary closure">Temporary business restructuring</option>
              <option value="Fees or limits">Seeking higher limit tiers elsewhere</option>
              <option value="Other">Other institutional preference</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-gray-700">Type "CLOSE" to Confirm</Label>
            <Input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="CLOSE"
              className="h-10 text-center tracking-widest text-sm font-bold uppercase rounded-xl border-red-200"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-gray-700">Payment PIN (4 Digits)</Label>
            <Input
              type="password"
              maxLength={4}
              value={securityPin}
              onChange={(e) => setSecurityPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="h-10 text-center tracking-widest text-lg font-mono rounded-xl border-gray-200"
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-xs cursor-pointer"
          >
            Initiate Account Closure
          </Button>
        </form>

        {/* Support Help */}
        <div className="p-4 rounded-2xl bg-white border border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Headphones className="w-5 h-5 text-teal-600" />
            <div>
              <span className="text-xs font-bold text-gray-900 block">Need assistance or higher limits?</span>
              <span className="text-[11px] text-gray-500">Speak with our VIP institutional desk first</span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/customer-support")}
            className="rounded-xl text-xs font-semibold"
          >
            Contact
          </Button>
        </div>
      </div>

      {/* Final Confirmation Modal */}
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent className="max-w-md bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span>Final Confirmation</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-600 pt-1 leading-relaxed">
              Are you completely sure you want to terminate your World Bank Institutional Core account? This action cannot be reversed once processed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowConfirmModal(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button onClick={handleFinalClose} className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl">
              Confirm Permanent Closure
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
