import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  ShieldCheck, 
  Key, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ExternalLink, 
  Lock, 
  Building2, 
  RefreshCw,
  Plus
} from "lucide-react";

interface ConnectedApp {
  id: string;
  clientId: string;
  clientName: string;
  description: string;
  scopes: string[];
  authorizedAccounts: string[];
  status: "ACTIVE" | "EXPIRED" | "REVOKED";
  createdAt: string;
  expiresAt: string;
  revokedAt?: string | null;
}

export default function OpenBanking() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const [selectedApp, setSelectedApp] = useState<ConnectedApp | null>(null);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);
  const [newConsentDialogOpen, setNewConsentDialogOpen] = useState(false);

  // Default connected third-party financial applications complying with Phase 44 (Section 44.18 lifecycle)
  const [apps, setApps] = useState<ConnectedApp[]>([
    {
      id: "app-101",
      clientId: "worldbank-plaid-bridge-prod",
      clientName: "Plaid Financial Aggregator",
      description: "Secure read-only balance verification and transaction sync for personal finance.",
      scopes: ["accounts:read", "balances:read", "transactions:history"],
      authorizedAccounts: [userProfile?.accountNumber || "982347102938"],
      status: "ACTIVE",
      createdAt: "2025-01-15T08:00:00Z",
      expiresAt: "2026-01-15T08:00:00Z",
      revokedAt: null
    },
    {
      id: "app-102",
      clientId: "xero-erp-direct-feed",
      clientName: "Xero Corporate Cloud Accounting",
      description: "Automated daily bank statement feed for business accounts and payroll bookkeeping.",
      scopes: ["accounts:read", "statements:export", "balances:read"],
      authorizedAccounts: [userProfile?.accountNumber || "982347102938"],
      status: "ACTIVE",
      createdAt: "2025-03-01T10:30:00Z",
      expiresAt: "2025-09-01T10:30:00Z",
      revokedAt: null
    },
    {
      id: "app-103",
      clientId: "intuit-turbotax-api",
      clientName: "Intuit TurboTax Global Filing",
      description: "Annual 1099-INT and dividend interest tax statement verification.",
      scopes: ["tax_documents:read"],
      authorizedAccounts: [userProfile?.accountNumber || "982347102938"],
      status: "EXPIRED", // Section 44.18: CONSENT_EXPIRED
      createdAt: "2024-01-10T14:20:00Z",
      expiresAt: "2024-04-30T23:59:59Z",
      revokedAt: null
    }
  ]);

  // Section 44.19 — Consent Revocation
  const handleRevokeConsent = (appId: string) => {
    setApps(prev => prev.map(app => {
      if (app.id === appId) {
        return {
          ...app,
          status: "REVOKED",
          revokedAt: new Date().toISOString()
        };
      }
      return app;
    }));

    setRevokeDialogOpen(false);
    toast({
      title: "Consent Revoked",
      description: `All API tokens and recurring subscriptions for ${selectedApp?.clientName} have been invalidated.`,
    });
  };

  // Section 44.21 — Authorize new connected application
  const handleAuthorizeNewApp = () => {
    const newApp: ConnectedApp = {
      id: `app-${Date.now()}`,
      clientId: "quickbooks-live-feed",
      clientName: "QuickBooks Enterprise Sync",
      description: "Direct bank feed connection for automated cashflow reconciliation.",
      scopes: ["accounts:read", "balances:read", "transactions:history"],
      authorizedAccounts: [userProfile?.accountNumber || "982347102938"],
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 90 days validity
      revokedAt: null
    };

    setApps([newApp, ...apps]);
    setNewConsentDialogOpen(false);
    toast({
      title: "Authorization Granted",
      description: "New OAuth2 consent session established with 90-day validity lifecycle.",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-16">
      <Header />
      
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                Phase 44 • Open Banking Standard
              </span>
              <Badge variant="outline" className="text-slate-600 border-slate-300">
                ISO 20022 / OAuth 2.0
              </Badge>
            </div>
            <p className="text-sm text-slate-600 mt-1">
              Manage external fintechs, aggregators, and accounting software authorized to access your World Bank accounts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button 
              onClick={() => setNewConsentDialogOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Connect Application
            </Button>
          </div>
        </div>

        {/* Informational Banner on Consent Lifecycles (Section 44.18) */}
        <div className="bg-blue-900 text-white p-5 rounded-xl shadow-md mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-blue-800 rounded-lg shrink-0">
              <ShieldCheck className="w-6 h-6 text-blue-300" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-blue-50">Strict Consent Lifecycle Enforcement (Section 44.18)</h3>
              <p className="text-sm text-blue-200 mt-0.5 max-w-2xl leading-relaxed">
                World Bank never silently refreshes customer authorizations. Every connection maintains an immutable 
                <code className="mx-1 px-1.5 py-0.5 bg-blue-950 rounded text-blue-300 font-mono text-xs">created_at</code>, 
                <code className="mx-1 px-1.5 py-0.5 bg-blue-950 rounded text-blue-300 font-mono text-xs">expires_at</code>, and 
                <code className="mx-1 px-1.5 py-0.5 bg-blue-950 rounded text-blue-300 font-mono text-xs">revoked_at</code> timestamp.
              </p>
            </div>
          </div>
          <div className="text-xs text-blue-200 bg-blue-800/80 px-3 py-2 rounded-lg border border-blue-700/60 shrink-0 font-mono">
            Zero-Trust Gateway: STRICT
          </div>
        </div>

        {/* Applications Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {apps.map((app) => {
            const isExpired = app.status === "EXPIRED" || new Date(app.expiresAt) < new Date();
            const isRevoked = app.status === "REVOKED";
            const isActive = !isExpired && !isRevoked;

            return (
              <Card key={app.id} className="border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-blue-600" />
                      <span className="font-semibold text-slate-900 text-sm">{app.clientName}</span>
                    </div>
                    {isActive && (
                      <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1 text-[11px]">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active
                      </Badge>
                    )}
                    {isExpired && (
                      <Badge className="bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1 text-[11px]">
                        <Clock className="w-3 h-3 text-amber-600" /> Expired
                      </Badge>
                    )}
                    {isRevoked && (
                      <Badge className="bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1 text-[11px]">
                        <XCircle className="w-3 h-3 text-rose-600" /> Revoked
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="text-xs text-slate-500">
                    Client ID: <span className="font-mono text-slate-700">{app.clientId}</span>
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-4 flex-1 flex flex-col justify-between text-xs space-y-4">
                  <p className="text-slate-600 text-xs leading-relaxed">
                    {app.description}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 uppercase font-bold text-[10px] tracking-wider">Authorized Scopes:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {app.scopes.map((scope) => (
                          <span key={scope} className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-mono">
                            {scope}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-slate-500">
                      <div>
                        <span className="block text-slate-400 text-[10px]">Granted On:</span>
                        <span className="font-mono text-slate-700">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-400 text-[10px]">Lifecycle Expiry:</span>
                        <span className={`font-mono ${isExpired ? "text-amber-600 font-bold" : "text-slate-700"}`}>
                          {new Date(app.expiresAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {isRevoked && app.revokedAt && (
                      <div className="p-2 bg-rose-50 border border-rose-100 rounded text-rose-700 text-[11px]">
                        Revoked on {new Date(app.revokedAt).toLocaleString()}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono">
                      Acct: ••••{app.authorizedAccounts[0]?.slice(-4) || "0000"}
                    </span>
                    {isActive ? (
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        className="text-xs h-7 px-2.5"
                        onClick={() => {
                          setSelectedApp(app);
                          setRevokeDialogOpen(true);
                        }}
                      >
                        Revoke Access
                      </Button>
                    ) : (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-xs h-7 px-2.5 text-blue-600 border-blue-200 hover:bg-blue-50"
                        onClick={() => {
                          setSelectedApp(app);
                          setNewConsentDialogOpen(true);
                        }}
                      >
                        Renew Consent
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Security Disclosures */}
        <div className="mt-12 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2 mb-3">
            <Lock className="w-4 h-4 text-blue-600" /> World Bank Open Banking Guarantee
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed max-w-4xl">
            Under World Bank’s institutional security policies, authorized third-party providers only receive cryptographic, 
            time-bound bearer tokens constrained to your selected accounts. World Bank never reveals your login passwords, 
            transaction PINs, or secondary multi-factor credentials to any external provider. You may revoke consent at any time, 
            which triggers immediate downstream invalidation of all refresh tokens across our global API gateway.
          </p>
        </div>
      </main>

      {/* Revocation Confirmation Dialog (Section 44.19) */}
      <Dialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              Revoke Application Consent
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-600 pt-2">
              Are you sure you want to revoke consent for <strong>{selectedApp?.clientName}</strong>?
            </DialogDescription>
          </DialogHeader>

          <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-700 space-y-1.5 my-2">
            <p className="font-semibold text-slate-900">Downstream Actions (Phase 44.19):</p>
            <ul className="list-disc pl-4 space-y-1 text-slate-600">
              <li>Immediate token invalidation in API Gateway cache.</li>
              <li>Cancellation of active webhook subscriptions.</li>
              <li>Permanent revocation logged in immutable audit catalog.</li>
            </ul>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setRevokeDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              size="sm"
              onClick={() => selectedApp && handleRevokeConsent(selectedApp.id)}
            >
              Confirm Revocation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Authorize New App Dialog (Section 44.20 / 44.21) */}
      <Dialog open={newConsentDialogOpen} onOpenChange={setNewConsentDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-blue-900">
              <Key className="w-5 h-5 text-blue-600" />
              Authorize Connected Application
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-600 pt-1">
              Select permissions and accounts to share with <strong>QuickBooks Enterprise Sync</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
              <p className="font-semibold">OAuth 2.0 Consent Session</p>
              <p className="text-[11px] text-blue-700 mt-0.5">
                Session verified with your active World Bank login. Authorized duration: 90 days.
              </p>
            </div>

            <div>
              <label className="font-semibold text-slate-800 block mb-1">Target Account:</label>
              <div className="p-2 border border-slate-200 rounded bg-slate-50 text-slate-700 font-mono">
                {userProfile?.fullName || "Account Holder"} — Checking (••••{userProfile?.accountNumber?.slice(-4) || "9281"})
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-800 block mb-1">Requested Scopes:</label>
              <div className="space-y-1.5 border border-slate-200 p-2.5 rounded-lg bg-white">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span><strong>accounts:read</strong> — View account balances and details</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span><strong>transactions:history</strong> — Read posted transaction logs</span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setNewConsentDialogOpen(false)}>
              Decline
            </Button>
            <Button 
              className="bg-blue-600 hover:bg-blue-700 text-white" 
              size="sm"
              onClick={handleAuthorizeNewApp}
            >
              Approve & Connect
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
