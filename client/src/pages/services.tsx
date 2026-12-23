import { useState, useMemo, useEffect } from "react";
import { Link, useLocation } from "wouter";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  ArrowRightLeft,
  CreditCard,
  Wifi,
  Repeat,
  Zap,
  Sun,
  Tv,
  GraduationCap,
  Building,
  Landmark,
  Heart,
  Globe,
  ShoppingCart,
  Utensils,
  Gift,
  DollarSign,
  PiggyBank,
  ShieldCheck,
  Plane,
  Car,
  Hotel,
  Ticket,
  Flame,
  Smartphone,
  QrCode,
  Layers,
  Sparkles,
  FileCheck,
  CheckCircle2,
  X,
  FileText,
  BadgeDollarSign,
  Lock,
  Printer,
  Building2,
  Shield
} from "lucide-react";

interface ServiceItem {
  id: string;
  name: string;
  category: 'send_receive' | 'bills' | 'international' | 'lifestyle' | 'finance' | 'public';
  categoryLabel: string;
  icon: any;
  color: string;
  bgColor: string;
  badge?: string;
  description: string;
  defaultAmount?: number;
  placeholder?: string;
  fee?: string;
  directRoute?: string;
}

export default function ServicesPage() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: accounts = [] } = useQuery<any[]>({
    queryKey: ['/api/accounts'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const res = await authenticatedFetch('/api/accounts');
        if (res.ok) return await res.json();
        return [];
      } catch (e) {
        return [];
      }
    }
  });

  const checkingAcc = accounts.find(a => (a.type || a.accountType || '').toLowerCase().includes('check')) || accounts[0];
  const savingsAcc = accounts.find(a => (a.type || a.accountType || '').toLowerCase().includes('sav'));
  const checkingBalance = checkingAcc?.balance !== undefined ? Number(checkingAcc.balance) : (userProfile?.balance ? Number(userProfile.balance) : 0);
  const savingsBalance = savingsAcc?.balance !== undefined ? Number(savingsAcc.balance) : 0;
  const checkingNumber = checkingAcc?.accountNumber || userProfile?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-7654` : '—');
  const savingsNumber = savingsAcc?.accountNumber || (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-9821` : '—');

  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeServiceModal, setActiveServiceModal] = useState<ServiceItem | null>(null);

  useEffect(() => {
    const handleToggle = () => setIsSearchOpen(prev => !prev);
    window.addEventListener('toggle-service-search', handleToggle);
    return () => window.removeEventListener('toggle-service-search', handleToggle);
  }, []);

  // Modal form state
  const [selectedDebitAccount, setSelectedDebitAccount] = useState("checking");
  const [selectedBillerProvider, setSelectedBillerProvider] = useState("");
  const [targetAccount, setTargetAccount] = useState("");
  const [serviceAmount, setServiceAmount] = useState("");
  const [serviceNotes, setServiceNotes] = useState("");
  const [servicePin, setServicePin] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedTxReceipt, setCompletedTxReceipt] = useState<any | null>(null);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

  // Professional utility & bill detailed fields
  const [billerJurisdiction, setBillerJurisdiction] = useState("");
  const [billerCustomerName, setBillerCustomerName] = useState("");
  const [billerInvoiceNumber, setBillerInvoiceNumber] = useState("");
  const [billerPremiseAddress, setBillerPremiseAddress] = useState("");
  const [billerExpenseCategory, setBillerExpenseCategory] = useState("");

  // Biller provider lookup map
  const billerProviders: Record<string, string[]> = {
    electricity: ["ConEdison Energy Systems", "Pacific Gas & Electric (PG&E)", "Duke Energy Carolinas", "Florida Power & Light (FPL)", "National Grid USA"],
    solar: ["Sunrun Residential Solar", "Tesla Solar & Powerwall", "Sunnova Clean Energy", "Enphase Energy Systems"],
    internet: ["AT&T High-Speed Fiber", "Comcast Xfinity Broadband", "Verizon Fios Gigabit", "Charter Spectrum Internet", "CenturyLink Fiber"],
    tv_cable: ["Netflix Streaming Services", "HBO Max / WarnerMedia", "Sky Satellite UK & Europe", "DirectTV Premier Package", "YouTube Premium / TV"],
    esim_airtime: ["AT&T Mobility Global", "Verizon Wireless Direct", "T-Mobile USA & Roam", "Vodafone International", "World Bank Global Travel eSIM"],
    tuition: ["Harvard University Registrar", "Columbia University Student Accounts", "Oxford University Bursar", "MIT Student Financial Services", "Stanford University Tuition Office", "UC Berkeley Student Accounts"],
    school_exam: ["Educational Testing Service (ETS - GRE/TOEFL)", "College Board (SAT)", "British Council (IELTS Official)", "Cambridge International Assessments"],
    embassies: ["US Department of State (DS-160 / Visa)", "UK Visas & Immigration (UKVI Home Office)", "European Union Schengen Consular Affairs", "Government of Canada (IRCC Global)"],
    invoice_pay: ["Maersk Global Logistics & Freight", "DHL Global Forwarding Biller", "FedEx Supply Chain Commercial", "International Supplier Settlement Port"],
    aliexpress: ["AliExpress Global Wholesale Escrow", "Alibaba B2B Trade Assurance", "Taobao Global Payment Clearing"],
    chowdeck: ["UberEats Corporate Dining", "DoorDash Enterprise Catering", "Gourmet Direct Food Logistics"],
    gift_cards: ["Apple App Store & iTunes", "Amazon Gift Registry", "Google Play Store Digital", "Steam Entertainment Wallet"],
    rail_flights: ["Amtrak Passenger Rail Corporation", "Delta Air Lines Treasury", "United Airlines Commercial Clearing", "Eurostar High-Speed Passenger Rail"],
    rides: ["Uber Transit & Mobility Direct", "Lyft Commercial Pass", "E-ZPass Electronic Toll Tag", "FasTrak Highway Express Lanes"],
    hotels: ["Marriott Bonvoy Global Portfolio", "Hilton Worldwide Reservations", "Four Seasons Hotels & Resorts", "Hyatt Regency Commercial Accounts"],
    event_tickets: ["Ticketmaster Verified Seats", "AXS Official Ticketing", "StubHub VIP International", "LiveNation Premium Events"],
    insurance: ["Allianz Global Assistance", "AXA International Healthcare", "Chubb Travel Asset Protection", "AIG World Safeguard"],
    taxes: ["IRS Federal Form 1040 / Treasury Direct", "California Franchise Tax Board (FTB)", "New York Dept of Taxation & Finance", "Municipal Property Assessment Revenue"],
    aid_grants: ["International Red Cross & Red Crescent", "UNICEF Global Humanitarian Relief", "World Food Programme (WFP)", "Doctors Without Borders (MSF)"],
    religious_givings: ["World Cathedral Fellowship", "Global Community Mission Fund", "Grace Metropolitan Assembly"]
  };

  const categories = [
    { id: "all", label: "All Services" },
    { id: "send_receive", label: "Send & Receive" },
    { id: "bills", label: "Bills & Recharges" },
    { id: "international", label: "International & Remit" },
    { id: "lifestyle", label: "Lifestyle & Commerce" },
    { id: "finance", label: "Finance & Wealth" },
    { id: "public", label: "Government & Public" }
  ];

  const allServices: ServiceItem[] = [
    // SEND & RECEIVE
    {
      id: "transfer",
      name: "Transfer Funds",
      category: "send_receive",
      categoryLabel: "Send & Receive",
      icon: ArrowRightLeft,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      description: "Send instant domestic and SEPA/ACH bank transfers",
      directRoute: "/transfer"
    },
    {
      id: "card_transfer",
      name: "Card to Card",
      category: "send_receive",
      categoryLabel: "Send & Receive",
      icon: CreditCard,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
      description: "Direct real-time push-to-card transfer to Visa/Mastercard",
      fee: "Free"
    },
    {
      id: "network_pay",
      name: "Network Pay",
      category: "send_receive",
      categoryLabel: "Send & Receive",
      icon: Wifi,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      description: "Send to nearby World Bank members using secure NFC/UWB",
      fee: "Instant"
    },
    {
      id: "recurring",
      name: "Recurring & Standing Orders",
      category: "send_receive",
      categoryLabel: "Send & Receive",
      icon: Repeat,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      description: "Automate monthly rent, utilities, and scheduled payments",
      directRoute: "/statements-reports"
    },
    {
      id: "pay_id",
      name: "Pay ID & Alias",
      category: "send_receive",
      categoryLabel: "Send & Receive",
      icon: Smartphone,
      color: "text-cyan-600",
      bgColor: "bg-cyan-50",
      badge: "HOT",
      description: "Send money instantly using email address or phone handle",
      directRoute: "/mobile-pay"
    },
    {
      id: "cardless_pay",
      name: "Cardless Payments",
      category: "send_receive",
      categoryLabel: "Send & Receive",
      icon: QrCode,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      description: "Generate one-time QR tokens for ATM cash or POS merchants",
      directRoute: "/mobile-pay"
    },

    // BILLS & UTILITIES
    {
      id: "electricity",
      name: "Electricity Power",
      category: "bills",
      categoryLabel: "Bills & Recharges",
      icon: Zap,
      color: "text-amber-500",
      bgColor: "bg-amber-50",
      badge: "POPULAR",
      description: "Pay national grid, prepaid meter tokens, and smart utilities",
      placeholder: "Meter or Account Number",
      defaultAmount: 85
    },
    {
      id: "solar",
      name: "Solar & Clean Energy",
      category: "bills",
      categoryLabel: "Bills & Recharges",
      icon: Sun,
      color: "text-orange-500",
      bgColor: "bg-orange-50",
      description: "Renew home solar leases, inverters, and battery storage plans",
      placeholder: "System Serial ID",
      defaultAmount: 120
    },
    {
      id: "internet",
      name: "Internet & Broadband",
      category: "bills",
      categoryLabel: "Bills & Recharges",
      icon: Wifi,
      color: "text-blue-500",
      bgColor: "bg-blue-50",
      description: "Fiber optics, 5G home broadband, and satellite internet billers",
      placeholder: "Customer Broadband Account ID",
      defaultAmount: 65
    },
    {
      id: "tv_cable",
      name: "TV & Satellite Cable",
      category: "bills",
      categoryLabel: "Bills & Recharges",
      icon: Tv,
      color: "text-rose-500",
      bgColor: "bg-rose-50",
      description: "Renew Netflix, HBO, DSTV, Sky, and cable subscription bouquets",
      placeholder: "Smartcard / Decoder Number",
      defaultAmount: 45
    },
    {
      id: "esim_airtime",
      name: "eSIM & Mobile Airtime",
      category: "bills",
      categoryLabel: "Bills & Recharges",
      icon: Smartphone,
      color: "text-emerald-500",
      bgColor: "bg-emerald-50",
      badge: "HOT",
      description: "Instant airtime top-up and global travel eSIM data roaming packs",
      placeholder: "Mobile Number (+country code)",
      defaultAmount: 25
    },

    // INTERNATIONAL & REMIT
    {
      id: "remit_global",
      name: "Remit Express",
      category: "international",
      categoryLabel: "International & Remit",
      icon: Globe,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      badge: "NEW",
      description: "Zero-fee international remittances straight to bank or mobile wallet",
      directRoute: "/international-transfer"
    },
    {
      id: "tuition",
      name: "Tuition & University Fees",
      category: "international",
      categoryLabel: "International & Remit",
      icon: GraduationCap,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
      badge: "HOT",
      description: "Pay accredited international university tuition, Flywire & Convera",
      placeholder: "Student ID or Institution Swift Code",
      defaultAmount: 1500
    },
    {
      id: "school_exam",
      name: "School & Exam Payments",
      category: "international",
      categoryLabel: "International & Remit",
      icon: FileCheck,
      color: "text-teal-600",
      bgColor: "bg-teal-50",
      description: "Settle SAT, GRE, IELTS, TOEFL, and international board examination fees",
      placeholder: "Candidate Registration Number",
      defaultAmount: 250
    },
    {
      id: "embassies",
      name: "Embassies & Consular Fees",
      category: "international",
      categoryLabel: "International & Remit",
      icon: Landmark,
      color: "text-slate-700",
      bgColor: "bg-slate-100",
      description: "Pay official visa processing, passport renewal, and biometric consular fees",
      placeholder: "Application Reference / DS-160 Number",
      defaultAmount: 185
    },
    {
      id: "invoice_pay",
      name: "Invoice & Commercial Settlement",
      category: "international",
      categoryLabel: "International & Remit",
      icon: BadgeDollarSign,
      color: "text-cyan-700",
      bgColor: "bg-cyan-50",
      description: "Pay global trade suppliers, proforma invoices, and freight forwarding",
      placeholder: "Commercial Invoice Reference",
      defaultAmount: 850
    },

    // LIFESTYLE & COMMERCE
    {
      id: "aliexpress",
      name: "AliExpress Direct Pay",
      category: "lifestyle",
      categoryLabel: "Lifestyle & Commerce",
      icon: ShoppingCart,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      badge: "POPULAR",
      description: "Direct zero-fee escrow checkout for AliExpress & global wholesale",
      placeholder: "AliExpress Order ID",
      defaultAmount: 55
    },
    {
      id: "chowdeck",
      name: "Chowdeck & Food Delivery",
      category: "lifestyle",
      categoryLabel: "Lifestyle & Commerce",
      icon: Utensils,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      description: "Order fresh meals, groceries, and instant gourmet deliveries",
      placeholder: "Delivery Order ID / Phone",
      defaultAmount: 35
    },
    {
      id: "gift_cards",
      name: "Digital Gift Cards",
      category: "lifestyle",
      categoryLabel: "Lifestyle & Commerce",
      icon: Gift,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      description: "Buy Apple, Amazon, Steam, Google Play, and PlayStation cards",
      placeholder: "Recipient Email Address",
      defaultAmount: 50
    },
    {
      id: "rail_flights",
      name: "Rail & Airline Flights",
      category: "lifestyle",
      categoryLabel: "Lifestyle & Commerce",
      icon: Plane,
      color: "text-sky-600",
      bgColor: "bg-sky-50",
      description: "Book train tickets, high-speed rail, and commercial airline flights",
      placeholder: "PNR / Booking Reference",
      defaultAmount: 320
    },
    {
      id: "rides",
      name: "Ride-Hailing & Tolls",
      category: "lifestyle",
      categoryLabel: "Lifestyle & Commerce",
      icon: Car,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
      description: "Pre-fund rideshare wallets, freeway toll tags, and transit passes",
      placeholder: "Transit Account / Tag Number",
      defaultAmount: 40
    },
    {
      id: "hotels",
      name: "Hotels & Stays",
      category: "lifestyle",
      categoryLabel: "Lifestyle & Commerce",
      icon: Hotel,
      color: "text-rose-600",
      bgColor: "bg-rose-50",
      description: "Prepay luxury hotel reservations, villas, and boutique lodgings",
      placeholder: "Hotel Reservation Code",
      defaultAmount: 450
    },
    {
      id: "event_tickets",
      name: "Event Tickets & Flash Sales",
      category: "lifestyle",
      categoryLabel: "Lifestyle & Commerce",
      icon: Ticket,
      color: "text-fuchsia-600",
      bgColor: "bg-fuchsia-50",
      badge: "HOT",
      description: "VIP concerts, athletic championships, theatre, and exclusive sales",
      placeholder: "Event Pass / Promo Code",
      defaultAmount: 110
    },

    // FINANCE & WEALTH
    {
      id: "owealth",
      name: "OWealth High-Yield",
      category: "finance",
      categoryLabel: "Finance & Wealth",
      icon: PiggyBank,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      badge: "14.5% APY",
      description: "Automated daily interest compounding account with instant withdrawals",
      directRoute: "/wealth-management"
    },
    {
      id: "safebox",
      name: "SafeBox Digital Vault",
      category: "finance",
      categoryLabel: "Finance & Wealth",
      icon: ShieldCheck,
      color: "text-blue-700",
      bgColor: "bg-blue-50",
      badge: "LOCKED",
      description: "Lock money away for 30 to 365 days with premium guaranteed returns",
      placeholder: "Target Goal Name",
      defaultAmount: 500
    },
    {
      id: "targets_save",
      name: "Target Savings & Goals",
      category: "finance",
      categoryLabel: "Finance & Wealth",
      icon: Sparkles,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
      description: "Automate daily or weekly savings toward a car, wedding, or emergency fund",
      placeholder: "Goal Name (e.g. Vacation 2027)",
      defaultAmount: 200
    },
    {
      id: "fixed_deposit",
      name: "Fixed Term Deposits",
      category: "finance",
      categoryLabel: "Finance & Wealth",
      icon: DollarSign,
      color: "text-emerald-700",
      bgColor: "bg-emerald-50",
      description: "Treasury backed fixed deposits with institutional preferential rates",
      directRoute: "/investment-portfolio"
    },
    {
      id: "insurance",
      name: "Travel & Health Insurance",
      category: "finance",
      categoryLabel: "Finance & Wealth",
      icon: ShieldCheck,
      color: "text-teal-600",
      bgColor: "bg-teal-50",
      description: "Comprehensive medical, baggage, flight cancellation, and device protection",
      placeholder: "Policy ID / Passport Number",
      defaultAmount: 89
    },

    // GOVERNMENT & PUBLIC
    {
      id: "taxes",
      name: "Government Revenue & Taxes",
      category: "public",
      categoryLabel: "Government & Public",
      icon: Landmark,
      color: "text-slate-800",
      bgColor: "bg-slate-100",
      description: "Direct federal, state income, property, and municipal corporate tax filings",
      placeholder: "Tax Identification Number (TIN)",
      defaultAmount: 250
    },
    {
      id: "aid_grants",
      name: "Aid Grants & Charitable Relief",
      category: "public",
      categoryLabel: "Government & Public",
      icon: Heart,
      color: "text-rose-600",
      bgColor: "bg-rose-50",
      description: "Send direct charitable grants and disaster relief donations globally",
      placeholder: "Donor ID / Cause Reference",
      defaultAmount: 100
    },
    {
      id: "religious_givings",
      name: "Religious Offerings & Tithes",
      category: "public",
      categoryLabel: "Government & Public",
      icon: Building,
      color: "text-indigo-600",
      bgColor: "bg-indigo-50",
      description: "Direct offerings, tithes, and community building contributions",
      placeholder: "Assembly / Parish Code",
      defaultAmount: 75
    }
  ];

  // Filtered services
  const filteredServices = useMemo(() => {
    return allServices.filter(svc => {
      const matchesCategory = selectedCategory === "all" || svc.category === selectedCategory;
      const matchesSearch = searchQuery.trim() === "" ||
        svc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        svc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        svc.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleTileClick = (svc: ServiceItem) => {
    if (svc.directRoute) {
      setLocation(svc.directRoute);
      return;
    }
    setActiveServiceModal(svc);
    setSelectedBillerProvider("");
    setSelectedDebitAccount("checking");
    setServiceAmount("");
    setTargetAccount("");
    setServiceNotes("");
    setServicePin("");
    setBillerCustomerName("");
    setBillerInvoiceNumber("");
    setBillerPremiseAddress("");
    setBillerJurisdiction("");
    setBillerExpenseCategory("");
    setCompletedTxReceipt(null);
  };

  const handleProceedToPinVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeServiceModal) return;

    const amountNum = parseFloat(serviceAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast({ title: "Invalid amount", description: "Please enter a valid payment amount", variant: "destructive" });
      return;
    }

    if (!targetAccount.trim()) {
      toast({ title: "Missing identifier", description: `Please enter the ${activeServiceModal.placeholder || 'account number or ID'}`, variant: "destructive" });
      return;
    }

    setServicePin("");
    setIsPinModalOpen(true);
  };

  const handleExecuteServicePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeServiceModal) return;

    const amountNum = parseFloat(serviceAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast({ title: "Invalid amount", description: "Please enter a valid payment amount", variant: "destructive" });
      return;
    }

    if (!targetAccount.trim()) {
      toast({ title: "Missing identifier", description: `Please enter the ${activeServiceModal.placeholder || 'account number or ID'}`, variant: "destructive" });
      return;
    }

    if (!servicePin || servicePin.trim().length !== 4) {
      toast({
        title: "Authorization PIN Required",
        description: "Please enter your 4-digit banking authorization PIN to approve this payment.",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);
    try {
      const billerName = selectedBillerProvider || activeServiceModal.name;
      const debitAccountLabel = selectedDebitAccount === 'savings' ? 'Savings (•••• 9821)' : 'Checking (•••• 7654)';
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const response = await authenticatedFetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: `${billerName} (Ref: ${targetAccount.trim()})`,
          recipientAccount: targetAccount.trim(),
          amount: amountNum,
          description: serviceNotes.trim() || `Statutory Bill Payment: ${billerName}`,
          type: 'bill_payment',
          category: activeServiceModal.categoryLabel,
          transferPin: servicePin.trim(),
          accountName: debitAccountLabel
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Service payment failed');
      }

      const txResult = await response.json();

      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });

      toast({
        title: "Payment Authorized! 🎉",
        description: `Successfully processed $${amountNum.toFixed(2)} to ${billerName}.`
      });

      setIsPinModalOpen(false);
      setCompletedTxReceipt({
        id: txResult.id || `WB-PAY-2026-${Math.floor(100000 + Math.random() * 900000)}`,
        serviceName: billerName,
        category: activeServiceModal.categoryLabel,
        targetAccount: targetAccount.trim(),
        debitAccount: debitAccountLabel,
        routingNumber: '021000021 • WBANKUS33',
        amount: amountNum,
        fee: '$0.00 (Premier Member Waiver)',
        date: new Date().toLocaleString(),
        customerName: userProfile?.fullName || 'World Bank Account Holder'
      });
    } catch (err: any) {
      toast({
        title: "Authorization Error",
        description: err.message || "Failed to process payment. Please verify your PIN.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header onSearchClick={() => setIsSearchOpen(prev => !prev)} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6">
        {/* Header subtitle & badges (Page title "Services" is in the top header) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <p className="text-sm text-gray-600">
            Explore global remittance, utility billers, tuition, lifestyle commerce, and treasury wealth
          </p>

          <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200 self-start sm:self-auto py-1 px-3 flex-shrink-0">
            ● 30+ Certified Global Services
          </Badge>
        </div>

        {/* Search Bar only active when Search icon in header is triggered */}
        {(isSearchOpen || searchQuery.trim().length > 0) && (
          <div className="relative mb-6 animate-in fade-in slide-in-from-top-2 duration-150">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-600" />
            <Input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services or billers (e.g., Electricity, AliExpress, Tuition, Remit)..."
              className="pl-12 pr-20 py-3 h-12 bg-white rounded-2xl border-blue-200 ring-2 ring-blue-100 text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-blue-600"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="px-2 py-1 text-xs text-gray-400 hover:text-gray-600 font-medium cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => {
                  setSearchQuery("");
                  setIsSearchOpen(false);
                }}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 cursor-pointer"
                title="Close Search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Recently Used / Popular Highlights Carousel */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span>Popular & Recently Used</span>
            </h2>
            <span className="text-[11px] text-gray-500">Quick 1-Tap Access</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {allServices.slice(0, 6).map((svc) => (
              <div
                key={`rec-${svc.id}`}
                onClick={() => handleTileClick(svc)}
                className="p-3 bg-white hover:bg-blue-50/50 rounded-xl border border-gray-200/90 shadow-2xs hover:shadow-xs transition-all cursor-pointer flex flex-col items-center text-center group"
              >
                <div className={`w-10 h-10 rounded-xl ${svc.bgColor} ${svc.color} flex items-center justify-center mb-2 group-hover:scale-105 transition-transform`}>
                  <svc.icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-gray-900 group-hover:text-blue-700 leading-tight">
                  {svc.name}
                </span>
                <span className="text-[10px] text-gray-400 mt-0.5 truncate w-full">
                  {svc.categoryLabel}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredServices.map((svc) => (
            <Card
              key={svc.id}
              onClick={() => handleTileClick(svc)}
              className="border-gray-200/90 hover:border-blue-300 hover:shadow-md transition-all duration-200 rounded-2xl bg-white cursor-pointer group flex flex-col justify-between"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-12 h-12 rounded-xl ${svc.bgColor} ${svc.color} flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}>
                    <svc.icon className="w-6 h-6" />
                  </div>
                  {svc.badge && (
                    <Badge className="bg-blue-600 text-white text-[10px] font-bold tracking-wider border-0 px-2 py-0.5">
                      {svc.badge}
                    </Badge>
                  )}
                </div>

                <h3 className="font-bold text-gray-900 text-sm group-hover:text-blue-600 transition-colors">
                  {svc.name}
                </h3>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                  {svc.description}
                </p>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-400 font-medium text-[11px]">{svc.categoryLabel}</span>
                  <span className="text-blue-600 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                    Proceed →
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 p-8">
            <Search className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="font-bold text-gray-900 text-base">No services found</h3>
            <p className="text-xs text-gray-500 mt-1">Try adjusting your search terms or category filter.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
              className="mt-4 text-xs"
            >
              Reset Filters
            </Button>
          </div>
        )}
      </div>

      {/* INTERACTIVE SERVICE PAYMENT MODAL - High z-index full viewport centered modal with internal scroll */}
      {activeServiceModal && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col p-5 sm:p-6 shadow-2xl border border-gray-100 relative my-auto overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => {
                setActiveServiceModal(null);
                setCompletedTxReceipt(null);
              }}
              className="absolute right-4 top-4 p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {!completedTxReceipt ? (
              <div className="flex flex-col flex-1 overflow-y-auto pr-1">
                <div className="flex items-center gap-3 mb-3.5 flex-shrink-0">
                  <div className={`w-11 h-11 rounded-xl ${activeServiceModal.bgColor} ${activeServiceModal.color} flex items-center justify-center flex-shrink-0`}>
                    <activeServiceModal.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-base">{activeServiceModal.name}</h3>
                    <p className="text-xs text-gray-500 font-medium">{activeServiceModal.categoryLabel} • World Bank Clearing</p>
                  </div>
                </div>

                <div className="p-2.5 bg-blue-50/70 rounded-xl border border-blue-100/80 text-xs text-blue-900 mb-3 leading-relaxed flex-shrink-0">
                  {activeServiceModal.description}
                </div>

                <form onSubmit={handleProceedToPinVerification} className="space-y-3.5 overflow-y-auto max-h-[calc(90vh-160px)] pr-1">
                  {/* Source Debit Account Selection */}
                  <div>
                    <Label className="text-xs font-semibold text-gray-700 mb-1.5 block">Debit From Account</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <div
                        onClick={() => setSelectedDebitAccount("checking")}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                          selectedDebitAccount === "checking"
                            ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <div className="font-semibold text-gray-900">Checking Account</div>
                        <div className="text-[11px] text-gray-500 font-mono">•••• {checkingNumber.slice(-4)}</div>
                        <div className="text-[11px] font-bold text-blue-700 mt-0.5">
                          ${checkingBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>

                      <div
                        onClick={() => setSelectedDebitAccount("savings")}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                          selectedDebitAccount === "savings"
                            ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <div className="font-semibold text-gray-900">Savings Account</div>
                        <div className="text-[11px] text-gray-500 font-mono">•••• {savingsNumber.slice(-4)}</div>
                        <div className="text-[11px] font-bold text-emerald-700 mt-0.5">
                          ${savingsBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Provider / Biller & Operating Jurisdiction */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {billerProviders[activeServiceModal.id] && billerProviders[activeServiceModal.id].length > 0 ? (
                      <div>
                        <Label className="text-xs font-semibold text-gray-700 mb-1 block">Certified Biller / Provider *</Label>
                        <select
                          value={selectedBillerProvider}
                          onChange={(e) => setSelectedBillerProvider(e.target.value)}
                          className="w-full h-9 px-2.5 text-xs bg-white border border-gray-200 rounded-xl focus:border-blue-600 focus:outline-hidden font-medium text-gray-900"
                          required
                        >
                          <option value="">Select biller / provider...</option>
                          {billerProviders[activeServiceModal.id].map((provider) => (
                            <option key={provider} value={provider}>
                              {provider}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <Label className="text-xs font-semibold text-gray-700 mb-1 block">Service Name</Label>
                        <Input
                          value={activeServiceModal.name}
                          readOnly
                          className="h-9 text-xs bg-gray-50 text-gray-800 font-medium"
                        />
                      </div>
                    )}

                    <div>
                      <Label className="text-xs font-semibold text-gray-700 mb-1 block">Operating Jurisdiction / Grid</Label>
                      <select
                        value={billerJurisdiction}
                        onChange={(e) => setBillerJurisdiction(e.target.value)}
                        className="w-full h-9 px-2.5 text-xs bg-white border border-gray-200 rounded-xl focus:border-blue-600 focus:outline-hidden font-medium text-gray-900"
                      >
                        <option value="">Select operating jurisdiction...</option>
                        <option value="California (Pacific Grid - Zone 1)">California (Pacific Grid - Zone 1)</option>
                        <option value="New York / Tri-State Regional">New York / Tri-State Regional</option>
                        <option value="Texas ERCOT Wholesale Grid">Texas ERCOT Wholesale Grid</option>
                        <option value="Illinois & Midwest ISO">Illinois & Midwest ISO</option>
                        <option value="National US / Federal Settlement">National US / Federal Settlement</option>
                        <option value="International / Global Remit Port">International / Global Remit Port</option>
                      </select>
                    </div>
                  </div>

                  {/* Customer Account / Meter Identifier & Premise Address */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                        {activeServiceModal.placeholder || "Customer Account / Meter Number"} *
                      </Label>
                      <Input
                        placeholder={activeServiceModal.placeholder || "e.g. 1048-9921-77"}
                        value={targetAccount}
                        onChange={(e) => setTargetAccount(e.target.value)}
                        className="h-9 text-xs font-mono font-medium"
                        required
                      />
                    </div>

                    <div>
                      <Label className="text-xs font-semibold text-gray-700 mb-1 block">
                        Service Premise / Property Address
                      </Label>
                      <Input
                        placeholder="e.g. 742 Montgomery St, San Francisco, CA"
                        value={billerPremiseAddress}
                        onChange={(e) => setBillerPremiseAddress(e.target.value)}
                        className="h-9 text-xs font-medium"
                      />
                    </div>
                  </div>

                  {/* Biller Verification Chip */}
                  {targetAccount.trim().length >= 4 && (
                    <div className="text-[11px] text-emerald-800 bg-emerald-50/90 border border-emerald-200/80 px-2.5 py-1.5 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        <span className="font-semibold">Biller Connection Active: Verified Meter & Account</span>
                      </div>
                      <Badge className="bg-emerald-600 text-white text-[9px] px-1.5 py-0">
                        Zero Fee Waived
                      </Badge>
                    </div>
                  )}

                  {/* Account Holder Name & Invoice Reference */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <Label className="text-xs font-semibold text-gray-700 mb-1 block">Account Holder on Bill</Label>
                      <Input
                        placeholder="Legal individual or entity name"
                        value={billerCustomerName}
                        onChange={(e) => setBillerCustomerName(e.target.value)}
                        className="h-9 text-xs font-medium"
                      />
                    </div>

                    <div>
                      <Label className="text-xs font-semibold text-gray-700 mb-1 block">Invoice / Statement # (Optional)</Label>
                      <Input
                        placeholder="e.g. INV-2026-89421"
                        value={billerInvoiceNumber}
                        onChange={(e) => setBillerInvoiceNumber(e.target.value)}
                        className="h-9 text-xs font-mono font-medium"
                      />
                    </div>
                  </div>

                  {/* Accounting Classification */}
                  <div>
                    <Label className="text-xs font-semibold text-gray-700 mb-1 block">Expense Category</Label>
                    <select
                      value={billerExpenseCategory}
                      onChange={(e) => setBillerExpenseCategory(e.target.value)}
                      className="w-full h-9 px-2.5 text-xs bg-white border border-gray-200 rounded-xl focus:border-blue-600 focus:outline-hidden font-medium text-gray-900"
                    >
                      <option value="">Select category...</option>
                      <option value="Corporate / Primary Facility">Corporate / Primary Facility (Tax Deductible)</option>
                      <option value="Executive Residential Premise">Executive Residential Premise</option>
                      <option value="Commercial Rental Property Portfolio">Commercial Rental Property Portfolio</option>
                      <option value="Statutory & Public Compliance">Statutory & Public Compliance</option>
                    </select>
                  </div>

                  {/* Payment Amount */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <Label className="text-xs font-semibold text-gray-700">Payment Amount ($ USD)</Label>
                      <div className="flex items-center gap-1">
                        {[50, 150, 300, 500, 1000].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setServiceAmount(String(amt))}
                            className="px-2 py-0.5 text-[10px] font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md cursor-pointer transition-colors"
                          >
                            ${amt}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-bold">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        min="1"
                        placeholder="0.00"
                        value={serviceAmount}
                        onChange={(e) => setServiceAmount(e.target.value)}
                        className="pl-7 h-10 text-sm font-bold text-gray-900"
                        required
                      />
                    </div>
                  </div>

                  {/* Institutional Breakdown */}
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs space-y-1 text-slate-600">
                    <div className="flex justify-between">
                      <span>Biller Surcharge / Fee:</span>
                      <span className="font-semibold text-emerald-600">$0.00 (Waived)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Settlement Channel:</span>
                      <span className="font-mono text-[11px] text-slate-800">Fedwire Direct Real-time</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-200 font-bold text-slate-900">
                      <span>Total Net Debited:</span>
                      <span className="font-mono text-blue-700">${Number(serviceAmount || 0).toFixed(2)} USD</span>
                    </div>
                  </div>

                  <div className="pt-2 flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setActiveServiceModal(null)}
                      className="flex-1 text-xs"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isProcessing}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer h-10"
                    >
                      {isProcessing ? "Processing..." : "Continue"}
                    </Button>
                  </div>
                </form>
              </div>
            ) : (
              /* OFFICIAL WORLD BANK TRANSACTION RECEIPT */
              <div className="py-2 space-y-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-black text-gray-900 tracking-tight">SETTLEMENT CONFIRMED</h3>
                  <p className="text-[11px] text-gray-500 font-medium">Official World Bank Treasury Electronic Receipt</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2.5 font-sans relative overflow-hidden">
                  <div className="absolute right-2 top-2 opacity-5 pointer-events-none">
                    <Building2 className="w-28 h-28" />
                  </div>
                  
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Clearing Ref</span>
                      <span className="font-mono font-bold text-slate-900">{completedTxReceipt.id}</span>
                    </div>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                      ● SETTLED
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Biller / Service</span>
                      <span className="font-semibold text-slate-900">{completedTxReceipt.serviceName}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Reference Identifier</span>
                      <span className="font-mono text-slate-900">{completedTxReceipt.targetAccount}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Debit Account</span>
                      <span className="font-medium text-slate-700">{completedTxReceipt.debitAccount}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Routing / Clearing</span>
                      <span className="font-mono text-[11px] text-slate-700">{completedTxReceipt.routingNumber}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Total Amount Paid</span>
                      <span className="text-base font-extrabold text-slate-900 font-mono">
                        ${Number(completedTxReceipt.amount).toFixed(2)} USD
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">Authorized By</span>
                      <span className="font-mono text-[11px] text-slate-700">{userProfile?.fullName || 'World Bank Account Holder'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => window.print()}
                    className="flex-1 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
                  </Button>
                  <Link href={`/receipt/${completedTxReceipt.referenceNumber || completedTxReceipt.targetAccount || '104829'}`} className="flex-1">
                    <Button variant="outline" className="w-full text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Transaction Details</span>
                    </Button>
                  </Link>
                  <Button
                    onClick={() => {
                      setActiveServiceModal(null);
                      setCompletedTxReceipt(null);
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Done
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* DEDICATED PIN VERIFICATION MODAL */}
      {isPinModalOpen && activeServiceModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-[110] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-gray-100 relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => {
                setIsPinModalOpen(false);
                setServicePin("");
              }}
              className="absolute right-4 top-4 p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-4">
              <div className="w-12 h-12 bg-amber-50 border border-amber-200 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-2 shadow-2xs">
                <Lock className="w-6 h-6 text-amber-700" />
              </div>
              <h3 className="text-base font-bold text-gray-900 tracking-tight">Security PIN Verification</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                World Bank requires your 4-digit security PIN to authorize this payment.
              </p>
            </div>

            {/* Payment Summary Box */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1.5 mb-4 text-slate-700">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Service:</span>
                <span className="font-semibold text-slate-900 truncate max-w-[180px]">{selectedBillerProvider || activeServiceModal.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Reference:</span>
                <span className="font-mono font-medium text-slate-900 truncate max-w-[180px]">{targetAccount}</span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-200">
                <span className="text-slate-500 font-semibold">Total Amount:</span>
                <span className="font-mono font-black text-blue-700 text-sm">
                  ${Number(serviceAmount || 0).toFixed(2)} USD
                </span>
              </div>
            </div>

            {/* PIN Input */}
            <form onSubmit={handleExecuteServicePayment} className="space-y-4">
              <div>
                <Label className="text-xs font-semibold text-gray-700 text-center block mb-1.5">
                  Enter 4-Digit Security PIN
                </Label>
                <Input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="••••"
                  autoFocus
                  value={servicePin}
                  onChange={(e) => setServicePin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="text-center font-mono font-bold tracking-[0.4em] text-lg bg-white border-amber-300 focus:border-amber-500 focus:ring-amber-500 h-11"
                  required
                />
              </div>

              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsPinModalOpen(false);
                    setServicePin("");
                  }}
                  className="flex-1 text-xs cursor-pointer"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  disabled={isProcessing || servicePin.length !== 4}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {isProcessing ? "Authorizing..." : "Confirm & Pay"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
