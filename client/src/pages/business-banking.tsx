import type { User } from "@shared/schema";
import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Building2, 
  Users, 
  Globe, 
  CreditCard, 
  TrendingUp, 
  Shield, 
  Calculator,
  ArrowRightLeft,
  FileText,
  Briefcase,
  Zap,
  CheckCircle2,
  Star,
  DollarSign,
  Phone,
  ArrowLeft,
  ChevronRight
} from "lucide-react";
import { useState } from "react";
import AccountDetailsDialog, { AccountDetail } from "@/components/AccountDetailsDialog";

export default function BusinessBanking() {
  const { t } = useLanguage();
  const [selectedAccount, setSelectedAccount] = useState<AccountDetail | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data: user, isLoading } = useQuery<User | any>({
    queryKey: ['/api/user'],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600 text-sm font-medium">{t('loading')}</div>
      </div>
    );
  }

  const businessServices = [
    {
      icon: Building2,
      title: t('business_accounts'),
      description: t('tailored_accounts'),
      features: [t('multi_currency_accounts'), t('bulk_payments'), t('api_integration'), t('dedicated_manager')],
      pricing: t('starting_25_month')
    },
    {
      icon: CreditCard,
      title: t('corporate_cards'),
      description: t('expense_management'),
      features: [t('employee_cards'), t('expense_tracking'), t('spending_controls'), t('rewards_program')],
      pricing: t('no_annual_fee')
    },
    {
      icon: ArrowRightLeft,
      title: t('trade_finance_title'),
      description: t('international_trade_financing'),
      features: [t('letters_of_credit'), t('documentary_collections'), t('trade_guarantees'), t('supply_chain')],
      pricing: t('competitive_rates')
    },
    {
      icon: Calculator,
      title: t('treasury_services_title'),
      description: t('cash_management_desc'),
      features: [t('cash_pooling'), t('sweep_accounts'), t('fx_services'), t('investment_management')],
      pricing: t('custom_pricing')
    }
  ];

  const industryExpertise = [
    { name: t('industry_technology'), icon: "💻", description: t('technology_desc') },
    { name: t('industry_healthcare'), icon: "🏥", description: t('healthcare_desc') },
    { name: t('industry_manufacturing'), icon: "🏭", description: t('manufacturing_desc') },
    { name: t('industry_real_estate'), icon: "🏢", description: t('real_estate_desc') },
    { name: t('industry_energy'), icon: "⚡", description: t('energy_desc') },
    { name: t('industry_retail'), icon: "🛍️", description: t('retail_desc') }
  ];

  const globalCapabilities = [
    { metric: "50+", label: t('countries_served'), icon: Globe },
    { metric: "25", label: t('currencies_supported'), icon: DollarSign },
    { metric: "10,000+", label: t('corporate_clients_label'), icon: Users },
    { metric: "$2.5T", label: t('assets_under_mgmt_label'), icon: TrendingUp }
  ];

  const handleOpenService = (service: any, index: number) => {
    setSelectedAccount({
      id: `business-service-${index}`,
      type: service.title,
      title: service.title,
      number: index === 0 ? '****8942' : index === 1 ? '****4920' : '****1092',
      fullNumber: index === 0 ? '984389421104' : index === 1 ? '4532890049201145' : '984310924401',
      routingNumber: '021000021',
      swift: 'WBLDUS33XXX',
      balance: index === 0 ? (Number(user?.balance) || 850000.00) : 500000.00,
      currency: 'USD',
      pricing: service.pricing,
      description: service.description,
      features: service.features,
      icon: service.icon
    });
    setDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <Header user={user} />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
        {/* Subtitle & Actions (Page title "Business" and back button are in the top header) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-xs sm:text-sm text-gray-500">
            {t('comprehensive_solutions')}
          </p>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl h-9 px-3.5 shadow-2xs">
              <Briefcase className="w-3.5 h-3.5 mr-1.5" />
              {t('get_started')}
            </Button>
            <Button size="sm" variant="outline" className="text-xs font-medium rounded-xl h-9 px-3 bg-white border-gray-200 hover:bg-gray-50">
              <Users className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
              {t('contact_specialist')}
            </Button>
          </div>
        </div>

        {/* Global Capabilities 4-Grid Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {globalCapabilities.map((item, index) => (
            <Card key={`item-${index}`} className="border-gray-200 shadow-2xs bg-white rounded-xl">
              <CardContent className="p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-gray-500 uppercase tracking-wider">{item.label}</p>
                  <p className="text-lg sm:text-xl font-black text-gray-900 mt-0.5">{item.metric}</p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 flex-shrink-0">
                  <item.icon className="w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Business Services Grid */}
        <Card className="border-gray-200 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm sm:text-base font-bold text-gray-900">
                  Corporate Banking Services
                </CardTitle>
                <p className="text-xs text-gray-500 mt-0.5">Enterprise accounts, credit facilities, and cross-border settlement</p>
              </div>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[11px] font-bold">
                Commercial Tier
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {businessServices.map((service, index) => (
                <div 
                  key={`service-${index}`} 
                  onClick={() => handleOpenService(service, index)}
                  className="p-4 rounded-xl border border-gray-200/90 hover:border-blue-300 hover:shadow-xs active:scale-[0.99] transition-all bg-white cursor-pointer group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors flex-shrink-0 shadow-2xs">
                          <service.icon className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-gray-900 group-hover:text-blue-600 transition-colors">
                            {service.title}
                          </h3>
                          <Badge variant="outline" className="text-[10px] py-0 px-1.5 text-gray-600 border-gray-200 mt-0.5">
                            {service.pricing}
                          </Badge>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                    </div>

                    <p className="text-xs text-gray-600 mb-3 leading-relaxed">
                      {service.description}
                    </p>

                    <div className="space-y-1.5 mb-3">
                      {service.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center space-x-1.5 text-xs text-gray-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span className="text-[11px] truncate">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button 
                    variant="outline" 
                    size="sm"
                    className="w-full text-xs h-8 group-hover:bg-blue-50 group-hover:text-blue-700 group-hover:border-blue-200 transition-colors cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenService(service, index);
                    }}
                  >
                    {t('learn_more')}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Industry Expertise Grid */}
        <Card className="border-gray-200 shadow-2xs bg-white rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-gray-100 bg-gray-50/50">
            <CardTitle className="text-sm sm:text-base font-bold text-gray-900">
              Sector & Industry Solutions
            </CardTitle>
            <p className="text-xs text-gray-500 mt-0.5">Specialized treasury frameworks designed for high-growth sectors</p>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {industryExpertise.map((industry, index) => (
                <div 
                  key={`industry-${index}`} 
                  className="p-3 bg-gray-50/70 hover:bg-white rounded-xl border border-gray-200/80 hover:border-blue-300 hover:shadow-2xs transition-all text-center cursor-pointer"
                >
                  <div className="text-2xl mb-1">{industry.icon}</div>
                  <div className="font-bold text-xs text-gray-900 truncate mb-0.5">{industry.name}</div>
                  <div className="text-[10px] text-gray-500 line-clamp-2 leading-tight">{industry.description}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Digital Solutions Institutional Banner */}
        <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-950 text-white rounded-2xl overflow-hidden">
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="space-y-2 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 text-[10px] font-bold">
                  <Zap className="w-3 h-3 text-blue-300" />
                  <span>Real-Time Corporate Gateway</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight">Institutional Digital Banking</h2>
                <p className="text-xs sm:text-sm text-blue-100/80 max-w-xl leading-relaxed">
                  Automate payroll, programmatic treasury sweeps, and real-time Fedwire/SWIFT settlement with bank-grade security.
                </p>
                <div className="flex items-center gap-3 pt-1 justify-center sm:justify-start flex-wrap text-xs text-blue-200 font-medium">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-blue-300" /> 256-Bit TLS
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-blue-300" /> 50+ Countries
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-blue-300" /> 99.9% Uptime
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center sm:items-end gap-2 flex-shrink-0">
                <Button className="bg-white hover:bg-gray-100 text-blue-950 font-bold text-xs rounded-xl h-9 px-4 shadow-md cursor-pointer">
                  Launch Enterprise Portal
                </Button>
                <span className="text-[11px] text-blue-200/80">API Documentation Available</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Consultation Card */}
        <Card className="border-gray-200 shadow-2xs bg-white rounded-2xl">
          <CardContent className="p-4 sm:p-5 text-center sm:flex sm:items-center sm:justify-between sm:text-left gap-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-gray-900">Need Custom Institutional Terms?</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Our senior commercial banking officers are available to tailor dedicated liquidity lines and treasury services.
              </p>
            </div>
            <div className="flex items-center gap-2 mt-3 sm:mt-0 justify-center flex-shrink-0">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl h-8.5 px-3.5">
                <Phone className="w-3.5 h-3.5 mr-1.5" />
                Schedule Call
              </Button>
              <Button size="sm" variant="outline" className="text-xs rounded-xl h-8.5 px-3 bg-white border-gray-200">
                <FileText className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
                Brochure
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <AccountDetailsDialog
        account={selectedAccount}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        showBalance={true}
      />
    </div>
  );
}
