import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import OfficialReceiptModal from '@/components/admin/OfficialReceiptModal';
import TransactionRewriteModal from '@/components/admin/TransactionRewriteModal';
import CustomerPinModal from '@/components/admin/CustomerPinModal';
import SupabaseStatusCard from '@/components/admin/SupabaseStatusCard';
import LanguageSelector from '@/components/LanguageSelector';
import AdminNavHeader from '@/components/AdminNavHeader';
import { GeneralLedgerTab } from '@/components/admin/GeneralLedgerTab';
import { MakerCheckerTab } from '@/components/admin/MakerCheckerTab';
import { TreasuryDeskTab } from '@/components/admin/TreasuryDeskTab';
import { SanctionsComplianceTab } from '@/components/admin/SanctionsComplianceTab';
import {
  Users, DollarSign, CreditCard, MessageSquare, FileText, TrendingUp,
  Search, Edit, CheckCircle, XCircle, Plus, Minus, RefreshCw, Send,
  Upload, Shield, AlertTriangle, Clock, LogOut, Activity, Eye,
  ArrowUpRight, ArrowDownLeft, Wallet, Ban, UserCheck, Trash2,
  KeyRound, FileCheck, Database, Calendar, Building, Landmark, CheckCircle2, History,
  Scale, Globe2, ShieldAlert
} from 'lucide-react';

interface Customer {
  id: number;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  profession: string;
  role: string;
  isVerified: boolean;
  isActive: boolean;
  balance: number | string;
  accountNumber: string;
  accountId: string;
  avatarUrl?: string | null;
  profilePhoto?: string | null;
  createdAt: string;
}

interface Transaction {
  id: number;
  amount: string;
  type: string;
  status: string;
  description: string;
  currency: string;
  fromAccountId: number;
  toAccountId: number;
  recipientName: string;
  createdAt: string;
}

interface SupportTicket {
  id: number;
  userId: number;
  subject: string;
  description: string;
  priority: string;
  status: string;
  adminNotes?: string;
  createdAt: string;
}

interface ChatMessage {
  id: string;
  sender: 'admin' | 'customer';
  text: string;
  timestamp: Date;
  customerName?: string;
  isRead?: boolean;
}

