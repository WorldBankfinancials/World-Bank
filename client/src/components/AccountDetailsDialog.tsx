import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Building2, 
  CreditCard, 
  Wallet, 
  TrendingUp, 
  CheckCircle, 
  Copy, 
  Check, 
  ArrowRightLeft, 
  Plus, 
  FileText,
  ShieldCheck,
  Share2,
  ExternalLink
} from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export interface AccountDetail {
  id: string | number;
  type: string;
  title: string;
  number: string;
  fullNumber?: string;
  routingNumber?: string;
  swift?: string;
  balance: number;
  currency?: string;
  pricing?: string;
  description: string;
  features: string[];
  icon?: any;
  isActive?: boolean;
}

interface AccountDetailsDialogProps {
  account: AccountDetail | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showBalance?: boolean;
}

export default function AccountDetailsDialog({
  account,
  open,
  onOpenChange,
  showBalance = true
}: AccountDetailsDialogProps) {
  const { toast } = useToast();
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  if (!account) return null;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    toast({
      title: "Copied to Clipboard",
      description: `${label} (${text}) copied.`,
    });
    setTimeout(() => setCopiedField(null), 2000);
  };

  const [, setLocation] = useLocation();
  const IconComponent = account.icon || (
    account.type.toLowerCase().includes('business') ? Building2 :
    account.type.toLowerCase().includes('checking') ? Wallet :
    account.type.toLowerCase().includes('saving') ? TrendingUp : CreditCard
  );

  const formattedBalance = showBalance 
    ? `$${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '••••••••';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden bg-white border border-slate-200 shadow-2xl rounded-2xl">
        {/* Top Header matching institutional banking layout */}
        <div className="p-6 pb-4 border-b border-slate-100 bg-gradient-to-b from-slate-50/70 to-white">
          <DialogHeader>
            <div className="flex items-center space-x-3.5 mb-2">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0 shadow-xs">
                <IconComponent className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <DialogTitle className="text-xl font-bold text-slate-900 truncate">
                    {account.title || `${account.type} Account`}
                  </DialogTitle>
                  <Badge variant="outline" className="font-semibold text-xs border-emerald-200 text-emerald-700 bg-emerald-50/80 flex-shrink-0">
                    {account.pricing || 'Active • Verified'}
                  </Badge>
                </div>
                <DialogDescription className="text-xs text-slate-500 mt-0.5">
                  Primary Commercial Banking • FDIC Insured
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* Account Balance Overview */}
          <div className="mt-4 p-4 bg-slate-900 text-white rounded-xl shadow-inner flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Available Balance</p>
              <h3 className="text-2xl font-bold tracking-tight text-white mt-0.5">
                {formattedBalance} <span className="text-xs font-normal text-slate-400">{account.currency || 'USD'}</span>
              </h3>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3" /> FDIC Insured
              </span>
              <p className="text-[10px] text-slate-400 mt-1 font-mono">Status: Active Account</p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 pt-4 space-y-4 max-h-[65vh] overflow-y-auto">
          {/* Description */}
          {account.description && (
            <p className="text-sm text-slate-600 leading-relaxed">
              {account.description}
            </p>
          )}

          {/* Account Numbers & Banking Identifiers */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 space-y-2.5 text-xs">
            {/* Account Number */}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Account Number</span>
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold text-slate-900">
                  {account.fullNumber || account.number}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(account.fullNumber || account.number, "Account Number")}
                  className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors cursor-pointer"
                  title="Copy Account Number"
                >
                  {copiedField === "Account Number" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Routing Number */}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Routing Number (ACH / Direct Deposit)</span>
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold text-slate-900">
                  {account.routingNumber || "021000021"}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(account.routingNumber || "021000021", "Routing Number")}
                  className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors cursor-pointer"
                  title="Copy Routing Number"
                >
                  {copiedField === "Routing Number" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* SWIFT / BIC */}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">SWIFT / BIC (Wire Transfer)</span>
              <div className="flex items-center space-x-2">
                <span className="font-mono font-bold text-slate-900">
                  {account.swift || "GLBLUS33"}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(account.swift || "GLBLUS33", "SWIFT Code")}
                  className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors cursor-pointer"
                  title="Copy SWIFT Code"
                >
                  {copiedField === "SWIFT Code" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Features and Benefits List */}
          {account.features && account.features.length > 0 && (
            <div className="space-y-2 pt-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Account Privileges & Capabilities
              </h4>
              <div className="space-y-2">
                {account.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start space-x-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-slate-700 leading-snug">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Action Buttons */}
          <div className="pt-2 grid grid-cols-2 gap-2.5">
            <Button 
              onClick={() => {
                onOpenChange(false);
                setLocation('/transfer');
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs h-9 font-medium shadow-xs cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 mr-1.5" />
              Transfer Funds
            </Button>

            <Button 
              variant="outline" 
              onClick={() => {
                onOpenChange(false);
                setLocation('/add-money');
              }}
              className="w-full text-xs h-9 font-medium border-slate-300 hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Money
            </Button>

            <Button 
              variant="outline" 
              onClick={() => {
                onOpenChange(false);
                setLocation('/statements-reports');
              }}
              className="w-full text-xs h-9 font-medium border-slate-300 hover:bg-slate-50 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              Statements
            </Button>

            <Button 
              variant="outline" 
              onClick={() => {
                onOpenChange(false);
                setLocation('/cards');
              }}
              className="w-full text-xs h-9 font-medium border-slate-300 hover:bg-slate-50 cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5 mr-1.5" />
              Debit Cards
            </Button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 font-medium">Standard Commercial Clearing & Deposit Protection</span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onOpenChange(false)}
            className="text-xs h-8 text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
