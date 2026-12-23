import { useState, useEffect } from "react";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Bell, 
  Mail, 
  ArrowUpRight, 
  ArrowDownRight,
  Shield, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Settings, 
  Trash2,
  CheckCheck,
  Smartphone,
  RefreshCw,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BankingAlert {
  id: string | number;
  type: 'transaction' | 'security' | 'statement' | 'system' | 'card';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  accountRef?: string;
}

const DEFAULT_ALERTS: BankingAlert[] = [
  {
    id: 'alt-1',
    type: 'transaction',
    title: 'Wire Settlement Completed',
    message: 'Outward international SWIFT transfer of $1,250.00 was authorized and posted successfully to your account.',
    timestamp: 'Today, 09:24 AM',
    isRead: false,
    accountRef: 'Checking (•••• 7654)'
  },
  {
    id: 'alt-2',
    type: 'security',
    title: 'Session Authenticated',
    message: 'Authorized browser sign-in from registered desktop device in London, UK.',
    timestamp: 'Today, 08:15 AM',
    isRead: false,
    accountRef: 'Security Audit'
  },
  {
    id: 'alt-3',
    type: 'statement',
    title: 'Monthly Statement Generated',
    message: 'Your official World Bank account statement for the current period is available for download.',
    timestamp: 'Yesterday, 11:30 PM',
    isRead: true,
    accountRef: 'Checking (•••• 7654)'
  },
  {
    id: 'alt-4',
    type: 'system',
    title: 'Treasury Policy Update',
    message: 'Federal Reserve rate corridor adjustment reflected in overnight yield indices.',
    timestamp: '2 days ago',
    isRead: true
  }
];

