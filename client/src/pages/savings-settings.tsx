import React, { useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { PiggyBank, Sparkles, TrendingUp, Lock, RefreshCw, ShieldCheck } from "lucide-react";

export default function SavingsSettingsPage() {
  const { toast } = useToast();

  const [autoRoundUp, setAutoRoundUp] = useState(true);
  const [interestPayout, setInterestPayout] = useState("monthly");
  const [vaultLockDuration, setVaultLockDuration] = useState("90d");
  const [targetBufferEnabled, setTargetBufferEnabled] = useState(true);

  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      <Header title="Savings Settings" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-4">
        {/* Intro */}
        <p className="text-xs text-gray-500 px-1 font-medium">
          Configure automated institutional high-yield yields, round-up rules, and locked vault buffers
        </p>

        {/* 1. Auto Round-up */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
            <div className="flex items-center gap-3.5 pr-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                <PiggyBank className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  <span>Auto-Save Round-Ups</span>
                  <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-semibold py-0">
                    5.25% APY
                  </Badge>
                </div>
                <div className="text-xs text-gray-500">
                  Round up card transactions to the nearest dollar and auto-deposit into High-Yield Vault
                </div>
              </div>
            </div>
            <Switch 
              checked={autoRoundUp} 
              onCheckedChange={(val) => {
                setAutoRoundUp(val);
                toast({
                  title: val ? "Round-Ups Activated" : "Round-Ups Paused",
                  description: val ? "Transaction spare change will be automatically swept." : "Auto-sweep paused."
                });
              }} 
            />
          </div>

          {/* Overdraft Buffer Protection */}
          <div className="p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
            <div className="flex items-center gap-3.5 pr-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900">
                  Target Reserve Protection
                </div>
                <div className="text-xs text-gray-500">
                  Maintain a minimum $10,000 cash reserve in Primary Checking before sweeping excess
                </div>
              </div>
            </div>
            <Switch 
              checked={targetBufferEnabled} 
              onCheckedChange={(val) => {
                setTargetBufferEnabled(val);
                toast({
                  title: val ? "Buffer Active" : "Buffer Disabled",
                  description: val ? "Minimum checking reserve protected." : "Reserve limit removed."
                });
              }} 
            />
          </div>
        </Card>

        {/* 2. High-Yield Interest Payout Schedule */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Interest Payout Frequency
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900">
                  Yield Settlement Cycle
                </div>
                <div className="text-xs text-gray-500">
                  Choose when accrued interest compounds and disburses into liquid checking
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {[
                { id: "monthly", label: "Monthly Compounding", note: "1st of every month" },
                { id: "quarterly", label: "Quarterly Settlement", note: "End of fiscal quarter" },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setInterestPayout(opt.id);
                    toast({
                      title: "Settlement Frequency Updated",
                      description: `Yield will settle ${opt.label.toLowerCase()}.`
                    });
                  }}
                  className={`p-3 text-left rounded-xl transition-all cursor-pointer border ${
                    interestPayout === opt.id
                      ? 'bg-amber-50 border-amber-300 text-amber-950 shadow-2xs'
                      : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-xs font-bold block">{opt.label}</span>
                  <span className="text-[10px] text-gray-500 block">{opt.note}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* 3. Fixed Vault Lock Duration */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
            Term Vault Lock Period
          </h2>
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900">
                  Guaranteed Rate Lock Period
                </div>
                <div className="text-xs text-gray-500">
                  Lock institutional deposits to guarantee fixed sovereign rates up to 5.75%
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1">
              {[
                { id: "30d", label: "30 Days", rate: "4.85%" },
                { id: "90d", label: "90 Days", rate: "5.25%" },
                { id: "180d", label: "180 Days", rate: "5.50%" },
                { id: "365d", label: "365 Days", rate: "5.75%" },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setVaultLockDuration(opt.id);
                    toast({
                      title: "Vault Lock Duration Selected",
                      description: `${opt.label} term locked at ${opt.rate} APY.`
                    });
                  }}
                  className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    vaultLockDuration === opt.id
                      ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <span className="block">{opt.label}</span>
                  <span className={`text-[10px] block ${vaultLockDuration === opt.id ? 'text-purple-200' : 'text-purple-600'}`}>
                    {opt.rate}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
}
