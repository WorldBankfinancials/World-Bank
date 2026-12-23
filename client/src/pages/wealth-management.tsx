import { useState } from "react";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { 
  TrendingUp, 
  ShieldCheck, 
  Award, 
  PieChart, 
  Calendar, 
  Phone, 
  Mail, 
  Building2, 
  ArrowUpRight, 
  Download, 
  DollarSign, 
  Lock, 
  CheckCircle2, 
  Clock, 
  FileText, 
  HelpCircle,
  Sparkles,
  ArrowRight,
  Landmark,
  Layers,
  ChevronRight,
  Briefcase,
  Globe2
} from "lucide-react";

export default function WealthManagement() {
  const { t } = useLanguage();
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("portfolio_review");
  const [preferredDate, setPreferredDate] = useState("");
  const [consultationNotes, setConsultationNotes] = useState("");
  const [isBookingSuccess, setIsBookingSuccess] = useState(false);
  const [bookingToken, setBookingToken] = useState("");

  const handleBookConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    const token = `WM-${Math.floor(100000 + Math.random() * 900000)}`;
    setBookingToken(token);
    setIsBookingSuccess(true);
    toast({
      title: "Advisory Session Requested",
      description: `Reference ${token} dispatched to your private wealth advisor.`,
    });
  };

  const assetAllocations = [
    { name: "Sovereign & Fixed Income", share: "38%", amount: "$8,954,500.00", returnRate: "+6.8% p.a.", risk: "Low (AAA)", color: "bg-blue-600" },
    { name: "Global Quantitative Equities", share: "32%", amount: "$7,540,639.00", returnRate: "+18.4% YTD", risk: "Moderate", color: "bg-indigo-600" },
    { name: "Private Equity & Direct Assets", share: "18%", amount: "$4,241,609.00", returnRate: "+14.2% IRR", risk: "Long Horizon", color: "bg-purple-600" },
    { name: "Alternative Reserves & Bullion", share: "8%", amount: "$1,885,159.00", returnRate: "+12.1% YTD", risk: "Hedge", color: "bg-amber-500" },
    { name: "Liquid Cash & Reverse Repo", share: "4%", amount: "$942,590.00", returnRate: "+5.25% APY", risk: "Risk-Free", color: "bg-emerald-500" }
  ];

  const advisoryPillars = [
    {
      title: "Discretionary Portfolio Management",
      desc: "Tailored mandates managed by senior quantitative strategists with daily algorithmic rebalancing and tax-loss harvesting.",
      icon: TrendingUp,
      tag: "Active Mandate"
    },
    {
      title: "Cross-Border Trust & Dynasty Planning",
      desc: "Multi-jurisdictional family office architecture, Swiss/Liechtenstein sovereign vaults, and asset-shielding trust vehicles.",
      icon: Landmark,
      tag: "Statutory Shield"
    },
    {
      title: "Lombard Liquidity & Private Credit",
      desc: "Credit facilities up to 75% LTV against marketable securities at SOFR + 0.85% with zero liquidation penalties.",
      icon: DollarSign,
      tag: "Immediate Facility"
    },
    {
      title: "Alternative & Venture Direct Placements",
      desc: "Exclusive co-investment opportunities alongside sovereign wealth funds in AI infrastructure, clean energy, and pre-IPO unicorns.",
      icon: Layers,
      tag: "Tier 3 Access"
    }
  ];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-gray-50 pb-28">
      <Header title="Wealth Management" onBack={() => setLocation('/me')} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-16 space-y-6">
        {/* Executive Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white p-6 sm:p-8 shadow-xl border border-slate-800">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-amber-400/20 text-amber-300 border-amber-400/30 text-xs px-2.5 py-0.5 font-semibold">
                  <Award className="w-3.5 h-3.5 mr-1" />
                  Tier 3 Institutional Private Client
                </Badge>
                <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-400/30 text-xs px-2.5 py-0.5 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                  Fiduciary Protected
                </Badge>
              </div>
              <div className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Private Wealth & Sovereign Advisory
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Dedicated institutional asset management, liquidity structuring, and multigenerational preservation tailored for {userProfile?.fullName || 'World Bank Client'}.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 flex-shrink-0">
              <Button 
                onClick={() => {
                  setIsBookingSuccess(false);
                  setIsConsultationModalOpen(true);
                }}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule a Session</span>
              </Button>
              <Link href="/investment-portfolio">
                <Button 
                  variant="outline"
                  className="w-full bg-white/10 hover:bg-white/20 border-white/20 text-white font-medium rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>View Trading Portfolio</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Wealth KPI Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-4">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Total Wealth AUM</span>
            <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1 font-mono">
              $23,564,497.00
            </div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-semibold mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+$3,042,100.00 YTD (+14.82%)</span>
            </div>
          </Card>

          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-4">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Annualized Cash Yield</span>
            <div className="text-xl sm:text-2xl font-black text-blue-700 mt-1 font-mono">
              6.45%
            </div>
            <div className="text-[11px] text-gray-500 mt-1">
              Federal Reserve repo & sovereign coupons
            </div>
          </Card>

          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-4">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Available Lombard Line</span>
            <div className="text-xl sm:text-2xl font-black text-indigo-700 mt-1 font-mono">
              $16,495,147.00
            </div>
            <div className="text-[11px] text-gray-500 mt-1">
              70% borrowing power @ SOFR + 0.85%
            </div>
          </Card>

          <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-4">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Risk Governance</span>
            <div className="text-xl sm:text-2xl font-black text-emerald-700 mt-1">
              Tier 3 Balanced
            </div>
            <div className="text-[11px] text-gray-500 mt-1">
              Max drawdown limit &lt; 4.2%
            </div>
          </Card>
        </div>

        {/* Strategic Asset Allocation Section */}
        <Card className="border-gray-200/90 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="border-b border-gray-100 bg-gray-50/50 py-4 px-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-blue-600" />
                  <span>Strategic Asset Allocation Mandate</span>
                </CardTitle>
                <CardDescription className="text-xs text-gray-500">
                  Global multimanager allocation across sovereign fixed income, equities, and private liquidity
                </CardDescription>
              </div>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs w-fit">
                Q4 Rebalanced
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            {/* Visual allocation bar */}
            <div className="h-3 w-full rounded-full overflow-hidden flex bg-gray-100 shadow-inner">
              <div style={{ width: '38%' }} className="bg-blue-600" title="Fixed Income (38%)" />
              <div style={{ width: '32%' }} className="bg-indigo-600" title="Equities (32%)" />
              <div style={{ width: '18%' }} className="bg-purple-600" title="Private Equity (18%)" />
              <div style={{ width: '8%' }} className="bg-amber-500" title="Gold & Bullion (8%)" />
              <div style={{ width: '4%' }} className="bg-emerald-500" title="Liquid Cash (4%)" />
            </div>

            {/* Asset Allocation breakdown list */}
            <div className="divide-y divide-gray-100 pt-2">
              {assetAllocations.map((asset) => (
                <div key={asset.name} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-3 h-3 rounded-full ${asset.color} flex-shrink-0`} />
                    <div>
                      <div className="font-semibold text-gray-900 truncate">{asset.name}</div>
                      <div className="text-[11px] text-gray-500">Target Risk: {asset.risk}</div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 space-y-0.5">
                    <div className="font-mono font-bold text-gray-900">{asset.amount} ({asset.share})</div>
                    <div className="text-[11px] font-bold text-emerald-600 font-mono">{asset.returnRate}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Dedicated Private Wealth Advisor Profile */}
        <Card className="border-blue-100 shadow-2xs bg-gradient-to-br from-blue-50/50 via-white to-indigo-50/40 rounded-2xl overflow-hidden p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-800 text-white flex items-center justify-center font-bold text-xl sm:text-2xl shadow-md flex-shrink-0">
                EV
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-bold text-slate-900">
                    Dame Eleanor Vance, CFA
                  </h3>
                  <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-[10px]">
                    Managing Director
                  </Badge>
                </div>
                <p className="text-xs text-slate-600">
                  Global Head of Sovereign & Ultra-High-Net-Worth Advisory • Geneva & New York Desk
                </p>
                <div className="flex items-center gap-3 text-xs text-slate-500 pt-1 flex-wrap">
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Phone className="w-3.5 h-3.5 text-blue-600" />
                    +1 (800) 892-0199 (Direct VIP Line)
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Mail className="w-3.5 h-3.5 text-blue-600" />
                    e.vance@institutional.worldbank.com
                  </span>
                </div>
              </div>
            </div>

            <div className="flex sm:flex-row md:flex-col gap-2 flex-shrink-0">
              <Button
                onClick={() => {
                  setIsBookingSuccess(false);
                  setIsConsultationModalOpen(true);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold px-5 py-2.5 cursor-pointer shadow-xs flex items-center justify-center gap-2 w-full"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule a Session</span>
              </Button>
            </div>
          </div>
        </Card>

        {/* Wealth Advisory Capabilities Grid */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-3">Institutional Wealth Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {advisoryPillars.map((pillar) => (
              <Card key={pillar.title} className="border-gray-200/90 shadow-2xs bg-white rounded-2xl p-5 hover:border-blue-300 transition-colors group">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                    <pillar.icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {pillar.title}
                      </h4>
                      <Badge variant="outline" className="text-[10px] bg-slate-50 text-slate-700 border-slate-200">
                        {pillar.tag}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Advisory Consultation Booking Modal - Compact and strictly bounded to viewport */}
      {isConsultationModalOpen && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center z-[100] p-3 sm:p-4 overflow-y-auto">
          <Card className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden my-auto max-h-[82vh] flex flex-col">
            <CardHeader className="bg-gradient-to-r from-slate-900 to-blue-950 text-white p-4 flex-shrink-0">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <CardTitle className="text-sm sm:text-base font-bold text-white">Schedule a Session</CardTitle>
                </div>
                <button
                  type="button"
                  onClick={() => setIsConsultationModalOpen(false)}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-300 hover:text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  ✕
                </button>
              </div>
              <CardDescription className="text-[11px] text-slate-300 mt-0.5">
                Direct advisory session with Dame Eleanor Vance, CFA
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 overflow-y-auto max-h-[calc(82vh-90px)]">
              {isBookingSuccess ? (
                <div className="text-center py-5 space-y-3">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-gray-900">Session Confirmed</h3>
                    <p className="text-xs text-gray-600 max-w-xs mx-auto">
                      Your consultation docket has been placed on the managing director's private schedule.
                    </p>
                  </div>
                  <div className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs text-gray-800">
                    Booking Reference: <span className="font-bold text-blue-600">{bookingToken}</span>
                  </div>
                  <Button
                    onClick={() => setIsConsultationModalOpen(false)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2 font-semibold text-xs"
                  >
                    Done
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleBookConsultation} className="space-y-3 text-xs">
                  <div>
                    <Label className="text-xs font-semibold text-gray-700 mb-1 block">Consultation Topic</Label>
                    <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                      <SelectTrigger className="w-full h-9 text-xs">
                        <SelectValue placeholder="Select topic" />
                      </SelectTrigger>
                      <SelectContent className="z-[120]">
                        <SelectItem value="portfolio_review">Annual Portfolio & Risk Review</SelectItem>
                        <SelectItem value="lombard_credit">Lombard Credit Facility Expansion</SelectItem>
                        <SelectItem value="trust_structuring">Cross-Border Trust & Dynasty Planning</SelectItem>
                        <SelectItem value="direct_alternatives">Private Equity & Venture Co-Investment</SelectItem>
                        <SelectItem value="tax_optimization">International Tax & Liquidity Strategy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-gray-700 mb-1 block">Preferred Date & Window</Label>
                    <Input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="text-xs h-9"
                      required
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-gray-700 mb-1 block">Advisory Brief / Notes</Label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Allocation rebalancing for Q1 or treasury schedule..."
                      value={consultationNotes}
                      onChange={(e) => setConsultationNotes(e.target.value)}
                      className="w-full p-2 text-xs border border-gray-200 rounded-xl focus:border-blue-600 focus:outline-hidden"
                    />
                  </div>

                  <div className="p-2.5 bg-blue-50/70 border border-blue-100 rounded-xl text-[11px] text-blue-800 space-y-0.5">
                    <div className="font-semibold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                      <span>Fiduciary Confidentiality</span>
                    </div>
                    <p className="text-blue-700/80 text-[10.5px]">
                      Encrypted voice terminal or in-person at Zurich / New York private client salon.
                    </p>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsConsultationModalOpen(false)}
                      className="flex-1 rounded-xl h-9 text-xs"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl h-9 text-xs"
                    >
                      Confirm Session
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