export default function Alerts() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { userProfile } = useAuth();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'all' | 'transaction' | 'security' | 'statement'>('all');
  const [alertsList, setAlertsList] = useState<BankingAlert[]>(DEFAULT_ALERTS);

  const [notifications, setNotifications] = useState({
    transactions: true,
    security: true,
    statements: true,
    marketing: false
  });

  // Load saved preferences
  useEffect(() => {
    try {
      const saved = localStorage.getItem('user_preferences');
      if (saved) {
        const parsed = JSON.parse(saved);
        setNotifications({
          transactions: parsed.emailAlerts ?? true,
          security: parsed.smsAlerts ?? true,
          statements: parsed.paperless ?? true,
          marketing: parsed.pushAlerts ?? false
        });
      }
    } catch (_) {}
  }, []);

  // Fetch real alerts from server
  const { data: serverAlerts = [], isLoading: alertsLoading, refetch } = useQuery<any[]>({
    queryKey: ['/api/alerts'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const res = await authenticatedFetch('/api/alerts');
        if (!res.ok) return [];
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    },
    staleTime: 15000
  });

  // Sync server alerts into state
  useEffect(() => {
    if (serverAlerts && serverAlerts.length > 0) {
      const formatted: BankingAlert[] = serverAlerts.map((a: any) => ({
        id: a.id,
        type: a.type || a.alert_type || 'system',
        title: a.title || 'Official Banking Notice',
        message: a.message || a.content || '',
        timestamp: a.createdAt || a.created_at ? new Date(a.createdAt || a.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
        isRead: !!(a.isRead ?? a.is_read),
        accountRef: 'Checking (•••• 7654)'
      }));
      setAlertsList(formatted);
    }
  }, [serverAlerts]);

  const unreadCount = alertsList.filter(a => !a.isRead).length;

  const filteredAlerts = activeTab === 'all'
    ? alertsList
    : alertsList.filter(a => a.type === activeTab);

  const handleMarkAsRead = async (id: string | number) => {
    setAlertsList(prev => prev.map(a => a.id === id ? { ...a, isRead: true } : a));
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      await authenticatedFetch(`/api/alerts/${id}/read`, { method: 'PATCH' });
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
    } catch (_) {}
    toast({ title: "Marked as Read", description: "Alert status updated." });
  };

  const handleMarkAllRead = async () => {
    setAlertsList(prev => prev.map(a => ({ ...a, isRead: true })));
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      await authenticatedFetch('/api/alerts/mark-all-read', { method: 'PATCH' });
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
    } catch (_) {}
    toast({ title: "All Read", description: "All banking alerts marked as read." });
  };

  const handleDeleteAlert = async (id: string | number) => {
    setAlertsList(prev => prev.filter(a => a.id !== id));
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      await authenticatedFetch(`/api/alerts/${id}`, { method: 'DELETE' });
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
    } catch (_) {}
    toast({ title: "Dismissed", description: "Alert removed from list." });
  };

  const handleTogglePreference = (key: keyof typeof notifications, val: boolean) => {
    const updated = { ...notifications, [key]: val };
    setNotifications(updated);
    try {
      const saved = localStorage.getItem('user_preferences');
      const base = saved ? JSON.parse(saved) : {};
      localStorage.setItem('user_preferences', JSON.stringify({
        ...base,
        emailAlerts: updated.transactions,
        smsAlerts: updated.security,
        paperless: updated.statements,
        pushAlerts: updated.marketing
      }));
      toast({ title: "Preferences Saved", description: "Alert delivery channel updated." });
    } catch (_) {}
  };

  const getAlertBadge = (type: string) => {
    switch (type) {
      case 'transaction':
        return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">Wire / Transfer</Badge>;
      case 'security':
        return <Badge className="bg-rose-50 text-rose-700 border-rose-200 text-[10px]">Security Audit</Badge>;
      case 'statement':
        return <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-[10px]">e-Statement</Badge>;
      default:
        return <Badge className="bg-purple-50 text-purple-700 border-purple-200 text-[10px]">System Notice</Badge>;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'transaction':
        return (
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-4 h-4" />
          </div>
        );
      case 'security':
        return (
          <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
            <Shield className="w-4 h-4" />
          </div>
        );
      case 'statement':
        return (
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Mail className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <Bell className="w-4 h-4" />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Header summary & action buttons (Page title "Alerts" is in the top header) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            {unreadCount > 0 && (
              <Badge className="bg-orange-500 text-white font-bold text-xs px-2 py-0.5 rounded-full">
                {unreadCount} Unread
              </Badge>
            )}
            <p className="text-xs sm:text-sm text-gray-500">
              Official account notices, transfer confirmations, and security updates
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => refetch()}
              className="text-xs font-semibold flex items-center gap-1.5 border-gray-300"
              title="Refresh alerts"
            >
              <RefreshCw className="w-3.5 h-3.5 text-gray-600" />
              <span>Refresh</span>
            </Button>
            {unreadCount > 0 && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleMarkAllRead}
                className="text-xs font-semibold flex items-center gap-1.5 border-gray-300"
              >
                <CheckCheck className="w-4 h-4 text-emerald-600" />
                <span>Mark All as Read</span>
              </Button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            { key: 'all', label: 'All Alerts', count: alertsList.length },
            { key: 'transaction', label: 'Transactions', count: alertsList.filter(a => a.type === 'transaction').length },
            { key: 'security', label: 'Security', count: alertsList.filter(a => a.type === 'security').length },
            { key: 'statement', label: 'Statements', count: alertsList.filter(a => a.type === 'statement').length }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Alerts Feed */}
        <Card className="border-gray-200 shadow-xs bg-white overflow-hidden">
          <CardHeader className="py-3.5 border-b border-gray-100 bg-gray-50/50">
            <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-600" />
              <span>Official Banking Notifications ({filteredAlerts.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-gray-100">
            {alertsLoading ? (
              <div className="p-8 text-center text-gray-400 text-xs flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                <span>Synchronizing banking alerts...</span>
              </div>
            ) : filteredAlerts.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-xs">
                <Bell className="w-10 h-10 mx-auto mb-2 opacity-30 text-blue-500" />
                <p className="font-semibold text-gray-600">No alerts in this category</p>
                <p className="text-gray-400 mt-0.5">You are fully up-to-date with your account activity.</p>
              </div>
            ) : (
              filteredAlerts.map(alert => (
                <div 
                  key={alert.id}
                  className={`p-3.5 sm:p-4 flex items-start justify-between gap-3 sm:gap-4 transition-colors ${
                    !alert.isRead ? 'bg-blue-50/25' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start space-x-3 flex-1 min-w-0">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="font-bold text-xs sm:text-sm text-gray-900">{alert.title}</span>
                        {getAlertBadge(alert.type)}
                        {alert.accountRef && (
                          <span className="text-[10px] font-mono text-slate-500 bg-gray-100 px-1.5 py-0.2 rounded">
                            {alert.accountRef}
                          </span>
                        )}
                        {!alert.isRead && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                        )}
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed break-words">{alert.message}</p>
                      <p className="text-[10px] text-gray-400 font-mono mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span>{alert.timestamp}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 flex-shrink-0">
                    {!alert.isRead && (
                      <Button
                        onClick={() => handleMarkAsRead(alert.id)}
                        variant="ghost"
                        size="sm"
                        className="text-gray-500 hover:text-blue-600 h-7 w-7 p-0"
                        title="Mark as read"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    <Button
                      onClick={() => handleDeleteAlert(alert.id)}
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-rose-600 h-7 w-7 p-0"
                      title="Dismiss alert"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Alert Channel Preferences */}
        <Card className="border-gray-200 shadow-xs bg-white">
          <CardHeader className="py-4 border-b border-gray-100">
            <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Settings className="w-5 h-5 text-gray-700" />
              Delivery Channels & Thresholds
            </CardTitle>
            <CardDescription className="text-xs text-gray-500">
              Configure real-time delivery via SMS, push notifications, and electronic mail
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">Wire & Transfer Notifications</p>
                <p className="text-xs text-gray-500">Real-time alerts for debit/credit transactions above $1.00</p>
              </div>
              <Switch 
                checked={notifications.transactions} 
                onCheckedChange={(val) => handleTogglePreference('transactions', val)}
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div>
                <p className="text-sm font-semibold text-gray-900">Security & Sign-in Audits</p>
                <p className="text-xs text-gray-500">Immediate bulletins for credential verification and password changes</p>
              </div>
              <Switch 
                checked={notifications.security} 
                onCheckedChange={(val) => handleTogglePreference('security', val)}
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div>
                <p className="text-sm font-semibold text-gray-900">Monthly Statements & Tax Form 1099-INT</p>
                <p className="text-xs text-gray-500">Receive digital notification as soon as account statements are ready</p>
              </div>
              <Switch 
                checked={notifications.statements} 
                onCheckedChange={(val) => handleTogglePreference('statements', val)}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
