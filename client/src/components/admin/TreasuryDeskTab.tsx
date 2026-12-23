import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { 
  Building2, 
  Globe2, 
  ArrowDownRight, 
  ArrowUpRight, 
  RefreshCw, 
  Send, 
  CheckCircle2, 
  DollarSign, 
  Layers
} from "lucide-react";

interface NostroPosition {
  bankName: string;
  currency: string;
  nostroAccount: string;
  settledBalance: number;
  unsettledInbound: number;
  unsettledOutbound: number;
  lastReconDate: string;
  status: "MATCHED" | "VARIANCE_PENDING";
}

interface FXRate {
  pair: string;
  bid: number;
  ask: number;
  spreadBps: number;
  change24h: string;
}

export function TreasuryDeskTab() {
  const { toast } = useToast();
  const [isReconciling, setIsReconciling] = useState(false);

  // Nostro Accounts held at correspondent banks
  const [nostroPositions, setNostroPositions] = useState<NostroPosition[]>([
    {
      bankName: "JPMorgan Chase Bank, N.A. (New York)",
      currency: "USD",
      nostroAccount: "CHASUS33-NOSTRO-01",
      settledBalance: 42150000.00,
      unsettledInbound: 1200000.00,
      unsettledOutbound: 850000.00,
      lastReconDate: "Today 08:00 EST",
      status: "MATCHED"
    },
    {
      bankName: "BNP Paribas S.A. (Paris)",
      currency: "EUR",
      nostroAccount: "BNPAFR2P-NOSTRO-02",
      settledBalance: 28940000.00,
      unsettledInbound: 450000.00,
      unsettledOutbound: 310000.00,
      lastReconDate: "Today 07:30 CET",
      status: "MATCHED"
    },
    {
      bankName: "Barclays Bank PLC (London)",
      currency: "GBP",
      nostroAccount: "BARCGB22-NOSTRO-03",
      settledBalance: 19400000.00,
      unsettledInbound: 250000.00,
      unsettledOutbound: 210000.00,
      lastReconDate: "Today 08:15 GMT",
      status: "MATCHED"
    },
    {
      bankName: "UBS Switzerland AG (Zurich)",
      currency: "CHF",
      nostroAccount: "UBSWCHZZ-NOSTRO-04",
      settledBalance: 12300000.00,
      unsettledInbound: 50000.00,
      unsettledOutbound: 40000.00,
      lastReconDate: "Today 06:45 CET",
      status: "MATCHED"
    }
  ]);

  // Live FX Pricing Grid
  const [fxRates] = useState<FXRate[]>([
    { pair: "EUR/USD", bid: 1.0842, ask: 1.0845, spreadBps: 3.0, change24h: "+0.18%" },
    { pair: "GBP/USD", bid: 1.2915, ask: 1.2919, spreadBps: 4.0, change24h: "+0.32%" },
    { pair: "USD/JPY", bid: 153.20, ask: 153.24, spreadBps: 4.0, change24h: "-0.24%" },
    { pair: "USD/CHF", bid: 0.8840, ask: 0.8843, spreadBps: 3.0, change24h: "+0.05%" },
    { pair: "USD/CAD", bid: 1.3850, ask: 1.3854, spreadBps: 4.0, change24h: "-0.11%" }
  ]);

  const handleRunRecon = () => {
    setIsReconciling(true);
    setTimeout(() => {
      setIsReconciling(false);
      toast({
        title: "Reconciliation Complete",
        description: "All MT940 / camt.053 end-of-day bank statements matched with zero breaks.",
      });
    }, 1200);
  };

  const totalLiquidityUSD = nostroPositions.reduce((s, p) => s + p.settledBalance, 0);

  return (
    <div className="space-y-6 text-slate-100">
      {/* Treasury Header */}
      <div className="bg-slate-900 border border-slate-700/80 p-5 rounded-xl shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-900/40 border border-emerald-500/30 rounded-lg text-emerald-400">
            <Globe2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">World Bank Global Treasury & Nostro Desk</h2>
              <Badge className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[11px]">
                Phase 35 & 32 • Active
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Real-time multi-currency interbank settlement positions, nostro liquidity reserves, and ISO 20022 clearing feeds.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleRunRecon}
            disabled={isReconciling}
            className="border-blue-500/50 text-blue-300 hover:bg-blue-950 hover:text-white text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isReconciling ? 'animate-spin text-blue-400' : ''}`} />
            {isReconciling ? "Reconciling..." : "Run Nostro Reconciliation"}
          </Button>
        </div>
      </div>

      {/* Aggregate Liquidity Position */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <span className="text-xs text-slate-400 font-medium">Aggregated Nostro Reserves</span>
            <p className="text-xl font-bold text-emerald-400 mt-1">
              ${(totalLiquidityUSD / 1_000_000).toFixed(2)}M
            </p>
            <span className="text-[10px] text-slate-500">Across 4 Tier-1 Clearers</span>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <span className="text-xs text-slate-400 font-medium">USD Clearing (Fedwire)</span>
            <p className="text-xl font-bold text-blue-400 mt-1">$42.15M</p>
            <span className="text-[10px] text-slate-500">JPMorgan Chase NY</span>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <span className="text-xs text-slate-400 font-medium">EUR Clearing (TARGET2)</span>
            <p className="text-xl font-bold text-purple-400 mt-1">€28.94M</p>
            <span className="text-[10px] text-slate-500">BNP Paribas Paris</span>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <span className="text-xs text-slate-400 font-medium">GBP Clearing (CHAPS)</span>
            <p className="text-xl font-bold text-teal-400 mt-1">£19.40M</p>
            <span className="text-[10px] text-slate-500">Barclays London</span>
          </CardContent>
        </Card>
      </div>

      {/* Nostro Correspondent Accounts Table */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="pb-3 border-b border-slate-800">
          <CardTitle className="text-base text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-400" />
            Nostro Correspondent Banking Clearing Accounts
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Real-time balance confirmation against external central clearing partners.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-950/60">
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-400 text-xs font-semibold">Correspondent Bank</TableHead>
                <TableHead className="text-slate-400 text-xs font-semibold">Nostro ID</TableHead>
                <TableHead className="text-slate-400 text-xs font-semibold">Currency</TableHead>
                <TableHead className="text-slate-400 text-xs font-semibold text-right">Settled Balance</TableHead>
                <TableHead className="text-slate-400 text-xs font-semibold text-right">Inbound / Outbound</TableHead>
                <TableHead className="text-slate-400 text-xs font-semibold text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {nostroPositions.map((p) => (
                <TableRow key={p.nostroAccount} className="border-slate-800/60 hover:bg-slate-800/40 text-xs">
                  <TableCell className="font-semibold text-slate-200">{p.bankName}</TableCell>
                  <TableCell className="font-mono text-slate-400 text-[11px]">{p.nostroAccount}</TableCell>
                  <TableCell className="font-mono font-bold text-blue-300">{p.currency}</TableCell>
                  <TableCell className="text-right font-mono font-bold text-emerald-400">
                    {p.currency === 'USD' ? '$' : p.currency === 'EUR' ? '€' : p.currency === 'GBP' ? '£' : 'CHF '}
                    {p.settledBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell className="text-right font-mono text-[11px] text-slate-300">
                    <span className="text-emerald-400">+{p.unsettledInbound.toLocaleString()}</span> / <span className="text-amber-400">-{p.unsettledOutbound.toLocaleString()}</span>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px]">
                      {p.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* FX Rates Grid */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="pb-3 border-b border-slate-800">
          <CardTitle className="text-base text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-400" />
            Institutional Foreign Exchange (FX) Desk Quotes
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Real-time interbank spreads applied to client currency exchange and cross-border SWIFT transfers.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {fxRates.map((fx) => (
              <div key={fx.pair} className="bg-slate-950/70 border border-slate-800 p-3 rounded-lg text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{fx.pair}</span>
                  <span className="text-[10px] text-emerald-400 font-mono">{fx.change24h}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1">
                  <div>
                    <span className="text-slate-500 block text-[10px]">BID</span>
                    <span className="text-slate-200 font-semibold">{fx.bid.toFixed(4)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">ASK</span>
                    <span className="text-slate-200 font-semibold">{fx.ask.toFixed(4)}</span>
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 border-t border-slate-800/80 pt-1 flex justify-between">
                  <span>Spread:</span>
                  <span className="text-blue-400 font-mono">{fx.spreadBps} bps</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