export default function AdminPanel() {
  const { user, userProfile, loading: authLoading, signOut } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');

  // Auth guard with loading state
  useEffect(() => {
    if (authLoading) return; // Wait for auth to finish loading
    
    let storedUser: any = null;
    let storedProfile: any = null;
    try {
      const uStr = localStorage.getItem('user');
      if (uStr) storedUser = JSON.parse(uStr);
      const pStr = localStorage.getItem('userProfile');
      if (pStr) storedProfile = JSON.parse(pStr);
    } catch (e) {}

    const activeEmail = (user?.email || storedUser?.email || storedProfile?.email || '').toLowerCase().trim();
    const isKnownAdmin = activeEmail === 'viv58490@gmail.com' || 
                         activeEmail === 'admin@worldbank.com' ||
                         activeEmail === 'jeremiahvictor516@gmail.com' ||
                         activeEmail.startsWith('admin@') ||
                         activeEmail === 'admin' ||
                         activeEmail === 'viv' ||
                         activeEmail.startsWith('viv58490') ||
                         activeEmail === 'vivian' ||
                         activeEmail === 'viv_admin' ||
                         activeEmail === 'admin_worldbank' ||
                         storedUser?.role === 'admin' ||
                         storedProfile?.role === 'admin' ||
                         user?.role === 'admin' ||
                         userProfile?.role === 'admin';

    if (!user && !storedUser) { 
      setLocation('/admin-login'); 
      return; 
    }

    const role = isKnownAdmin ? 'admin' : (storedProfile?.role || userProfile?.role || storedUser?.role || user?.role);
    if (role && role !== 'admin') {
      toast({ title: 'Access Denied', description: 'Admin role required.', variant: 'destructive' });
      setLocation('/dashboard');
    }
  }, [user, userProfile, authLoading]);

  // ─── Customer Management State ───────────────────────────────────────────
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Customer>>({});
  const [fundAmount, setFundAmount] = useState('');
  const [fundType, setFundType] = useState<'credit' | 'debit'>('credit');
  const [fundNote, setFundNote] = useState('');
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);

  // ─── Transaction State ───────────────────────────────────────────────────
  const [txSearch, setTxSearch] = useState('');
  const [txCustomerFilter, setTxCustomerFilter] = useState<string>('all');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [showTxEdit, setShowTxEdit] = useState(false);
  const [txNewStatus, setTxNewStatus] = useState('');
  const [showCreateTx, setShowCreateTx] = useState(false);
  const [newTx, setNewTx] = useState({ customerId: '', amount: '', type: 'credit', description: '', currency: 'USD' });

  // ─── Bank-Grade Actions & Dialog States ──────────────────────────────────
  const [receiptTxId, setReceiptTxId] = useState<number | string | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [rewriteTx, setRewriteTx] = useState<any | null>(null);
  const [showRewriteModal, setShowRewriteModal] = useState(false);
  const [pinCustomer, setPinCustomer] = useState<Customer | null>(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const [deleteConfirmTx, setDeleteConfirmTx] = useState<Transaction | null>(null);
  const [purgeConfirmCustomer, setPurgeConfirmCustomer] = useState<Customer | null>(null);
  const [createHistoryCustomer, setCreateHistoryCustomer] = useState<Customer | null>(null);
  const [showCreateHistoryModal, setShowCreateHistoryModal] = useState(false);
  const [historyForm, setHistoryForm] = useState({
    amount: '5000.00',
    type: 'credit',
    description: 'Incoming Wire Transfer - Global Clearing',
    recipientName: '',
    referenceNumber: '',
    createdAt: new Date().toISOString().split('T')[0],
    status: 'completed'
  });

  // Bank-Grade Treasury & Ledger execution fields
  const [fundDate, setFundDate] = useState('');
  const [fundChannel, setFundChannel] = useState('Wire Transfer');
  const [fundBank, setFundBank] = useState('World Bank Treasury Clearing');
  const [fundSwift, setFundSwift] = useState('WBKUS33');
  const [fundRef, setFundRef] = useState('');

  // ─── Live Chat State ─────────────────────────────────────────────────────
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [selectedChatCustomer, setSelectedChatCustomer] = useState<Customer | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // ─── Support Ticket State ────────────────────────────────────────────────
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [ticketReply, setTicketReply] = useState('');

  // ─── Queries ─────────────────────────────────────────────────────────────
  const { data: customers = [], isLoading: customersLoading, refetch: refetchCustomers } = useQuery<Customer[]>({
    queryKey: ['/api/admin/customers'],
    queryFn: async () => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch('/api/admin/customers');
      return r.ok ? r.json() : [];
    },
    enabled: !!user,
    refetchInterval: 30000,
  });

  const { data: transactions = [], isLoading: txLoading, refetch: refetchTx } = useQuery<Transaction[]>({
    queryKey: ['/api/admin/transactions'],
    queryFn: async () => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch('/api/admin/transactions');
      return r.ok ? r.json() : [];
    },
    enabled: !!user,
    refetchInterval: 15000,
  });

  const { data: tickets = [], isLoading: ticketsLoading, refetch: refetchTickets } = useQuery<SupportTicket[]>({
    queryKey: ['/api/admin/support-tickets'],
    queryFn: async () => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch('/api/admin/support-tickets');
      return r.ok ? r.json() : [];
    },
    enabled: !!user,
    refetchInterval: 20000,
  });

  const { data: stats = {} } = useQuery({
    queryKey: ['/api/admin/stats'],
    queryFn: async () => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch('/api/admin/stats');
      return r.ok ? r.json() : {};
    },
    enabled: !!user,
    refetchInterval: 60000,
  });

  const { data: pendingTransfers = [], refetch: refetchPending } = useQuery<Transaction[]>({
    queryKey: ['/api/admin/pending-transfers'],
    queryFn: async () => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch('/api/admin/pending-transfers');
      return r.ok ? r.json() : [];
    },
    enabled: !!user,
    refetchInterval: 10000,
  });

  const { data: chatSessions = [], refetch: refetchChatSessions } = useQuery<any[]>({
    queryKey: ['/api/admin/chat-sessions'],
    queryFn: async () => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch('/api/admin/chat-sessions');
      return r.ok ? r.json() : [];
    },
    enabled: !!user,
    refetchInterval: 5000,
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const handleSyncAll = async () => {
    setIsSyncing(true);
    try {
      await Promise.all([
        refetchCustomers(),
        refetchTx(),
        refetchTickets(),
        refetchPending(),
        refetchChatSessions()
      ]);
      toast({ title: '✅ Bank Systems Synced', description: 'Ledgers, transactions, accounts, and chat sessions refreshed.' });
    } catch (err: any) {
      toast({ title: 'Sync Warning', description: err.message, variant: 'destructive' });
    } finally {
      setIsSyncing(false);
    }
  };

  // ─── Realtime Subscriptions ───────────────────────────────────────────────
  useEffect(() => {
    // Listen to all table changes for real-time admin view
    const txChannel = supabase.channel('admin-transactions-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => {
        refetchTx();
        queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      }).subscribe();

    const userChannel = supabase.channel('admin-users-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bank_users' }, () => {
        refetchCustomers();
      }).subscribe();

    const msgChannel = supabase.channel('admin-messages-rt')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        if (payload.new && payload.new.sender_role === 'customer') {
          const msg: ChatMessage = {
            id: String(payload.new.id),
            sender: 'customer',
            text: payload.new.content,
            timestamp: new Date(payload.new.created_at),
            customerName: `Customer ${payload.new.sender_id}`
          };
          setChatMessages(prev => [...prev, msg]);
        }
      }).subscribe();

    const ticketChannel = supabase.channel('admin-tickets-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'support_tickets' }, () => {
        refetchTickets();
      }).subscribe();

    return () => {
      supabase.removeChannel(txChannel);
      supabase.removeChannel(userChannel);
      supabase.removeChannel(msgChannel);
      supabase.removeChannel(ticketChannel);
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // ─── Customer Mutations ───────────────────────────────────────────────────
  const updateCustomerMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<Customer> }) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/customers/${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data.updates)
      });
      if (!r.ok) throw new Error('Failed to update customer');
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
      setShowEditDialog(false);
      toast({ title: 'Customer Updated', description: 'Profile saved and synchronized successfully.' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.message, variant: 'destructive' })
  });

  const fundCustomerMutation = useMutation({
    mutationFn: async (data: { id: number; amount: number; type: string; description: string }) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/customers/${data.id}/balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: data.amount, type: data.type, description: data.description })
      });
      if (!r.ok) { const err = await r.json(); throw new Error(err.error || 'Failed'); }
      return r.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      setFundAmount('');
      setFundNote('');
      toast({ title: '✅ Balance Updated', description: data.message });
      refetchCustomers();
    },
    onError: (e: any) => toast({ title: 'Error', description: e.message, variant: 'destructive' })
  });

  const verifyCustomerMutation = useMutation({
    mutationFn: async (data: { id: number; verified: boolean }) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/customers/${data.id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified: data.verified })
      });
      if (!r.ok) throw new Error('Failed to verify customer');
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      toast({ title: 'Verification Updated' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.message, variant: 'destructive' })
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async (data: { id: number; isActive: boolean }) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/customers/${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: data.isActive })
      });
      if (!r.ok) throw new Error('Failed');
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      toast({ title: 'Account Status Updated' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.message, variant: 'destructive' })
  });

  const uploadProfilePicMutation = useMutation({
    mutationFn: async (data: { id?: number; customerId?: number; file: File }) => {
      const targetId = data.customerId || data.id;
      // Convert file to base64 data URL
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(data.file);
      });
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/customers/${targetId}/profile-picture`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profilePhoto: base64, avatarUrl: base64 })
      });
      if (!r.ok) {
        const err = await r.json().catch(() => ({}));
        throw new Error(err?.error || err?.message || 'Failed to upload');
      }
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
      setProfilePicFile(null);
      toast({ title: 'Profile Picture Updated', description: 'Customer photo synchronized across all dashboards' });
    },
    onError: (e: any) => toast({ title: 'Upload Failed', description: e.message, variant: 'destructive' })
  });

  // ─── Transaction Mutations ────────────────────────────────────────────────
  const updateTxMutation = useMutation({
    mutationFn: async (data: { id: number; status: string }) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/transactions/${data.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: data.status })
      });
      if (!r.ok) throw new Error('Failed to update transaction');
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      setShowTxEdit(false);
      toast({ title: 'Transaction Updated' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.message, variant: 'destructive' })
  });

  const approveTxMutation = useMutation({
    mutationFn: async (txId: number) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/transfers/${txId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: 'Approved by admin' })
      });
      if (!r.ok) throw new Error('Failed to approve');
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/pending-transfers'] });
      toast({ title: '✅ Transfer Approved', description: 'Transaction has been approved.' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.message, variant: 'destructive' })
  });

  const rejectTxMutation = useMutation({
    mutationFn: async (txId: number) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/transfers/${txId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Rejected by admin' })
      });
      if (!r.ok) throw new Error('Failed to reject');
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/pending-transfers'] });
      toast({ title: '❌ Transfer Rejected' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.message, variant: 'destructive' })
  });

  const createTxMutation = useMutation({
    mutationFn: async (data: typeof newTx) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch('/api/admin/create-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: parseInt(data.customerId),
          amount: parseFloat(data.amount),
          type: data.type,
          description: data.description,
          currency: data.currency
        })
      });
      if (!r.ok) { const e = await r.json(); throw new Error(e.error || 'Failed'); }
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      setShowCreateTx(false);
      setNewTx({ customerId: '', amount: '', type: 'credit', description: '', currency: 'USD' });
      toast({ title: '✅ Transaction Created' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.message, variant: 'destructive' })
  });

  const deleteTxMutation = useMutation({
    mutationFn: async (id: number) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/transactions/${id}`, { method: 'DELETE' });
      if (!r.ok) {
        const e = await r.json();
        throw new Error(e.error || 'Failed to delete transaction');
      }
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      setDeleteConfirmTx(null);
      toast({ title: 'Transaction Deleted', description: 'Record removed from transaction database.' });
    },
    onError: (e: any) => toast({ title: 'Delete Failed', description: e.message, variant: 'destructive' })
  });

  const purgeHistoryMutation = useMutation({
    mutationFn: async (customerId: number) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/customers/${customerId}/transactions`, { method: 'DELETE' });
      if (!r.ok) {
        const e = await r.json();
        throw new Error(e.error || 'Failed to purge transactions');
      }
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      setPurgeConfirmCustomer(null);
      toast({ title: 'Records Purged', description: 'All customer transaction records have been purged.' });
    },
    onError: (e: any) => toast({ title: 'Purge Failed', description: e.message, variant: 'destructive' })
  });

  const createCustomerHistoryMutation = useMutation({
    mutationFn: async (payload: { customerId: number; data: any }) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/customers/${payload.customerId}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload.data)
      });
      if (!r.ok) {
        const e = await r.json();
        throw new Error(e.error || 'Failed to create customer history');
      }
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      setShowCreateHistoryModal(false);
      setCreateHistoryCustomer(null);
      toast({ title: '✅ Customer History Created', description: 'Transaction record successfully added to customer history.' });
    },
    onError: (e: any) => toast({ title: 'Failed to create history', description: e.message, variant: 'destructive' })
  });

  const bankFundMutation = useMutation({
    mutationFn: async (payload: any) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch('/api/admin/fund-management/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!r.ok) {
        const e = await r.json();
        throw new Error(e.error || 'Failed to execute fund operation');
      }
      return r.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
      setFundAmount('');
      setFundNote('');
      setFundRef('');
      toast({
        title: 'Bank Ledger Operation Executed',
        description: data.message || 'Customer balance and transaction ledger updated successfully.'
      });
    },
    onError: (e: any) => toast({ title: 'Ledger Execution Failed', description: e.message, variant: 'destructive' })
  });

  // ─── Support Ticket Mutations ─────────────────────────────────────────────
  const replyTicketMutation = useMutation({
    mutationFn: async (data: { id: number; response: string }) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/tickets/${data.id}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ response: data.response })
      });
      if (!r.ok) throw new Error('Failed to reply');
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/support-tickets'] });
      setTicketReply('');
      setSelectedTicket(null);
      toast({ title: '✅ Reply Sent' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.message, variant: 'destructive' })
  });

  const closeTicketMutation = useMutation({
    mutationFn: async (id: number) => {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch(`/api/admin/support-tickets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'closed' })
      });
      if (!r.ok) throw new Error('Failed');
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/support-tickets'] });
      toast({ title: 'Ticket Closed' });
    }
  });

  // ─── Live Chat ────────────────────────────────────────────────────────────
  const sendChatMessage = useCallback(async () => {
    if (!chatInput.trim() || !selectedChatCustomer) return;
    const tempId = `temp_${Date.now()}`;
    const text = chatInput.trim();
    setChatInput('');

    const optimisticMsg: ChatMessage = {
      id: tempId,
      sender: 'admin',
      text,
      timestamp: new Date(),
      isRead: false
    };
    setChatMessages(prev => [...prev, optimisticMsg]);

    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const r = await authenticatedFetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: text,
          recipientId: selectedChatCustomer.id,
          sessionId: `session_${selectedChatCustomer.id}`
        })
      });
      if (r.ok) {
        const saved = await r.json();
        setChatMessages(prev => prev.map(m => m.id === tempId ? {
          id: String(saved.id || tempId),
          sender: 'admin',
          text: saved.content || text,
          timestamp: new Date(saved.createdAt || saved.created_at || Date.now()),
          isRead: Boolean(saved.isRead)
        } : m));
      }
    } catch (_) {}
  }, [chatInput, selectedChatCustomer]);

  const deleteChatMessage = useCallback(async (msgId: string) => {
    setChatMessages(prev => prev.filter(m => m.id !== msgId));
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      await authenticatedFetch(`/api/messages/${msgId}`, { method: 'DELETE' });
      toast({ title: 'Message deleted' });
    } catch (_) {}
  }, [toast]);

  const clearChatSession = useCallback(async () => {
    if (!selectedChatCustomer) return;
    const sessionId = `session_${selectedChatCustomer.id}`;
    setChatMessages([]);
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      await authenticatedFetch(`/api/messages/session/${sessionId}`, { method: 'DELETE' });
      refetchChatSessions();
      toast({ title: 'Chat cleared' });
    } catch (_) {}
  }, [selectedChatCustomer, refetchChatSessions, toast]);

  // Load chat history & poll when customer is selected
  useEffect(() => {
    if (!selectedChatCustomer) return;
    let isMounted = true;
    const sessionId = `session_${selectedChatCustomer.id}`;

    const loadChat = async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const r = await authenticatedFetch(`/api/messages/session/${sessionId}`);
        if (r.ok && isMounted) {
          const msgs = await r.json();
          if (Array.isArray(msgs)) {
            setChatMessages(msgs.map((m: any) => ({
              id: String(m.id),
              sender: m.senderRole === 'admin' ? 'admin' : 'customer',
              text: m.content,
              timestamp: new Date(m.createdAt || m.created_at),
              isRead: Boolean(m.isRead)
            })));
          }
        }
        // Mark customer messages as read by admin
        await authenticatedFetch(`/api/messages/session/${sessionId}/read`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'admin' })
        });
        refetchChatSessions();
      } catch (_) {}
    };

    loadChat();
    const interval = setInterval(loadChat, 2500);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [selectedChatCustomer, refetchChatSessions]);

  // ─── Customer Lookup & Correlation ───────────────────────────────────────
  const customerById = useMemo(() => {
    const map = new Map<string, Customer>();
    (customers as Customer[]).forEach(c => {
      map.set(String(c.id), c);
      if (c.accountNumber) map.set(String(c.accountNumber), c);
      if (c.accountId) map.set(String(c.accountId), c);
      if (c.email) map.set(c.email.toLowerCase().trim(), c);
    });
    return map;
  }, [customers]);

  const resolveCustomer = useCallback((t: Transaction): { name: string; accountNumber: string; customerId?: number } => {
    const c = (t.fromAccountId ? customerById.get(String(t.fromAccountId)) : null) ||
              ((t as any).fromUserId ? customerById.get(String((t as any).fromUserId)) : null) ||
              ((t as any).userId ? customerById.get(String((t as any).userId)) : null) ||
              ((t as any).toUserId ? customerById.get(String((t as any).toUserId)) : null) ||
              (t.toAccountId ? customerById.get(String(t.toAccountId)) : null) ||
              ((t as any).recipientAccount ? customerById.get(String((t as any).recipientAccount)) : null);

    if (c) {
      const safeAcc = c.accountNumber || (c.id ? `WB-ACC-${c.id}` : '—');
      return {
        name: c.fullName || `${c.firstName || ''} ${c.lastName || ''}`.trim() || c.email,
        accountNumber: safeAcc,
        customerId: c.id
      };
    }
    return {
      name: t.recipientName || 'External Client / Wire',
      accountNumber: t.fromAccountId ? `Acc #${t.fromAccountId}` : 'Ledger'
    };
  }, [customerById]);

  // ─── Filters ──────────────────────────────────────────────────────────────
  const filteredCustomers = (customers as Customer[]).filter(c =>
    !customerSearch || c.fullName?.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.email?.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.accountNumber?.includes(customerSearch)
  );

  const filteredTransactions = (transactions as Transaction[]).filter(t => {
    const cust = resolveCustomer(t);
    const matchesSearch = !txSearch || 
      t.description?.toLowerCase().includes(txSearch.toLowerCase()) ||
      String(t.amount).includes(txSearch) || 
      t.status?.toLowerCase().includes(txSearch.toLowerCase()) ||
      cust.name.toLowerCase().includes(txSearch.toLowerCase()) ||
      cust.accountNumber.toLowerCase().includes(txSearch.toLowerCase());

    const matchesCustomer = txCustomerFilter === 'all' || 
      String(cust.customerId) === txCustomerFilter || 
      String(t.fromAccountId) === txCustomerFilter ||
      cust.accountNumber === txCustomerFilter;

    return matchesSearch && matchesCustomer;
  });

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'success': case 'completed': case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': case 'processing': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed': case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const formatBalance = (bal: any) => {
    const n = parseFloat(String(bal || 0));
    return isNaN(n) ? '$0.00' : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (d: any) => {
    if (!d) return 'N/A';
    return new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const totalBalance = (customers as Customer[]).reduce((s, c) => s + parseFloat(String(c.balance || 0)), 0);
  const activeCustomers = (customers as Customer[]).filter(c => c.isActive).length;
  const pendingTickets = (tickets as SupportTicket[]).filter(t => t.status === 'open').length;
  const pendingTxCount = (pendingTransfers as Transaction[]).length;
  const totalUnreadChats = chatSessions.reduce((sum: number, s: any) => sum + (Number(s.unreadCount) || 0), 0);

  let storedAdminUser: any = null;
  let storedAdminProfile: any = null;
  try {
    const uStr = localStorage.getItem('user');
    if (uStr) storedAdminUser = JSON.parse(uStr);
    const pStr = localStorage.getItem('userProfile');
    if (pStr) storedAdminProfile = JSON.parse(pStr);
  } catch (e) {}

  const activeEmail = (user?.email || storedAdminUser?.email || storedAdminProfile?.email || '').toLowerCase().trim();
  const isKnownAdmin = activeEmail === 'viv58490@gmail.com' || 
                       activeEmail === 'admin@worldbank.com' ||
                       activeEmail === 'jeremiahvictor516@gmail.com' ||
                       activeEmail.startsWith('admin@') ||
                       activeEmail === 'admin' ||
                       activeEmail === 'viv' ||
                       activeEmail.startsWith('viv58490') ||
                       activeEmail === 'vivian' ||
                       activeEmail === 'viv_admin' ||
                       activeEmail === 'admin_worldbank' ||
                       storedAdminUser?.role === 'admin' ||
                       storedAdminProfile?.role === 'admin' ||
                       user?.role === 'admin' ||
                       userProfile?.role === 'admin';
  const effectiveUser = user || storedAdminUser;
  const effectiveRole = isKnownAdmin ? 'admin' : (userProfile?.role || storedAdminProfile?.role || storedAdminUser?.role || user?.role);

  if (!effectiveUser) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-slate-800 border-slate-700 text-white shadow-2xl">
          <CardHeader className="text-center pb-2">
            <div className="flex justify-center mb-4">
              <Shield className="w-12 h-12 text-blue-400" />
            </div>
            <CardTitle className="text-xl font-bold text-white">Institutional Authentication Required</CardTitle>
            <p className="text-xs text-slate-400 mt-1">World Bank Group — Enterprise Treasury & Operations</p>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <p className="text-xs text-slate-300 text-center leading-relaxed">
              Access to the institutional console is restricted to authorized operations officers. Please log in through the Staff Portal to proceed.
            </p>
            <Button
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 cursor-pointer"
              onClick={() => setLocation('/admin-login')}
            >
              Sign In to Staff Portal
            </Button>
            <Button
              variant="outline"
              className="w-full border-slate-700 text-slate-300 hover:bg-slate-700/50 cursor-pointer"
              onClick={() => setLocation('/login')}
            >
              Return to Standard Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  if (effectiveRole && effectiveRole !== 'admin') return null;

  return (
    <div className="min-h-screen w-full max-w-full bg-slate-900 text-white overflow-x-hidden">
      <AdminNavHeader current="panel" theme="dark" onSync={handleSyncAll} isSyncing={isSyncing} />
      {/* ─── Compact Operator Status Bar ────────────────────────────── */}
      <div className="bg-slate-800/80 border-b border-slate-700/80 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-slate-200">Institutional Console</span>
          <span className="text-slate-600 hidden sm:inline">|</span>
          <span className="text-slate-400 font-mono hidden sm:inline">{user?.email || storedAdminUser?.email || 'Administrator'}</span>
        </div>
        <div className="flex items-center space-x-2">
          <LanguageSelector className="bg-slate-700/80 border-slate-600 text-slate-200 text-xs py-0.5 h-7" />
          {pendingTxCount > 0 && (
            <Badge className="bg-red-500/90 text-white text-[10px] py-0 px-1.5 font-bold">
              {pendingTxCount} Pending
            </Badge>
          )}
          <Button variant="ghost" size="sm" onClick={signOut} className="text-slate-400 hover:text-white h-7 px-2 text-xs cursor-pointer">
            <LogOut className="w-3.5 h-3.5 mr-1" /> Sign Out
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-slate-800 border border-slate-700 mb-6 flex-wrap h-auto gap-1">
            <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600">
              <Activity className="w-4 h-4 mr-1" /> Overview
            </TabsTrigger>
            <TabsTrigger value="customers" className="data-[state=active]:bg-blue-600">
              <Users className="w-4 h-4 mr-1" /> Customers
              {pendingTxCount > 0 && <Badge className="ml-1 bg-red-500 text-xs">{pendingTxCount}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="transactions" className="data-[state=active]:bg-blue-600">
              <DollarSign className="w-4 h-4 mr-1" /> Transactions
            </TabsTrigger>
            <TabsTrigger value="funding" className="data-[state=active]:bg-blue-600">
              <Wallet className="w-4 h-4 mr-1" /> Fund Management
            </TabsTrigger>
            <TabsTrigger value="chat" className="data-[state=active]:bg-blue-600">
              <MessageSquare className="w-4 h-4 mr-1" /> Live Chat
              {totalUnreadChats > 0 && (
                <Badge className="ml-1.5 bg-red-500 text-white text-[10px] px-1.5 py-0">
                  {totalUnreadChats}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="tickets" className="data-[state=active]:bg-blue-600">
              <FileText className="w-4 h-4 mr-1" /> Support
              {pendingTickets > 0 && <Badge className="ml-1 bg-orange-500 text-xs">{pendingTickets}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="ledger" className="data-[state=active]:bg-blue-600">
              <Scale className="w-4 h-4 mr-1" /> General Ledger
            </TabsTrigger>
            <TabsTrigger value="approvals" className="data-[state=active]:bg-amber-600">
              <ShieldAlert className="w-4 h-4 mr-1" /> Dual Approvals
            </TabsTrigger>
            <TabsTrigger value="treasury" className="data-[state=active]:bg-emerald-600">
              <Globe2 className="w-4 h-4 mr-1" /> Treasury & Nostro
            </TabsTrigger>
            <TabsTrigger value="aml" className="data-[state=active]:bg-rose-600">
              <Shield className="w-4 h-4 mr-1" /> Sanctions & AML
            </TabsTrigger>
            <TabsTrigger value="supabase" className="data-[state=active]:bg-emerald-600">
              <Database className="w-4 h-4 mr-1" /> Supabase Backend
            </TabsTrigger>
          </TabsList>

          {/* ─── OVERVIEW ────────────────────────────────────────────── */}
          <TabsContent value="overview" className="space-y-6">
            {/* Top Institutional KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { 
                  label: 'Total Client Accounts', 
                  value: (customers as Customer[]).length, 
                  subtext: `${activeCustomers} Active · ${(customers as Customer[]).filter(c => c.isVerified).length} Verified`,
                  icon: Users, 
                  color: 'text-blue-400' 
                },
                { 
                  label: 'Total Platform Deposits', 
                  value: formatBalance(totalBalance), 
                  subtext: `Aggregated Client Ledgers`,
                  icon: DollarSign, 
                  color: 'text-emerald-400' 
                },
                { 
                  label: 'Transaction Volume', 
                  value: formatBalance((transactions as Transaction[]).reduce((sum, t) => sum + (parseFloat(String(t.amount)) || 0), 0)), 
                  subtext: `${(transactions as Transaction[]).length} Total Transactions`,
                  icon: Activity, 
                  color: 'text-amber-400' 
                },
                { 
                  label: 'Pending Clearances', 
                  value: pendingTxCount, 
                  subtext: `${pendingTickets} Open Support Tickets`,
                  icon: Clock, 
                  color: pendingTxCount > 0 ? 'text-red-400' : 'text-slate-400' 
                },
              ].map((stat) => (
                <Card key={stat.label} className="bg-slate-800 border-slate-700 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{stat.label}</p>
                        <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
                        <p className="text-[11px] text-slate-400 mt-1">{stat.subtext}</p>
                      </div>
                      <stat.icon className={`w-7 h-7 ${stat.color} opacity-80 mt-1`} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Quick Admin Actions Command Bar */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  Administrator Action Hub
                </span>
                <span className="text-xs text-slate-400">1-Click Institutional Operations</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Button
                  onClick={() => setActiveTab('funding')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs h-10 flex items-center justify-center gap-2 shadow-sm"
                >
                  <Wallet className="w-4 h-4" /> Credit / Fund Account
                </Button>
                <Button
                  onClick={() => setActiveTab('customers')}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs h-10 flex items-center justify-center gap-2 shadow-sm"
                >
                  <Users className="w-4 h-4" /> Manage All Customers
                </Button>
                <Button
                  onClick={() => setActiveTab('transactions')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs h-10 flex items-center justify-center gap-2 shadow-sm"
                >
                  <DollarSign className="w-4 h-4" /> Transaction Audit & Receipts
                </Button>
                <Button
                  onClick={() => setActiveTab('chat')}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-medium text-xs h-10 flex items-center justify-center gap-2 shadow-sm relative"
                >
                  <MessageSquare className="w-4 h-4" /> Live Support Chat
                  {totalUnreadChats > 0 && (
                    <Badge className="ml-1 bg-red-500 text-white text-[10px] px-1.5 py-0 animate-bounce">
                      {totalUnreadChats}
                    </Badge>
                  )}
                </Button>
              </div>
            </div>

            {/* Pending Transfers (If Any) */}
            {(pendingTransfers as Transaction[]).length > 0 && (
              <Card className="bg-slate-800 border-red-500/40 shadow-sm">
                <CardHeader className="pb-3 border-b border-slate-700/60">
                  <CardTitle className="text-white flex items-center text-base">
                    <AlertTriangle className="w-5 h-5 mr-2 text-amber-400" />
                    Transfers Requiring Immediate Clearance ({pendingTxCount})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    {(pendingTransfers as Transaction[]).map((t: Transaction) => {
                      const cust = resolveCustomer(t);
                      return (
                        <div key={t.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-slate-700/60 p-3 rounded-lg border border-slate-600 gap-3">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-semibold text-white">{cust.name}</span>
                              <Badge className="text-[10px] bg-slate-600 text-slate-200">{cust.accountNumber}</Badge>
                            </div>
                            <p className="text-slate-300 text-xs mt-0.5">{t.description || 'Outbound Wire / Transfer'}</p>
                            <p className="text-slate-400 text-[11px]">{formatDate(t.createdAt)}</p>
                          </div>
                          <div className="flex items-center space-x-3 self-end sm:self-center">
                            <span className="text-amber-400 font-bold font-mono">${t.amount}</span>
                            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-xs h-8"
                              onClick={() => approveTxMutation.mutate(t.id)} disabled={approveTxMutation.isPending}>
                              <CheckCircle className="w-3 h-3 mr-1" /> Approve
                            </Button>
                            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-xs h-8"
                              onClick={() => rejectTxMutation.mutate(t.id)} disabled={rejectTxMutation.isPending}>
                              <XCircle className="w-3 h-3 mr-1" /> Reject
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Multi-Customer Accounts Portfolio (All Customers Ledger) */}
            <Card className="bg-slate-800 border-slate-700 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-700/60">
                <div>
                  <CardTitle className="text-white text-base font-semibold flex items-center space-x-2">
                    <Users className="w-5 h-5 text-blue-400" />
                    <span>Customer Accounts Portfolio ({customers.length})</span>
                  </CardTitle>
                  <p className="text-xs text-slate-400 mt-0.5">Comprehensive overview of all customer accounts in the institution</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setActiveTab('customers')} className="border-slate-600 text-slate-300 hover:text-white text-xs">
                  Manage All Customers →
                </Button>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-400 font-medium">
                        <th className="pb-2.5 pl-2">Client / Account</th>
                        <th className="pb-2.5">Account Number</th>
                        <th className="pb-2.5">Available Balance</th>
                        <th className="pb-2.5">Status</th>
                        <th className="pb-2.5 text-right pr-2">Quick Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50">
                      {(customers as Customer[]).map((c: Customer) => (
                        <tr key={c.id} className="hover:bg-slate-700/30 transition-colors">
                          <td className="py-3 pl-2">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded-full bg-blue-600/30 border border-blue-500/40 text-blue-300 flex items-center justify-center font-bold text-xs flex-shrink-0">
                                {(c.fullName || c.firstName || 'C').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-white font-medium text-xs sm:text-sm">{c.fullName || `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Client'}</p>
                                <p className="text-slate-400 text-[11px] truncate max-w-[180px]">{c.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 font-mono text-blue-300 font-medium">
                            {c.accountNumber || (c.id ? `WB-ACC-${c.id}` : '—')}
                          </td>
                          <td className="py-3 font-bold text-emerald-400 font-mono text-sm">{formatBalance(c.balance)}</td>
                          <td className="py-3">
                            <div className="flex items-center space-x-1.5">
                              {c.isVerified ? (
                                <Badge className="bg-green-950/80 text-green-300 border-green-800 text-[10px] px-1.5 py-0">Verified</Badge>
                              ) : (
                                <Badge className="bg-amber-950/80 text-amber-300 border-amber-800 text-[10px] px-1.5 py-0">Unverified</Badge>
                              )}
                              {c.isActive ? (
                                <Badge className="bg-blue-950/80 text-blue-300 border-blue-800 text-[10px] px-1.5 py-0">Active</Badge>
                              ) : (
                                <Badge className="bg-red-950/80 text-red-300 border-red-800 text-[10px] px-1.5 py-0">Suspended</Badge>
                              )}
                            </div>
                          </td>
                          <td className="py-3 text-right pr-2">
                            <div className="flex items-center justify-end space-x-1">
                              <Button size="sm" variant="outline" className="h-7 text-[11px] border-slate-600 bg-slate-700/50 hover:bg-slate-600 text-slate-200"
                                onClick={() => { setSelectedCustomer(c); setActiveTab('funding'); }}>
                                <Wallet className="w-3 h-3 mr-1 text-emerald-400" /> Fund
                              </Button>
                              <Button size="sm" variant="outline" className="h-7 text-[11px] border-slate-600 bg-slate-700/50 hover:bg-slate-600 text-slate-200"
                                onClick={() => { setTxCustomerFilter(String(c.id)); setActiveTab('transactions'); }}>
                                <DollarSign className="w-3 h-3 mr-1 text-blue-400" /> History
                              </Button>
                              <Button size="sm" variant="outline" className="h-7 text-[11px] border-slate-600 bg-slate-700/50 hover:bg-slate-600 text-slate-200"
                                onClick={() => { setSelectedChatCustomer(c); setActiveTab('chat'); }}>
                                <MessageSquare className="w-3 h-3 text-purple-400" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Global Recent Activity (Correlated Across All Customers) */}
            <Card className="bg-slate-800 border-slate-700 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-700/60">
                <div>
                  <CardTitle className="text-white text-base font-semibold flex items-center space-x-2">
                    <Activity className="w-5 h-5 text-emerald-400" />
                    <span>Global Transaction Activity Stream</span>
                  </CardTitle>
                  <p className="text-xs text-slate-400 mt-0.5">Real-time ledger updates across all client accounts</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => { setTxCustomerFilter('all'); setActiveTab('transactions'); }} className="border-slate-600 text-slate-300 hover:text-white text-xs">
                  View All Transactions ({transactions.length}) →
                </Button>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-400 font-medium">
                        <th className="pb-2 pl-2">Customer Account</th>
                        <th className="pb-2">Description & Type</th>
                        <th className="pb-2">Amount</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2">Timestamp</th>
                        <th className="pb-2 text-right pr-2">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50">
                      {(transactions as Transaction[]).slice(0, 10).map((t: Transaction) => {
                        const cust = resolveCustomer(t);
                        const isCredit = t.type === 'credit' || t.type === 'deposit';
                        return (
                          <tr key={t.id} className="hover:bg-slate-700/30 transition-colors">
                            <td className="py-2.5 pl-2">
                              <div className="flex items-center space-x-2">
                                <div className="w-6 h-6 rounded-full bg-slate-700 text-slate-300 flex items-center justify-center font-bold text-[10px]">
                                  {cust.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-white font-medium text-xs">{cust.name}</p>
                                  <p className="text-slate-400 font-mono text-[10px]">{cust.accountNumber}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5">
                              <div className="flex items-center space-x-1.5">
                                {isCredit ? (
                                  <ArrowDownLeft className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
                                ) : (
                                  <ArrowUpRight className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                                )}
                                <span className="text-slate-200 text-xs truncate max-w-[200px]">{t.description || t.type}</span>
                              </div>
                            </td>
                            <td className="py-2.5 font-bold font-mono whitespace-nowrap">
                              <span className={isCredit ? 'text-green-400' : 'text-red-400'}>
                                {isCredit ? '+' : '-'}${parseFloat(String(t.amount)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </span>
                            </td>
                            <td className="py-2.5">
                              <Badge className={`text-[10px] px-1.5 py-0 ${getStatusColor(t.status)}`}>{t.status}</Badge>
                            </td>
                            <td className="py-2.5 text-slate-400 text-[11px] whitespace-nowrap">
                              {formatDate(t.createdAt)}
                            </td>
                            <td className="py-2.5 text-right pr-2">
                              <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/50"
                                title="Official Receipt"
                                onClick={() => { setReceiptTxId(Number(t.id)); setShowReceiptModal(true); }}>
                                <FileCheck className="w-3.5 h-3.5" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── CUSTOMERS ────────────────────────────────────────────── */}
          <TabsContent value="customers">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Customer Management ({filteredCustomers.length})</CardTitle>
                  <Button size="sm" variant="outline" onClick={() => refetchCustomers()} className="border-slate-600 text-slate-300">
                    <RefreshCw className="w-4 h-4 mr-1" /> Refresh
                  </Button>
                </div>
                <Input
                  placeholder="Search by name, email, or account number..."
                  value={customerSearch}
                  onChange={e => setCustomerSearch(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white mt-2"
                />
              </CardHeader>
              <CardContent>
                {customersLoading ? (
                  <p className="text-slate-400 text-center py-8">Loading customers...</p>
                ) : (
                  <div className="space-y-3">
                    {filteredCustomers.map((customer: Customer) => (
                      <div key={customer.id} className="bg-slate-700 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                              {(customer.fullName || customer.firstName || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-white font-medium">{customer.fullName || `${customer.firstName} ${customer.lastName}`}</p>
                              <p className="text-slate-400 text-sm">{customer.email}</p>
                              <p className="text-slate-500 text-xs">Acc: {customer.accountNumber}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-green-400 font-bold text-lg">{formatBalance(customer.balance)}</p>
                            <div className="flex space-x-1 mt-1">
                              {customer.isVerified ?
                                <Badge className="bg-green-900 text-green-300 text-xs">Verified</Badge> :
                                <Badge className="bg-yellow-900 text-yellow-300 text-xs">Unverified</Badge>
                              }
                              {customer.isActive ?
                                <Badge className="bg-blue-900 text-blue-300 text-xs">Active</Badge> :
                                <Badge className="bg-red-900 text-red-300 text-xs">Inactive</Badge>
                              }
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-3">
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-xs"
                            onClick={() => { setEditForm({ ...customer }); setSelectedCustomer(customer); setShowEditDialog(true); }}>
                            <Edit className="w-3 h-3 mr-1" /> Edit
                          </Button>
                          <Button size="sm" className={`text-xs ${customer.isVerified ? 'bg-yellow-700 hover:bg-yellow-800' : 'bg-green-600 hover:bg-green-700'}`}
                            onClick={() => verifyCustomerMutation.mutate({ id: customer.id, verified: !customer.isVerified })}
                            disabled={verifyCustomerMutation.isPending}>
                            <UserCheck className="w-3 h-3 mr-1" /> {customer.isVerified ? 'Unverify' : 'Verify'}
                          </Button>
                          <Button size="sm" className={`text-xs ${customer.isActive ? 'bg-red-700 hover:bg-red-800' : 'bg-green-600 hover:bg-green-700'}`}
                            onClick={() => toggleActiveMutation.mutate({ id: customer.id, isActive: !customer.isActive })}
                            disabled={toggleActiveMutation.isPending}>
                            <Ban className="w-3 h-3 mr-1" /> {customer.isActive ? 'Suspend' : 'Activate'}
                          </Button>
                          <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-xs"
                            onClick={() => { setSelectedChatCustomer(customer); setActiveTab('chat'); }}>
                            <MessageSquare className="w-3 h-3 mr-1" /> Chat
                          </Button>
                          <Button size="sm" className="bg-slate-600 hover:bg-slate-500 text-xs"
                            onClick={() => { setSelectedCustomer(customer); setActiveTab('funding'); }}>
                            <Wallet className="w-3 h-3 mr-1" /> Fund
                          </Button>
                          <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-xs"
                            onClick={() => { setPinCustomer(customer); setShowPinModal(true); }}>
                            <KeyRound className="w-3 h-3 mr-1" /> Set PIN
                          </Button>
                          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                            onClick={() => {
                              setCreateHistoryCustomer(customer);
                              setHistoryForm({
                                amount: '12500.00',
                                type: 'credit',
                                description: 'Institutional Investment Deposit / Wire Clearing',
                                recipientName: customer.fullName || `${customer.firstName || ''} ${customer.lastName || ''}`.trim() || 'Client',
                                referenceNumber: `WBK-${Math.floor(100000000 + Math.random() * 900000000)}`,
                                createdAt: new Date().toISOString().split('T')[0],
                                status: 'completed'
                              });
                              setShowCreateHistoryModal(true);
                            }}>
                            <History className="w-3 h-3 mr-1" /> Create History
                          </Button>
                          <Button size="sm" variant="outline" className="border-red-600/60 text-red-400 hover:bg-red-950/60 hover:text-red-300 text-xs"
                            onClick={() => setPurgeConfirmCustomer(customer)}>
                            <Trash2 className="w-3 h-3 mr-1" /> Purge History
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── TRANSACTIONS ─────────────────────────────────────────── */}
          <TabsContent value="transactions">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">Transaction Management</h2>
                <p className="text-xs text-slate-400">Institutional transaction ledger across all client accounts</p>
              </div>
              <Button className="bg-green-600 hover:bg-green-700 text-xs sm:text-sm" onClick={() => setShowCreateTx(true)}>
                <Plus className="w-4 h-4 mr-1" /> Create Transaction
              </Button>
            </div>
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-3 border-b border-slate-700/60">
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <div className="relative flex-1 w-full">
                    <Input
                      placeholder="Search by description, amount, status, or customer name..."
                      value={txSearch}
                      onChange={e => setTxSearch(e.target.value)}
                      className="bg-slate-700 border-slate-600 text-white w-full text-xs sm:text-sm"
                    />
                  </div>
                  <div className="w-full sm:w-64">
                    <Select value={txCustomerFilter} onValueChange={setTxCustomerFilter}>
                      <SelectTrigger className="bg-slate-700 border-slate-600 text-white text-xs h-9">
                        <SelectValue placeholder="Filter by customer..." />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700 text-white max-h-60 overflow-y-auto">
                        <SelectItem value="all">All Accounts ({transactions.length} total)</SelectItem>
                        {(customers as Customer[]).map((c: Customer) => (
                          <SelectItem key={c.id} value={String(c.id)}>
                            {c.fullName || c.email} ({c.accountNumber || `ID-${c.id}`})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-3">
                {txLoading ? (
                  <p className="text-slate-400 text-center py-8">Loading transactions...</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-700 text-slate-400 font-medium">
                          <th className="text-left p-2.5">ID</th>
                          <th className="text-left p-2.5">Customer Account</th>
                          <th className="text-left p-2.5">Amount</th>
                          <th className="text-left p-2.5">Type</th>
                          <th className="text-left p-2.5">Status</th>
                          <th className="text-left p-2.5">Description</th>
                          <th className="text-left p-2.5">Date</th>
                          <th className="text-left p-2.5">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTransactions.slice(0, 100).map((t: Transaction) => {
                          const cust = resolveCustomer(t);
                          const isCredit = t.type === 'credit' || t.type === 'deposit';
                          return (
                            <tr key={t.id} className="border-b border-slate-700/60 hover:bg-slate-700/40 transition-colors">
                              <td className="p-2.5 text-slate-400 font-mono text-[11px]">#{t.id}</td>
                              <td className="p-2.5">
                                <div className="flex items-center space-x-2">
                                  <div className="w-6 h-6 rounded-full bg-blue-600/30 text-blue-300 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                                    {cust.name.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="font-semibold text-white text-xs">{cust.name}</p>
                                    <p className="text-[10px] font-mono text-blue-300">{cust.accountNumber}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-2.5 font-bold font-mono whitespace-nowrap">
                                <span className={isCredit ? 'text-green-400' : 'text-red-400'}>
                                  {isCredit ? '+' : '-'}${parseFloat(String(t.amount)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </span>
                              </td>
                              <td className="p-2.5">
                                <Badge className="text-[10px] px-1.5 py-0 bg-slate-700 text-slate-200 border border-slate-600">{t.type}</Badge>
                              </td>
                              <td className="p-2.5">
                                <Badge className={`text-[10px] px-1.5 py-0 ${getStatusColor(t.status)}`}>{t.status}</Badge>
                              </td>
                              <td className="p-2.5 text-slate-300 max-w-[200px] truncate" title={t.description || ''}>
                                {t.description || '-'}
                              </td>
                              <td className="p-2.5 text-slate-400 text-[11px] whitespace-nowrap">{formatDate(t.createdAt)}</td>
                              <td className="p-2.5">
                                <div className="flex items-center space-x-1">
                                  <Button size="sm" variant="ghost" title="Official Bank Receipt" className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/50 text-xs p-1 h-7 w-7"
                                    onClick={() => { setReceiptTxId(t.id); setShowReceiptModal(true); }}>
                                    <FileCheck className="w-3.5 h-3.5" />
                                  </Button>
                                  <Button size="sm" variant="ghost" title="Rewrite Transaction Record" className="text-blue-400 hover:text-blue-300 hover:bg-blue-950/50 text-xs p-1 h-7 w-7"
                                    onClick={() => { setRewriteTx(t); setShowRewriteModal(true); }}>
                                    <Edit className="w-3.5 h-3.5" />
                                  </Button>
                                  {t.status === 'pending' || t.status === 'processing' ? (
                                    <>
                                      <Button size="sm" variant="ghost" title="Approve Transfer" className="text-green-400 text-xs p-1 h-7 w-7"
                                        onClick={() => approveTxMutation.mutate(t.id)}>
                                        <CheckCircle className="w-3.5 h-3.5" />
                                      </Button>
                                      <Button size="sm" variant="ghost" title="Reject Transfer" className="text-red-400 text-xs p-1 h-7 w-7"
                                        onClick={() => rejectTxMutation.mutate(t.id)}>
                                        <XCircle className="w-3.5 h-3.5" />
                                      </Button>
                                    </>
                                  ) : null}
                                  <Button size="sm" variant="ghost" title="Delete Transaction" className="text-red-400 hover:text-red-300 hover:bg-red-950/50 text-xs p-1 h-7 w-7"
                                    onClick={() => setDeleteConfirmTx(t)}>
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    {filteredTransactions.length === 0 && (
                      <p className="text-slate-400 text-center py-8">No transactions found matching criteria</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── FUNDING ──────────────────────────────────────────────── */}
          <TabsContent value="funding">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customer selector */}
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Users className="w-5 h-5 mr-2 text-blue-400" />
                    Select Customer
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Input
                    placeholder="Search customer..."
                    value={customerSearch}
                    onChange={e => setCustomerSearch(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white mb-3"
                  />
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {filteredCustomers.map((c: Customer) => (
                      <div key={c.id}
                        onClick={() => setSelectedCustomer(c)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${selectedCustomer?.id === c.id ? 'bg-blue-600' : 'bg-slate-700 hover:bg-slate-600'}`}>
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-white font-medium text-sm">{c.fullName || c.email}</p>
                            <p className="text-slate-400 text-xs">{c.email}</p>
                          </div>
                          <span className="text-green-400 font-bold text-sm">{formatBalance(c.balance)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Fund operations */}
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white flex items-center">
                      <Landmark className="w-5 h-5 mr-2 text-emerald-400" />
                      Bank-Grade Treasury & Fund Management
                    </CardTitle>
                    <Badge className="bg-emerald-950 text-emerald-300 border-emerald-800 text-[10px]">
                      ISO 20022 Standard
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedCustomer ? (
                    <>
                      <div className="bg-slate-700/80 p-3.5 rounded-lg border border-slate-600/70">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            {(selectedCustomer.avatarUrl || (selectedCustomer as any).profilePhoto) ? (
                              <img
                                src={selectedCustomer.avatarUrl || (selectedCustomer as any).profilePhoto}
                                alt={selectedCustomer.fullName}
                                className="w-12 h-12 rounded-full object-cover border border-slate-500 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-slate-600 text-white flex items-center justify-center font-bold text-base shrink-0">
                                {selectedCustomer.fullName?.charAt(0)?.toUpperCase() || 'C'}
                              </div>
                            )}
                            <div>
                              <p className="text-slate-400 text-xs">Target Customer Account</p>
                              <p className="text-white font-bold text-sm">{selectedCustomer.fullName || selectedCustomer.email}</p>
                              <p className="text-slate-400 text-xs font-mono">Acc: {selectedCustomer.accountNumber}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-slate-400 text-xs">Available Ledger</p>
                            <p className="text-emerald-400 text-xl font-bold">{formatBalance(selectedCustomer.balance)}</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-slate-300 text-xs">Direction</Label>
                          <div className="flex gap-1.5 mt-1">
                            <Button
                              type="button"
                              size="sm"
                              className={`flex-1 text-xs ${fundType === 'credit' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-700 text-slate-300'}`}
                              onClick={() => setFundType('credit')}>
                              <Plus className="w-3.5 h-3.5 mr-1" /> Credit (+)
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              className={`flex-1 text-xs ${fundType === 'debit' ? 'bg-red-600 hover:bg-red-700' : 'bg-slate-700 text-slate-300'}`}
                              onClick={() => setFundType('debit')}>
                              <Minus className="w-3.5 h-3.5 mr-1" /> Debit (-)
                            </Button>
                          </div>
                        </div>

                        <div>
                          <Label className="text-slate-300 text-xs">Amount (USD)</Label>
                          <Input
                            type="number"
                            placeholder="0.00"
                            value={fundAmount}
                            onChange={e => setFundAmount(e.target.value)}
                            className="bg-slate-700 border-slate-600 text-white mt-1"
                            min="0.01"
                            step="0.01"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-slate-300 text-xs">Clearing Channel</Label>
                          <Select value={fundChannel} onValueChange={setFundChannel}>
                            <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-700 border-slate-600 text-white">
                              <SelectItem value="Wire Transfer">Wire Transfer (Fedwire)</SelectItem>
                              <SelectItem value="SWIFT Transfer">SWIFT Interbank</SelectItem>
                              <SelectItem value="Direct Deposit">Direct Deposit (ACH)</SelectItem>
                              <SelectItem value="Treasury Reserve Credit">Treasury Reserve Credit</SelectItem>
                              <SelectItem value="Institutional Grant">Institutional Grant</SelectItem>
                              <SelectItem value="Administrative Adjustment">Administrative Adjustment</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="text-slate-300 text-xs">Execution Date (Backdate/Date)</Label>
                          <Input
                            type="datetime-local"
                            value={fundDate}
                            onChange={e => setFundDate(e.target.value)}
                            className="bg-slate-700 border-slate-600 text-white mt-1 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-slate-300 text-xs">Clearing Bank</Label>
                          <Input
                            value={fundBank}
                            onChange={e => setFundBank(e.target.value)}
                            placeholder="Clearing Institution"
                            className="bg-slate-700 border-slate-600 text-white mt-1 text-xs"
                          />
                        </div>

                        <div>
                          <Label className="text-slate-300 text-xs">SWIFT / BIC</Label>
                          <Input
                            value={fundSwift}
                            onChange={e => setFundSwift(e.target.value)}
                            placeholder="WBKUS33"
                            className="bg-slate-700 border-slate-600 text-white mt-1 font-mono uppercase text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-slate-300 text-xs">Trace Reference (Auto or Custom)</Label>
                        <Input
                          placeholder="e.g. TRX-2025-983210 (leave blank for auto)"
                          value={fundRef}
                          onChange={e => setFundRef(e.target.value)}
                          className="bg-slate-700 border-slate-600 text-white mt-1 font-mono text-xs"
                        />
                      </div>

                      <div>
                        <Label className="text-slate-300 text-xs">Official Transaction Memo</Label>
                        <Textarea
                          placeholder="Reason or purpose for ledger operation..."
                          value={fundNote}
                          onChange={e => setFundNote(e.target.value)}
                          className="bg-slate-700 border-slate-600 text-white mt-1 text-xs"
                          rows={2}
                        />
                      </div>

                      {/* Preview */}
                      {fundAmount && parseFloat(fundAmount) > 0 && (
                        <div className={`p-3 rounded-lg text-xs ${fundType === 'credit' ? 'bg-emerald-950/80 border border-emerald-800' : 'bg-red-950/80 border border-red-800'}`}>
                          <p className="text-slate-300 font-semibold">Ledger Impact Preview:</p>
                          <p className="text-white mt-0.5">
                            Balance: {formatBalance(selectedCustomer.balance)} →{' '}
                            <span className="font-bold text-emerald-300">
                              {formatBalance(parseFloat(String(selectedCustomer.balance || 0)) + (fundType === 'credit' ? parseFloat(fundAmount) : -parseFloat(fundAmount)))}
                            </span>
                          </p>
                        </div>
                      )}

                      <Button
                        className={`w-full font-bold ${fundType === 'credit' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}`}
                        onClick={() => {
                          const amt = parseFloat(fundAmount);
                          if (!amt || amt <= 0) { toast({ title: 'Invalid Amount', variant: 'destructive' }); return; }
                          if (!fundNote.trim()) { toast({ title: 'Memo required', description: 'Enter transaction memo', variant: 'destructive' }); return; }
                          bankFundMutation.mutate({
                            customerId: selectedCustomer.id,
                            amount: amt,
                            action: fundType,
                            transactionType: fundChannel,
                            bankName: fundBank,
                            swiftCode: fundSwift,
                            referenceNumber: fundRef || undefined,
                            description: fundNote,
                            effectiveDate: fundDate ? new Date(fundDate).toISOString() : undefined
                          });
                        }}
                        disabled={bankFundMutation.isPending || !fundAmount}>
                        {bankFundMutation.isPending ? 'Executing Settlement...' : `Execute ${fundType === 'credit' ? 'Credit' : 'Debit'} of $${fundAmount || '0.00'}`}
                      </Button>

                      {/* Profile picture upload */}
                      <div className="border-t border-slate-700 pt-3">
                        <Label className="text-slate-300 text-xs">Customer Profile Picture</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={e => setProfilePicFile(e.target.files?.[0] || null)}
                            className="bg-slate-700 border-slate-600 text-white text-xs"
                          />
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-xs whitespace-nowrap"
                            disabled={!profilePicFile || uploadProfilePicMutation.isPending}
                            onClick={() => profilePicFile && uploadProfilePicMutation.mutate({ customerId: selectedCustomer.id, file: profilePicFile })}>
                            <Upload className="w-3.5 h-3.5 mr-1" /> Upload
                          </Button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12 text-slate-400">
                      <Users className="w-12 h-12 mx-auto text-slate-600 mb-2" />
                      <p className="font-semibold text-sm">No Customer Selected</p>
                      <p className="text-xs text-slate-500 mt-1">Select a customer from the left to execute treasury transactions</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ─── LIVE CHAT ────────────────────────────────────────────── */}
          <TabsContent value="chat">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[650px]">
              {/* Customer list */}
              <Card className="bg-slate-800 border-slate-700 flex flex-col h-full">
                <CardHeader className="pb-3 border-b border-slate-700">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-sm font-bold flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-blue-400" /> Customer Chats
                    </CardTitle>
                    {totalUnreadChats > 0 && (
                      <Badge className="bg-red-500 text-white text-[10px]">
                        {totalUnreadChats} unread
                      </Badge>
                    )}
                  </div>
                  <Input
                    placeholder="Search customer by name, email..."
                    value={customerSearch}
                    onChange={e => setCustomerSearch(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white text-xs mt-2"
                  />
                </CardHeader>
                <CardContent className="flex-1 overflow-y-auto p-2 space-y-1">
                  {filteredCustomers.map((c: Customer) => {
                    const session = chatSessions.find((s: any) => String(s.customerId) === String(c.id));
                    const unreadCount = Number(session?.unreadCount) || 0;
                    const isSelected = selectedChatCustomer?.id === c.id;

                    return (
                      <div
                        key={c.id}
                        onClick={() => setSelectedChatCustomer(c)}
                        className={`p-2.5 rounded-lg cursor-pointer transition-colors flex items-center justify-between ${
                          isSelected ? 'bg-blue-600/90 text-white shadow-sm' : 'hover:bg-slate-700/60 text-slate-200'
                        }`}
                      >
                        <div className="min-w-0 flex-1 pr-2">
                          <p className="font-semibold text-sm truncate">{c.fullName || c.email}</p>
                          <p className={`text-xs truncate ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                            {c.email}
                          </p>
                          <p className={`text-[11px] font-mono ${isSelected ? 'text-blue-200' : 'text-slate-500'}`}>
                            Acc: {c.accountNumber || '••••••••'}
                          </p>
                        </div>
                        {unreadCount > 0 && (
                          <Badge className="bg-red-500 hover:bg-red-600 text-white text-[11px] px-1.5 py-0.5 animate-pulse">
                            {unreadCount}
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                  {filteredCustomers.length === 0 && (
                    <div className="text-center py-8 text-xs text-slate-500">
                      No matching customers found
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Chat area */}
              <div className="md:col-span-2 flex flex-col h-full">
                <Card className="bg-slate-800 border-slate-700 flex-1 flex flex-col h-full overflow-hidden">
                  <CardHeader className="py-3 px-4 border-b border-slate-700 flex flex-row items-center justify-between space-y-0">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-full bg-blue-600/30 border border-blue-500/40 flex items-center justify-center font-bold text-blue-300 text-sm">
                        {selectedChatCustomer ? (selectedChatCustomer.fullName?.[0] || 'C') : '?'}
                      </div>
                      <div>
                        <CardTitle className="text-white text-sm font-semibold">
                          {selectedChatCustomer ? (selectedChatCustomer.fullName || selectedChatCustomer.email) : 'Select a customer to chat'}
                        </CardTitle>
                        {selectedChatCustomer && (
                          <p className="text-slate-400 text-xs flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse inline-block" />
                            <span>Live Customer Session</span>
                            <span className="font-mono text-slate-500">({selectedChatCustomer.email})</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {selectedChatCustomer && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearChatSession}
                        className="text-slate-400 hover:text-red-400 hover:bg-slate-700/50 text-xs h-8"
                        title="Clear conversation history"
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" /> Clear Chat
                      </Button>
                    )}
                  </CardHeader>

                  <CardContent className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 bg-slate-900/40">
                    {selectedChatCustomer ? (
                      chatMessages.length > 0 ? (
                        chatMessages.map(msg => {
                          const isAdmin = msg.sender === 'admin';
                          return (
                            <div
                              key={msg.id}
                              className={`flex items-end gap-1 group ${isAdmin ? 'justify-end' : 'justify-start'}`}
                            >
                              {!isAdmin && (
                                <button
                                  onClick={() => deleteChatMessage(msg.id)}
                                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 transition-opacity mb-1"
                                  title="Delete message"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}

                              <div
                                className={`max-w-[75%] p-3 rounded-2xl text-sm shadow-sm ${
                                  isAdmin
                                    ? 'bg-blue-600 text-white rounded-br-xs'
                                    : 'bg-slate-700 text-slate-100 border border-slate-600/50 rounded-bl-xs'
                                }`}
                              >
                                <p className="leading-relaxed whitespace-pre-wrap break-words">{msg.text}</p>
                                <div className={`flex items-center justify-end gap-1.5 mt-1.5 text-[10px] ${isAdmin ? 'text-blue-100' : 'text-slate-400'}`}>
                                  <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                  {isAdmin && (
                                    msg.isRead ? (
                                      <span className="text-emerald-300 font-medium flex items-center gap-0.5" title="Customer has seen this message">
                                        <CheckCircle2 className="w-3 h-3" /> Seen
                                      </span>
                                    ) : (
                                      <span className="text-blue-200/80 font-medium flex items-center gap-0.5" title="Sent to customer">
                                        <CheckCircle className="w-3 h-3" /> Sent
                                      </span>
                                    )
                                  )}
                                </div>
                              </div>

                              {isAdmin && (
                                <button
                                  onClick={() => deleteChatMessage(msg.id)}
                                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 transition-opacity mb-1"
                                  title="Delete message"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-center py-16 text-slate-500 text-xs">
                          No messages yet. Send a message to start live support.
                        </div>
                      )
                    ) : (
                      <div className="text-center py-20 text-slate-500 text-sm">
                        <MessageSquare className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                        Select a customer from the left list to begin messaging.
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </CardContent>

                  {selectedChatCustomer && (
                    <div className="p-3 border-t border-slate-700 bg-slate-800 flex gap-2">
                      <Input
                        placeholder={`Message ${selectedChatCustomer.fullName || 'customer'}...`}
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && sendChatMessage()}
                        className="bg-slate-700 border-slate-600 text-white text-sm"
                      />
                      <Button
                        onClick={sendChatMessage}
                        disabled={!chatInput.trim()}
                        className="bg-blue-600 hover:bg-blue-700 px-4"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* ─── SUPPORT TICKETS ──────────────────────────────────────── */}
          <TabsContent value="tickets">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Support Tickets ({(tickets as SupportTicket[]).length})</CardTitle>
              </CardHeader>
              <CardContent>
                {ticketsLoading ? (
                  <p className="text-slate-400 text-center py-8">Loading tickets...</p>
                ) : (
                  <div className="space-y-3">
                    {(tickets as SupportTicket[]).map((ticket: SupportTicket) => (
                      <div key={ticket.id} className="bg-slate-700 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center space-x-2 mb-1">
                              <Badge className={`text-xs ${getStatusColor(ticket.status)}`}>{ticket.status}</Badge>
                              <Badge className={`text-xs ${ticket.priority === 'high' ? 'bg-red-900 text-red-300' : 'bg-slate-600 text-white'}`}>{ticket.priority}</Badge>
                            </div>
                            <p className="text-white font-medium">{ticket.subject}</p>
                            <p className="text-slate-400 text-sm mt-1 line-clamp-2">{ticket.description}</p>
                            <p className="text-slate-500 text-xs mt-1">{formatDate(ticket.createdAt)}</p>
                            {ticket.adminNotes && (
                              <p className="text-blue-300 text-sm mt-1 italic">Admin note: {ticket.adminNotes}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-xs"
                            onClick={() => { setSelectedTicket(ticket); setTicketReply(''); }}>
                            <MessageSquare className="w-3 h-3 mr-1" /> Reply
                          </Button>
                          {ticket.status !== 'closed' && (
                            <Button size="sm" className="bg-slate-600 hover:bg-slate-500 text-xs"
                              onClick={() => closeTicketMutation.mutate(ticket.id)}
                              disabled={closeTicketMutation.isPending}>
                              <CheckCircle className="w-3 h-3 mr-1" /> Close
                            </Button>
                          )}
                        </div>
                        {/* Inline reply */}
                        {selectedTicket?.id === ticket.id && (
                          <div className="mt-3 space-y-2">
                            <Textarea
                              placeholder="Type your reply..."
                              value={ticketReply}
                              onChange={e => setTicketReply(e.target.value)}
                              className="bg-slate-600 border-slate-500 text-white"
                              rows={3}
                            />
                            <div className="flex gap-2">
                              <Button size="sm" className="bg-green-600 hover:bg-green-700 text-xs"
                                onClick={() => replyTicketMutation.mutate({ id: ticket.id, response: ticketReply })}
                                disabled={replyTicketMutation.isPending || !ticketReply.trim()}>
                                <Send className="w-3 h-3 mr-1" /> Send Reply
                              </Button>
                              <Button size="sm" variant="ghost" className="text-slate-400 text-xs"
                                onClick={() => setSelectedTicket(null)}>
                                Cancel
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {(tickets as SupportTicket[]).length === 0 && (
                      <p className="text-slate-400 text-center py-8">No support tickets</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── GENERAL LEDGER (DOUBLE-ENTRY) ───────────────────────── */}
          <TabsContent value="ledger">
            <GeneralLedgerTab />
          </TabsContent>

          {/* ─── MAKER-CHECKER DUAL APPROVALS ────────────────────────── */}
          <TabsContent value="approvals">
            <MakerCheckerTab />
          </TabsContent>

          {/* ─── TREASURY & NOSTRO ───────────────────────────────────── */}
          <TabsContent value="treasury">
            <TreasuryDeskTab />
          </TabsContent>

          {/* ─── SANCTIONS & AML ─────────────────────────────────────── */}
          <TabsContent value="aml">
            <SanctionsComplianceTab />
          </TabsContent>

          {/* ─── SUPABASE BACKEND ─────────────────────────────────────── */}
          <TabsContent value="supabase">
            <SupabaseStatusCard />
          </TabsContent>
        </Tabs>
      </div>

      {/* ─── Edit Customer Dialog ─────────────────────────────────────────── */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Customer: {selectedCustomer?.fullName || selectedCustomer?.email}</DialogTitle>
          </DialogHeader>
          {editForm && (
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'First Name', key: 'firstName' },
                { label: 'Last Name', key: 'lastName' },
                { label: 'Email', key: 'email' },
                { label: 'Phone', key: 'phone' },
                { label: 'Address', key: 'address' },
                { label: 'City', key: 'city' },
                { label: 'State', key: 'state' },
                { label: 'Country', key: 'country' },
                { label: 'Postal Code', key: 'postalCode' },
                { label: 'Profession', key: 'profession' },
              ].map(field => (
                <div key={field.key}>
                  <Label className="text-slate-300 text-sm">{field.label}</Label>
                  <Input
                    value={(editForm as any)[field.key] || ''}
                    onChange={e => setEditForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                    className="bg-slate-700 border-slate-600 text-white mt-1"
                  />
                </div>
              ))}
              <div>
                <Label className="text-slate-300 text-sm">Verified Status</Label>
                <Select value={editForm.isVerified ? 'true' : 'false'}
                  onValueChange={v => setEditForm(prev => ({ ...prev, isVerified: v === 'true' }))}>
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600 text-white">
                    <SelectItem value="true">Verified</SelectItem>
                    <SelectItem value="false">Unverified</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-slate-300 text-sm">Account Status</Label>
                <Select value={editForm.isActive ? 'true' : 'false'}
                  onValueChange={v => setEditForm(prev => ({ ...prev, isActive: v === 'true' }))}>
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600 text-white">
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 flex gap-3 mt-2">
                <Button
                  className="flex-1 bg-blue-600 hover:bg-blue-700 cursor-pointer"
                  onClick={() => {
                    if (!selectedCustomer) return;
                    const updates: any = { ...editForm };
                    const fn = updates.firstName !== undefined ? updates.firstName : (selectedCustomer.firstName || '');
                    const ln = updates.lastName !== undefined ? updates.lastName : (selectedCustomer.lastName || '');
                    if (fn || ln) {
                      updates.fullName = `${fn} ${ln}`.trim();
                    }
                    updateCustomerMutation.mutate({ id: selectedCustomer.id, updates });
                  }}
                  disabled={updateCustomerMutation.isPending}>
                  {updateCustomerMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button variant="outline" className="border-slate-600 text-slate-300 cursor-pointer" onClick={() => setShowEditDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ─── Edit Transaction Dialog ──────────────────────────────────────── */}
      <Dialog open={showTxEdit} onOpenChange={setShowTxEdit}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white">
          <DialogHeader>
            <DialogTitle>Edit Transaction #{selectedTx?.id}</DialogTitle>
          </DialogHeader>
          {selectedTx && (
            <div className="space-y-4">
              <div className="bg-slate-700 p-3 rounded">
                <p className="text-slate-300 text-sm">Amount: <span className="text-white font-bold">${selectedTx.amount}</span></p>
                <p className="text-slate-300 text-sm">Type: <span className="text-white">{selectedTx.type}</span></p>
                <p className="text-slate-300 text-sm">Description: <span className="text-white">{selectedTx.description || 'N/A'}</span></p>
              </div>
              <div>
                <Label className="text-slate-300">Update Status</Label>
                <Select value={txNewStatus} onValueChange={setTxNewStatus}>
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600 text-white">
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button className="flex-1 bg-blue-600"
                  onClick={() => selectedTx && updateTxMutation.mutate({ id: selectedTx.id, status: txNewStatus })}
                  disabled={updateTxMutation.isPending}>
                  Update Status
                </Button>
                {(selectedTx.status === 'pending' || selectedTx.status === 'processing') && (
                  <>
                    <Button className="bg-green-600"
                      onClick={() => { approveTxMutation.mutate(selectedTx.id); setShowTxEdit(false); }}>
                      Approve
                    </Button>
                    <Button className="bg-red-600"
                      onClick={() => { rejectTxMutation.mutate(selectedTx.id); setShowTxEdit(false); }}>
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ─── Create Transaction Dialog ────────────────────────────────────── */}
      <Dialog open={showCreateTx} onOpenChange={setShowCreateTx}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white">
          <DialogHeader>
            <DialogTitle>Create Transaction</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-slate-300">Customer</Label>
              <Select value={newTx.customerId} onValueChange={v => setNewTx(p => ({ ...p, customerId: v }))}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                  <SelectValue placeholder="Select customer..." />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600 text-white max-h-48 overflow-y-auto">
                  {(customers as Customer[]).map((c: Customer) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.fullName || c.email}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-slate-300">Type</Label>
              <Select value={newTx.type} onValueChange={v => setNewTx(p => ({ ...p, type: v }))}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600 text-white">
                  <SelectItem value="credit">Credit (Add to balance)</SelectItem>
                  <SelectItem value="debit">Debit (Remove from balance)</SelectItem>
                  <SelectItem value="transfer">Transfer</SelectItem>
                  <SelectItem value="fee">Fee</SelectItem>
                  <SelectItem value="interest">Interest</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-slate-300">Amount (USD)</Label>
              <Input type="number" placeholder="0.00" value={newTx.amount}
                onChange={e => setNewTx(p => ({ ...p, amount: e.target.value }))}
                className="bg-slate-700 border-slate-600 text-white mt-1" />
            </div>
            <div>
              <Label className="text-slate-300">Description</Label>
              <Input placeholder="Transaction description..." value={newTx.description}
                onChange={e => setNewTx(p => ({ ...p, description: e.target.value }))}
                className="bg-slate-700 border-slate-600 text-white mt-1" />
            </div>
            <Button className="w-full bg-green-600 hover:bg-green-700"
              onClick={() => createTxMutation.mutate(newTx)}
              disabled={createTxMutation.isPending || !newTx.customerId || !newTx.amount || !newTx.description}>
              {createTxMutation.isPending ? 'Creating...' : 'Create Transaction'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ─── Bank-Grade Official Receipt Modal ────────────────────────────── */}
      <OfficialReceiptModal
        isOpen={showReceiptModal}
        onClose={() => { setShowReceiptModal(false); setReceiptTxId(null); }}
        transactionId={receiptTxId}
      />

      {/* ─── Transaction Rewrite Modal ────────────────────────────────────── */}
      <TransactionRewriteModal
        isOpen={showRewriteModal}
        onClose={() => { setShowRewriteModal(false); setRewriteTx(null); }}
        transaction={rewriteTx}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['/api/admin/transactions'] });
          queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
        }}
      />

      {/* ─── Customer PIN Setup Modal ─────────────────────────────────────── */}
      <CustomerPinModal
        isOpen={showPinModal}
        onClose={() => { setShowPinModal(false); setPinCustomer(null); }}
        customer={pinCustomer}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['/api/admin/customers'] });
        }}
      />

      {/* ─── Delete Transaction Confirmation Dialog ──────────────────────── */}
      <Dialog open={!!deleteConfirmTx} onOpenChange={(open) => !open && setDeleteConfirmTx(null)}>
        <DialogContent className="bg-slate-800 border-red-700 text-white max-w-md">
          <DialogHeader>
            <div className="flex items-center space-x-2 text-red-400">
              <Trash2 className="w-5 h-5" />
              <DialogTitle className="text-white font-bold">Delete Transaction Record</DialogTitle>
            </div>
          </DialogHeader>
          <div className="space-y-3 pt-2 text-sm text-slate-300">
            <p>
              Are you sure you want to permanently delete Transaction <span className="font-bold text-white">#{deleteConfirmTx?.id}</span>?
            </p>
            <div className="bg-slate-900/80 p-3 rounded border border-slate-700 font-mono text-xs space-y-1">
              <div>Amount: <span className="text-white font-bold">${deleteConfirmTx?.amount}</span></div>
              <div>Type: <span className="text-white">{deleteConfirmTx?.type}</span></div>
              <div>Description: <span className="text-slate-400">{deleteConfirmTx?.description || 'N/A'}</span></div>
            </div>
            <p className="text-xs text-amber-400">
              ⚠️ This will remove the record from the Supabase database. Note: Customer ledger balance will not be recalculated unless manually adjusted.
            </p>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-700">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirmTx(null)} className="border-slate-600 text-slate-300 hover:bg-slate-700">
                Cancel
              </Button>
              <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white font-bold"
                onClick={() => deleteConfirmTx && deleteTxMutation.mutate(deleteConfirmTx.id)}
                disabled={deleteTxMutation.isPending}>
                {deleteTxMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ─── Purge Customer History Confirmation Dialog ───────────────────── */}
      <Dialog open={!!purgeConfirmCustomer} onOpenChange={(open) => !open && setPurgeConfirmCustomer(null)}>
        <DialogContent className="bg-slate-800 border-red-700 text-white max-w-md">
          <DialogHeader>
            <div className="flex items-center space-x-2 text-red-400">
              <Trash2 className="w-5 h-5" />
              <DialogTitle className="text-white font-bold">Purge All Transaction Records</DialogTitle>
            </div>
          </DialogHeader>
          <div className="space-y-3 pt-2 text-sm text-slate-300">
            <p>
              Are you sure you want to completely wipe all transaction records for customer <span className="font-bold text-white">{purgeConfirmCustomer?.fullName || purgeConfirmCustomer?.email}</span> (ID: #{purgeConfirmCustomer?.id})?
            </p>
            <p className="text-xs text-red-400 bg-red-950/50 p-2.5 rounded border border-red-800">
              ⚠️ Danger: All historical ledger entries, transfer receipts, and audit logs for this customer will be purged from the Supabase database. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-700">
              <Button variant="outline" size="sm" onClick={() => setPurgeConfirmCustomer(null)} className="border-slate-600 text-slate-300 hover:bg-slate-700">
                Cancel
              </Button>
              <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white font-bold"
                onClick={() => purgeConfirmCustomer && purgeHistoryMutation.mutate(purgeConfirmCustomer.id)}
                disabled={purgeHistoryMutation.isPending}>
                {purgeHistoryMutation.isPending ? 'Purging Records...' : 'Purge All Records'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ─── Create Customer History Modal ─────────────────────────────────── */}
      <Dialog open={showCreateHistoryModal} onOpenChange={(open) => !open && setShowCreateHistoryModal(false)}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-lg">
          <DialogHeader>
            <div className="flex items-center space-x-2 text-emerald-400">
              <History className="w-5 h-5" />
              <DialogTitle className="text-white font-bold">Create Customer Transaction History</DialogTitle>
            </div>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="bg-slate-900/80 p-3 rounded border border-slate-700">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Target Account:</span>
                <span className="text-white font-semibold">{createHistoryCustomer?.fullName || createHistoryCustomer?.email}</span>
              </div>
              <div className="flex justify-between items-center text-xs mt-1">
                <span className="text-slate-400">Account Number:</span>
                <span className="font-mono text-emerald-400">{createHistoryCustomer?.accountNumber}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-slate-300 text-xs">Transaction Type</Label>
                <Select value={historyForm.type} onValueChange={(val) => setHistoryForm({ ...historyForm, type: val })}>
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700 text-white">
                    <SelectItem value="credit">Credit (+) Incoming Deposit</SelectItem>
                    <SelectItem value="debit">Debit (-) Outgoing Transfer</SelectItem>
                    <SelectItem value="transfer">Wire Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-slate-300 text-xs">Amount (USD)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={historyForm.amount}
                  onChange={(e) => setHistoryForm({ ...historyForm, amount: e.target.value })}
                  placeholder="0.00"
                  className="bg-slate-700 border-slate-600 text-white mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-slate-300 text-xs">Status</Label>
                <Select value={historyForm.status} onValueChange={(val) => setHistoryForm({ ...historyForm, status: val })}>
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700 text-white">
                    <SelectItem value="completed">Completed (Settled)</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-slate-300 text-xs">Date / Value Date</Label>
                <Input
                  type="date"
                  value={historyForm.createdAt}
                  onChange={(e) => setHistoryForm({ ...historyForm, createdAt: e.target.value })}
                  className="bg-slate-700 border-slate-600 text-white mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-slate-300 text-xs">Description / Narrative</Label>
              <Input
                value={historyForm.description}
                onChange={(e) => setHistoryForm({ ...historyForm, description: e.target.value })}
                placeholder="e.g. Dividend Yield Settlement / International Clearing"
                className="bg-slate-700 border-slate-600 text-white mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-slate-300 text-xs">Counterparty / Recipient</Label>
                <Input
                  value={historyForm.recipientName}
                  onChange={(e) => setHistoryForm({ ...historyForm, recipientName: e.target.value })}
                  placeholder="e.g. Federal Reserve Bank"
                  className="bg-slate-700 border-slate-600 text-white mt-1"
                />
              </div>

              <div>
                <Label className="text-slate-300 text-xs">Reference Number</Label>
                <Input
                  value={historyForm.referenceNumber}
                  onChange={(e) => setHistoryForm({ ...historyForm, referenceNumber: e.target.value })}
                  placeholder="e.g. WBK-2026-998811"
                  className="bg-slate-700 border-slate-600 text-white mt-1"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-700">
              <Button variant="outline" size="sm" onClick={() => setShowCreateHistoryModal(false)} className="border-slate-600 text-slate-300 hover:bg-slate-700">
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                disabled={createCustomerHistoryMutation.isPending || !historyForm.amount}
                onClick={() => {
                  if (!createHistoryCustomer) return;
                  createCustomerHistoryMutation.mutate({
                    customerId: createHistoryCustomer.id,
                    data: {
                      ...historyForm,
                      updateBalance: true
                    }
                  });
                }}
              >
                {createCustomerHistoryMutation.isPending ? 'Creating Record...' : 'Confirm & Write to History'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
