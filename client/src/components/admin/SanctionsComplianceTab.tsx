import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { 
  ShieldCheck, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  UserX, 
  Fingerprint, 
  Flag
} from "lucide-react";

interface ScreeningAlert {
  id: string;
  targetName: string;
  sourceList: "OFAC_SDN" | "UN_CONSOLIDATED" | "EU_SANCTIONS" | "PEP_DATABASE";
  matchConfidence: number;
  triggerField: string;
  status: "FLAGGED" | "CLEARED" | "SAR_FILED";
  detectedAt: string;
  details: string;
}

export function SanctionsComplianceTab() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [screeningResult, setScreeningResult] = useState<any | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  // Active AML & Sanction Alerts
  const [alerts, setAlerts] = useState<ScreeningAlert[]>([
    {
      id: "AML-2025-081",
      targetName: "Petro-Caspian Trading Ltd",
      sourceList: "OFAC_SDN",
      matchConfidence: 94.2,
      triggerField: "Counterparty Beneficiary Name",
      status: "FLAGGED",
      detectedAt: "Today 10:14 UTC",
      details: "High-probability match against Sectoral Sanctions Identification (SSI) List."
    },
    {
      id: "AML-2025-082",
      targetName: "Dmitri Rostov (Executive VP)",
      sourceList: "PEP_DATABASE",
      matchConfidence: 89.0,
      triggerField: "Ultimate Beneficial Owner (UBO)",
      status: "FLAGGED",
      detectedAt: "Today 09:30 UTC",
      details: "Politically Exposed Person: Senior ministry official in Eastern Europe."
    },
    {
      id: "AML-2025-080",
      targetName: "Global Maritime Logistics SA",
      sourceList: "EU_SANCTIONS",
      matchConfidence: 62.1,
      triggerField: "Vessel IMO Number",
      status: "CLEARED",
      detectedAt: "Yesterday 16:45 UTC",
      details: "False positive: Secondary entity verification confirmed clear of restrictions."
    }
  ]);

  // Live Real-Time Screening Simulator
  const handleRunScreening = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const queryLower = searchQuery.toLowerCase();
      // Test names for demonstration
      if (queryLower.includes("sanction") || queryLower.includes("rostov") || queryLower.includes("iran") || queryLower.includes("syria")) {
        setScreeningResult({
          match: true,
          query: searchQuery,
          list: "OFAC / International Watchlist",
          score: 96.5,
          decision: "BLOCK_AND_FREEZE",
          reason: "Direct match on Specially Designated Nationals (SDN) List."
        });
      } else {
        setScreeningResult({
          match: false,
          query: searchQuery,
          list: "All 4 International Watchlists (OFAC, UN, EU, PEP)",
          score: 0.0,
          decision: "CLEARED",
          reason: "No sanctions or adverse media matches found."
        });
      }
    }, 600);
  };

  const handleClearAlert = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: "CLEARED" } : a));
    toast({
      title: "Alert Cleared by Compliance Desk",
      description: `False positive documented and logged to regulatory audit trail.`,
    });
  };

  const handleFileSAR = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: "SAR_FILED" } : a));
    toast({
      title: "Suspicious Activity Report (SAR) Generated",
      description: `Form FinCEN 111 / International FIU report dispatched to compliance vault.`,
    });
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* AML Banner */}
      <div className="bg-slate-900 border border-slate-700/80 p-5 rounded-xl shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-rose-900/40 border border-rose-500/30 rounded-lg text-rose-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">World Bank AML & Sanctions Screening Desk</h2>
              <Badge className="bg-rose-950 text-rose-400 border border-rose-800 text-[11px]">
                Phase 31 • OFAC / UN / EU / PEP
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Real-time fuzzy name matching, ultimate beneficial owner (UBO) verification, and automated FinCEN Suspicious Activity Reporting.
            </p>
          </div>
        </div>

        <div className="bg-slate-950/70 px-4 py-2.5 rounded-lg border border-slate-800 text-xs">
          <span className="text-slate-500 block text-[10px]">Watchlists Active:</span>
          <span className="font-mono text-emerald-400 font-semibold">4 / 4 Synced (100% Up-to-Date)</span>
        </div>
      </div>

      {/* Real-Time Screening Search Simulator */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="pb-3 border-b border-slate-800">
          <CardTitle className="text-base text-white flex items-center gap-2">
            <Search className="w-4 h-4 text-blue-400" />
            Live Entity / Counterparty Sanctions Check
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Screen any individual, enterprise, or bank identifier against live international sanction registries before wire processing.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
          <form onSubmit={handleRunScreening} className="flex gap-2">
            <Input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter counterparty name, corporate entity, or vessel IMO (e.g. 'Petro-Caspian' or 'Jane Doe')..."
              className="bg-slate-950 border-slate-800 text-white text-xs h-9"
            />
            <Button 
              type="submit" 
              disabled={isScanning || !searchQuery.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-9 px-4 shrink-0"
            >
              {isScanning ? "Scanning Watchlists..." : "Screen Entity"}
            </Button>
          </form>

          {screeningResult && (
            <div className={`p-4 rounded-lg border text-xs space-y-2 ${
              screeningResult.match 
                ? 'bg-rose-950/40 border-rose-800 text-rose-200' 
                : 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold">
                  {screeningResult.match ? (
                    <XCircle className="w-5 h-5 text-rose-400" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  )}
                  <span>Decision: {screeningResult.decision}</span>
                </div>
                <Badge className={screeningResult.match ? 'bg-rose-900 text-rose-300' : 'bg-emerald-900 text-emerald-300'}>
                  {screeningResult.score > 0 ? `Match Confidence: ${screeningResult.score}%` : 'Clean Clearance'}
                </Badge>
              </div>
              <p className="text-slate-300 text-xs">
                <strong>Subject:</strong> {screeningResult.query} • <strong>Database:</strong> {screeningResult.list}
              </p>
              <p className="text-slate-400 text-xs">{screeningResult.reason}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Screening Alerts */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="pb-3 border-b border-slate-800">
          <CardTitle className="text-base text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Compliance Queue & Watchlist Matches
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Pending transactions held at compliance gateway pending officer review or regulatory report filing.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 space-y-3">
          {alerts.map((alert) => (
            <div key={alert.id} className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-lg text-xs space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-blue-400">{alert.id}</span>
                  <Badge className="bg-rose-950 text-rose-300 border border-rose-800 text-[10px]">
                    {alert.sourceList.replace(/_/g, " ")}
                  </Badge>
                  <span className="text-slate-400 text-xs font-mono">Match: {alert.matchConfidence}%</span>
                </div>
                <div className="text-right text-[11px] font-mono text-slate-400">
                  {alert.detectedAt}
                </div>
              </div>

              <div>
                <p className="font-semibold text-white text-sm">{alert.targetName}</p>
                <p className="text-slate-400 text-xs mt-0.5">Trigger: {alert.triggerField}</p>
                <p className="text-slate-300 text-xs mt-1 bg-slate-900/60 p-2 rounded border border-slate-800/40">
                  {alert.details}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <Badge className={
                  alert.status === 'FLAGGED' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                  alert.status === 'CLEARED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                  'bg-purple-950 text-purple-300 border border-purple-800'
                }>
                  Status: {alert.status.replace(/_/g, " ")}
                </Badge>

                {alert.status === 'FLAGGED' && (
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="border-slate-700 text-slate-300 hover:bg-slate-800 text-[11px] h-7"
                      onClick={() => handleClearAlert(alert.id)}
                    >
                      Dismiss (False Positive)
                    </Button>
                    <Button 
                      size="sm" 
                      className="bg-purple-600 hover:bg-purple-700 text-white text-[11px] h-7 flex items-center gap-1"
                      onClick={() => handleFileSAR(alert.id)}
                    >
                      <Flag className="w-3 h-3" /> File SAR Report
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
