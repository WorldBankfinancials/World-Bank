import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Database, Server, Shield, CheckCircle2, RefreshCw, Cpu, 
  Layers, Radio, Lock, Zap, HelpCircle, ArrowRight
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function SupabaseStatusCard() {
  const [status, setStatus] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const res = await authenticatedFetch('/api/admin/supabase-status');
      if (res.ok) {
        const d = await res.json();
        setStatus(d);
      }
    } catch (err: any) {
      toast({ title: 'Status check failed', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  return (
    <div className="space-y-6">
      {/* Overview Explanation Banner */}
      <Card className="bg-slate-800 border-slate-700 text-white">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-lg">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  Supabase Backend & Architecture Status
                  <Badge className="bg-emerald-600 text-white text-xs font-semibold">
                    Direct Cloud Connection
                  </Badge>
                </CardTitle>
                <p className="text-slate-400 text-xs mt-0.5">
                  Real-time synchronization with Supabase Cloud PostgreSQL 15 & Supabase Auth Engine
                </p>
              </div>
            </div>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={fetchStatus} 
              disabled={loading}
              className="border-slate-600 text-slate-300 hover:bg-slate-700 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh Telemetry
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          {/* Answer to user's question */}
          <div className="p-4 bg-slate-900/80 rounded-lg border border-slate-700/80 space-y-3">
            <div className="flex items-start gap-2.5">
              <HelpCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-blue-300">How This Admin Portal Connects to Supabase:</h4>
                <p className="text-slate-300 leading-relaxed mt-1 text-xs">
                  This custom <strong>World Bank Admin Portal</strong> is directly integrated with your 
                  <strong> Supabase Cloud</strong> instance (Project: <code className="text-emerald-300 font-mono">{status?.projectRef || 'icbsxmrmorkdgxtumamu'}</code>). 
                  It communicates via the official <code className="text-blue-300 font-mono">@supabase/supabase-js</code> SDK with 
                  <strong> Service Role</strong> privileges, granting complete administrative control over your database, auth, storage, and real-time channels:
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="p-3 bg-slate-800 rounded border border-slate-700">
                <span className="font-bold text-white flex items-center gap-1.5 mb-1">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" /> Supabase Auth Admin
                </span>
                <p className="text-slate-400 text-[11px] leading-normal">
                  Direct management of Supabase Auth users, passwords, email confirmations, role overrides, and session control.
                </p>
              </div>

              <div className="p-3 bg-slate-800 rounded border border-slate-700">
                <span className="font-bold text-white flex items-center gap-1.5 mb-1">
                  <Layers className="w-3.5 h-3.5 text-blue-400" /> PostgreSQL Full CRUD
                </span>
                <p className="text-slate-400 text-[11px] leading-normal">
                  Unrestricted database access to insert, update, backdate, or delete records across all tables with bypassed RLS.
                </p>
              </div>

              <div className="p-3 bg-slate-800 rounded border border-slate-700">
                <span className="font-bold text-white flex items-center gap-1.5 mb-1">
                  <Radio className="w-3.5 h-3.5 text-purple-400" /> Live Realtime WebSockets
                </span>
                <p className="text-slate-400 text-[11px] leading-normal">
                  Subscribed to Supabase Realtime broadcast channels for live customer chat messages, ticket notifications, and transfers.
                </p>
              </div>
            </div>
          </div>

          {/* Connection Metrics */}
          {status && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 bg-slate-700/50 rounded-lg border border-slate-600/50">
                <p className="text-slate-400 text-[11px]">Database Ping</p>
                <p className="text-lg font-bold text-emerald-400 mt-0.5">{status.pingTimeMs} ms</p>
                <p className="text-[10px] text-slate-500">Live Latency</p>
              </div>

              <div className="p-3 bg-slate-700/50 rounded-lg border border-slate-600/50">
                <p className="text-slate-400 text-[11px]">Customer Accounts</p>
                <p className="text-lg font-bold text-white mt-0.5">{status.stats?.bankUsersCount ?? '-'}</p>
                <p className="text-[10px] text-slate-500">bank_users rows</p>
              </div>

              <div className="p-3 bg-slate-700/50 rounded-lg border border-slate-600/50">
                <p className="text-slate-400 text-[11px]">Ledger Transactions</p>
                <p className="text-lg font-bold text-white mt-0.5">{status.stats?.transactionsCount ?? '-'}</p>
                <p className="text-[10px] text-slate-500">transactions rows</p>
              </div>

              <div className="p-3 bg-slate-700/50 rounded-lg border border-slate-600/50">
                <p className="text-slate-400 text-[11px]">Auth Users</p>
                <p className="text-lg font-bold text-blue-400 mt-0.5">{status.stats?.supabaseAuthUsersCount ?? '-'}</p>
                <p className="text-[10px] text-slate-500">auth.users registered</p>
              </div>
            </div>
          )}

          {/* Tables Status Table */}
          <div className="pt-2">
            <h4 className="font-bold text-slate-300 mb-2">Connected Supabase PostgreSQL Tables:</h4>
            <div className="border border-slate-700 rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-700/60 text-slate-400 border-b border-slate-700">
                  <tr>
                    <th className="p-2.5">Table Name</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5">Role</th>
                    <th className="p-2.5">Realtime Channel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {status?.tables?.map((tbl: any) => (
                    <tr key={tbl.name} className="hover:bg-slate-700/30">
                      <td className="p-2.5 font-mono text-emerald-300 font-semibold">{tbl.name}</td>
                      <td className="p-2.5">
                        <Badge className="bg-emerald-900 text-emerald-200 border-emerald-700 text-[10px]">
                          <CheckCircle2 className="w-3 h-3 mr-1 inline" /> {tbl.status}
                        </Badge>
                      </td>
                      <td className="p-2.5 text-slate-300">{tbl.description}</td>
                      <td className="p-2.5 font-mono text-slate-400 text-[11px]">public:{tbl.name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
