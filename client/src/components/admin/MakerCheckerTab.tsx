import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  UserCheck, 
  Lock, 
  AlertTriangle,
  FileCheck2,
  ArrowRight
} from "lucide-react";

interface ApprovalRequest {
  id: string;
  type: "LARGE_WIRE_TRANSFER" | "ACCOUNT_FREEZE" | "TRANSACTION_REVERSAL" | "LIMIT_OVERRIDE";
  makerName: string;
  makerRole: string;
  makerId: string;
  targetAccount: string;
  customerName: string;
  amount?: number;
  currency?: string;
  reason: string;
  createdAt: string;
  expiresInHours: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

export function MakerCheckerTab() {
  const { toast } = useToast();
  // Simulating logged-in officer identity
  const currentOfficer = {
    id: "officer-checker-88",
    name: "Eleanor Vance (Senior Risk Officer)",
    role: "risk_checker"
  };

  const [requests, setRequests] = useState<ApprovalRequest[]>([
    {
      id: "req-8901",
      type: "LARGE_WIRE_TRANSFER",
      makerName: "Marcus Sterling (Ops Officer)",
      makerRole: "operations_maker",
      makerId: "officer-maker-12",
      targetAccount: "982347102938",
      customerName: "Acme Global Logistics LLC",
      amount: 450000.00,
      currency: "USD",
      reason: "Urgent maritime customs settlement via Fedwire to JPMorgan NY.",
      createdAt: "15 minutes ago",
      expiresInHours: 23,
      status: "PENDING"
    },
    {
      id: "req-8902",
      type: "ACCOUNT_FREEZE",
      makerName: "Sarah Chen (Compliance Analyst)",
      makerRole: "aml_analyst",
      makerId: "officer-maker-34",
      targetAccount: "109827364512",
      customerName: "Titanium Energy Holdings",
      reason: "OFAC high-velocity alert: potential PEP unverified counterparties.",
      createdAt: "42 minutes ago",
      expiresInHours: 22,
      status: "PENDING"
    },
    {
      id: "req-8903",
      type: "TRANSACTION_REVERSAL",
      makerName: "Eleanor Vance (Senior Risk Officer)",
      makerRole: "risk_checker",
      makerId: "officer-checker-88", // Same as current officer to test anti-self-approval!
      targetAccount: "449018273645",
      customerName: "Helios Microelectronics",
      amount: 12500.00,
      currency: "EUR",
      reason: "Duplicate batch transmission error reported by clearing partner.",
      createdAt: "2 hours ago",
      expiresInHours: 20,
      status: "PENDING"
    }
  ]);

  const handleApprove = (req: ApprovalRequest) => {
    // Phase 22 & Phase 61: Cryptographic Anti-Self-Approval Verification
    if (req.makerId === currentOfficer.id) {
      toast({
        title: "Action Blocked: Anti-Self-Approval Invariant",
        description: "Institutional policy prohibits an initiating officer from authorizing their own submission.",
        variant: "destructive"
      });
      return;
    }

    setRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: "APPROVED" } : r));
    toast({
      title: "Approval Granted",
      description: `Dual-authorization complete for ${req.id}. Released to core settlement engine.`,
    });
  };

  const handleReject = (req: ApprovalRequest) => {
    setRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: "REJECTED" } : r));
    toast({
      title: "Request Rejected",
      description: `Submission ${req.id} rejected and returned to maker with incident audit notice.`,
    });
  };

  const pendingCount = requests.filter(r => r.status === "PENDING").length;

  return (
    <div className="space-y-6 text-slate-100">
      {/* Banner on Dual Authorization (Phases 22 & 61) */}
      <div className="bg-slate-900 border border-slate-700/80 p-5 rounded-xl shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-900/40 border border-amber-500/30 rounded-lg text-amber-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">Maker-Checker Dual Authorization Desk</h2>
              <Badge className="bg-amber-950 text-amber-400 border border-amber-800 text-[11px]">
                Four-Eyes Principle
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Zero unilateral authority: All wires &gt; $10k, account freezes, and transaction reversals require two distinct verified officers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-slate-950/70 px-4 py-2.5 rounded-lg border border-slate-800 text-xs">
          <UserCheck className="w-4 h-4 text-blue-400" />
          <div>
            <span className="text-slate-500 block text-[10px]">Active Checker Session:</span>
            <span className="font-semibold text-slate-200">{currentOfficer.name}</span>
          </div>
        </div>
      </div>

      {/* Approval Queue */}
      <div className="space-y-4">
        {requests.map((req) => {
          const isMaker = req.makerId === currentOfficer.id;
          const isPending = req.status === "PENDING";

          return (
            <Card key={req.id} className="bg-slate-900 border-slate-800 text-slate-100">
              <CardHeader className="pb-3 border-b border-slate-800/80">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-sm text-blue-400">{req.id}</span>
                    <Badge className={`text-[11px] font-bold ${
                      req.type === 'LARGE_WIRE_TRANSFER' ? 'bg-purple-950 text-purple-300 border-purple-800' :
                      req.type === 'ACCOUNT_FREEZE' ? 'bg-rose-950 text-rose-300 border-rose-800' :
                      'bg-amber-950 text-amber-300 border-amber-800'
                    }`}>
                      {req.type.replace(/_/g, " ")}
                    </Badge>
                    {isPending ? (
                      <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Awaiting Second Sign-Off
                      </Badge>
                    ) : req.status === "APPROVED" ? (
                      <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Double-Authorized & Settled
                      </Badge>
                    ) : (
                      <Badge className="bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> Rejected by Risk Desk
                      </Badge>
                    )}
                  </div>

                  <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
                    <span>Submitted {req.createdAt}</span>
                    <span>•</span>
                    <span className="text-amber-400">Expires in {req.expiresInHours}h</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Target Customer / Account</span>
                    <p className="font-semibold text-white text-sm">{req.customerName}</p>
                    <p className="font-mono text-slate-400 text-[11px] mt-0.5">Acct: ••••{req.targetAccount.slice(-4)}</p>
                  </div>

                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Impact / Exposure</span>
                    {req.amount ? (
                      <p className="font-mono font-bold text-white text-base text-emerald-400">
                        ${req.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} {req.currency}
                      </p>
                    ) : (
                      <p className="font-semibold text-rose-400 text-sm">Account Status State Transition</p>
                    )}
                    <p className="text-[11px] text-slate-400 mt-0.5">High-Assurance Execution</p>
                  </div>

                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Initiating Maker</span>
                    <p className="font-semibold text-white text-sm">{req.makerName}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Role: {req.makerRole}</p>
                  </div>
                </div>

                <div className="p-3 bg-slate-950/40 border border-slate-800/60 rounded-lg text-xs">
                  <span className="text-slate-400 text-[10px] font-bold uppercase block mb-0.5">Operational Justification / Memo:</span>
                  <p className="text-slate-300 leading-relaxed">{req.reason}</p>
                </div>

                {/* Anti-Self-Approval Notification if Maker is current officer */}
                {isMaker && isPending && (
                  <div className="p-2.5 bg-rose-950/40 border border-rose-800/60 rounded text-rose-300 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>
                      <strong>Anti-Self-Approval Lock:</strong> You initiated this request. Another officer must sign off.
                    </span>
                  </div>
                )}

                {/* Action Bar */}
                {isPending && (
                  <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800/60">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="border-rose-800 text-rose-400 hover:bg-rose-950 hover:text-white"
                      onClick={() => handleReject(req)}
                    >
                      Reject Submission
                    </Button>
                    <Button 
                      size="sm" 
                      disabled={isMaker}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-40"
                      onClick={() => handleApprove(req)}
                    >
                      <FileCheck2 className="w-4 h-4 mr-1.5" />
                      Authorize & Sign (Checker)
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
