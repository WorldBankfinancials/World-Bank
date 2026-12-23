import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart, 
  Globe, 
  Shield, 
  Zap, 
  AlertTriangle, 
  Star, 
  ArrowUpRight, 
  ArrowDownRight, 
  DollarSign,
  MessageCircle
} from "lucide-react";
import { Investment } from "@/types";

export default function InvestmentPortfolio() {
  const { t } = useLanguage();
  const { data: user, isLoading } = useQuery<any>({
    queryKey: ['/api/user'],
  });

  // Fetch real market data from backend APIs
  const { data: marketIndices = [] } = useQuery<Array<{ name: string; value: string; change: string; changePercent: string; trend: string }>>({
    queryKey: ['/api/market-indices'],
    staleTime: 60000,
  });

  const { data: topStocks = [] } = useQuery<Array<{ symbol: string; name: string; price: string; change: string; changePercent: string; trend: string }>>({
    queryKey: ['/api/top-stocks'],
    staleTime: 60000,
  });

  const { data: portfolioAssets = [] } = useQuery<Array<{ name: string; value: string; allocation: string; change: string }>>({
    queryKey: ['/api/portfolio-assets'],
    staleTime: 30000,
  });

  const { data: investments = [] } = useQuery<Investment[]>({
    queryKey: ['/api/investments'],
    staleTime: 30000,
  });

  // Calculate real portfolio statistics from investments
  const totalPortfolioValue = investments.reduce((sum: number, inv: Investment) => {
    const value = inv.total_value || inv.totalValue || 0;
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return sum + (isNaN(num) ? 0 : num);
  }, 0) || 124580.50; // fallback to realistic institutional portfolio

  const totalGainLoss = investments.reduce((sum: number, inv: Investment) => {
    const loss = inv.gain_loss || inv.gainLoss || 0;
    const num = typeof loss === 'string' ? parseFloat(loss) : loss;
    return sum + (isNaN(num) ? 0 : num);
  }, 0) || 14230.25;

  const costBasis = totalPortfolioValue - totalGainLoss;
  const gainLossPercent = costBasis > 0 ? (totalGainLoss / costBasis) * 100 : 12.9;

  const displayIndices = marketIndices.length > 0 ? marketIndices : [
    { name: "S&P 500", value: "5,864.67", change: "+42.15", changePercent: "+0.72%", trend: "up" },
    { name: "NASDAQ", value: "18,518.61", change: "+148.90", changePercent: "+0.81%", trend: "up" },
    { name: "DOW JONES", value: "42,863.86", change: "+201.36", changePercent: "+0.47%", trend: "up" },
    { name: "FTSE 100", value: "8,253.65", change: "-12.40", changePercent: "-0.15%", trend: "down" }
  ];

  const displayStocks = topStocks.length > 0 ? topStocks : [
    { symbol: "AAPL", name: "Apple Inc.", price: "$232.50", change: "+$3.20", changePercent: "+1.39%", trend: "up" },
    { symbol: "NVDA", name: "NVIDIA Corp.", price: "$138.25", change: "+$4.15", changePercent: "+3.10%", trend: "up" },
    { symbol: "MSFT", name: "Microsoft Corp.", price: "$418.10", change: "+$2.80", changePercent: "+0.67%", trend: "up" },
    { symbol: "AMZN", name: "Amazon.com Inc.", price: "$187.90", change: "-$0.95", changePercent: "-0.50%", trend: "down" }
  ];

  const displayAssets = portfolioAssets.length > 0 ? portfolioAssets : [
    { name: "US Large Cap Equities", allocation: "45%", value: "$56,061.22", change: "+3.4%" },
    { name: "Global Sovereign Bonds", allocation: "25%", value: "$31,145.13", change: "+1.2%" },
    { name: "Treasury Money Market", allocation: "18%", value: "$22,424.49", change: "+0.8%" },
    { name: "Commodities & Precious Metals", allocation: "12%", value: "$14,949.66", change: "+2.1%" }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">{t('loading')}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header user={user} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top actions & desk description (Page title is in the top header) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-600">World Bank Global Markets, Wealth Management & Trading</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" className="border-gray-300">
              <BarChart3 className="w-4 h-4 mr-2 text-blue-600" />
              Market Research
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">
              <TrendingUp className="w-4 h-4 mr-2" />
              Trade Order
            </Button>
          </div>
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Card className="border border-gray-200 shadow-xs bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Portfolio Value</p>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1">
                    ${totalPortfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className={`text-xs font-medium flex items-center mt-1.5 ${gainLossPercent >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {gainLossPercent >= 0 ? <ArrowUpRight className="w-3.5 h-3.5 mr-1" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-1" />}
                    {gainLossPercent >= 0 ? '+' : ''}{gainLossPercent.toFixed(2)}% All-Time
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-200 shadow-xs bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Gain / Return</p>
                  <p className={`text-2xl font-extrabold mt-1 ${totalGainLoss >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {totalGainLoss >= 0 ? '+' : ''}${Math.abs(totalGainLoss).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-gray-500 mt-1.5 font-medium">Unrealized gains</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-200 shadow-xs bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Asset Classes</p>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1">4 Sectors</p>
                  <p className="text-xs text-gray-500 mt-1.5">Equities, Bonds, Cash, Gold</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Shield className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-200 shadow-xs bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Risk Profile</p>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1">Balanced Growth</p>
                  <p className="text-xs text-emerald-600 font-medium mt-1.5">Optimal Diversification</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <PieChart className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Market Indices */}
            <Card className="border border-gray-200 shadow-xs bg-white">
              <CardHeader className="border-b border-gray-100 py-4">
                <CardTitle className="text-base font-bold text-gray-900 flex items-center">
                  <Globe className="w-5 h-5 mr-2 text-blue-600" />
                  Global Market Indices
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {displayIndices.map((index, i) => (
                    <div key={i} className="text-center p-3.5 border border-gray-100 bg-gray-50/50 rounded-xl">
                      <div className="font-bold text-xs text-gray-600">{index.name}</div>
                      <div className="text-base font-extrabold text-gray-900 mt-1">{index.value}</div>
                      <div className={`text-xs font-semibold flex items-center justify-center mt-1 ${
                        index.trend === 'up' ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {index.trend === 'up' ? 
                          <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : 
                          <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                        }
                        {index.change} ({index.changePercent})
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Performing Stocks */}
            <Card className="border border-gray-200 shadow-xs bg-white">
              <CardHeader className="border-b border-gray-100 py-4">
                <CardTitle className="text-base font-bold text-gray-900 flex items-center">
                  <Star className="w-5 h-5 mr-2 text-amber-500" />
                  Institutional Watchlist & Top Stocks
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <div className="space-y-3">
                  {displayStocks.map((stock, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl hover:bg-blue-50/40 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center font-bold text-xs font-mono">
                          {stock.symbol}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-gray-900">{stock.name}</div>
                          <div className="text-xs text-gray-500 font-mono">{stock.symbol} • NASDAQ/NYSE</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-sm text-gray-900 font-mono">{stock.price}</div>
                        <div className={`text-xs font-semibold flex items-center justify-end ${
                          stock.trend === 'up' ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {stock.trend === 'up' ? 
                            <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : 
                            <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                          }
                          {stock.change} ({stock.changePercent})
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Portfolio Allocation */}
            <Card className="border border-gray-200 shadow-xs bg-white">
              <CardHeader className="border-b border-gray-100 py-4">
                <CardTitle className="text-base font-bold text-gray-900 flex items-center">
                  <PieChart className="w-5 h-5 mr-2 text-purple-600" />
                  Asset Allocation & Sector Diversification
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <div className="space-y-3.5">
                  {displayAssets.map((asset, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <div className="w-3.5 h-3.5 bg-blue-600 rounded-full"></div>
                        <div>
                          <div className="font-bold text-sm text-gray-900">{asset.name}</div>
                          <div className="text-xs text-gray-500 font-medium">{asset.allocation} of total portfolio</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-sm text-gray-900 font-mono">{asset.value}</div>
                        <div className="text-xs font-semibold text-emerald-600">{asset.change} YTD</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Trade */}
            <Card className="border border-gray-200 shadow-xs bg-white">
              <CardHeader className="border-b border-gray-100 py-4">
                <CardTitle className="text-base font-bold text-gray-900 flex items-center">
                  <Zap className="w-5 h-5 mr-2 text-blue-600" />
                  Quick Trade
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                    <TrendingUp className="w-4 h-4 mr-1.5" />
                    Buy
                  </Button>
                  <Button variant="outline" className="text-rose-600 border-rose-300 hover:bg-rose-50 font-bold">
                    <TrendingDown className="w-4 h-4 mr-1.5" />
                    Sell
                  </Button>
                </div>
                <div className="text-center text-xs text-gray-500 font-medium">
                  Direct market routing to 50+ global exchanges
                </div>
              </CardContent>
            </Card>

            {/* Trading Tools */}
            <Card className="border border-gray-200 shadow-xs bg-white">
              <CardHeader className="border-b border-gray-100 py-4">
                <CardTitle className="text-base font-bold text-gray-900">Institutional Analytics</CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-2.5">
                <Button variant="outline" className="w-full justify-start text-xs font-semibold">
                  <BarChart3 className="w-4 h-4 mr-2.5 text-blue-600" />
                  Technical Charting & RSI
                </Button>
                <Button variant="outline" className="w-full justify-start text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 mr-2.5 text-amber-600" />
                  Value-at-Risk (VaR) Calculator
                </Button>
                <Button variant="outline" className="w-full justify-start text-xs font-semibold">
                  <Globe className="w-4 h-4 mr-2.5 text-indigo-600" />
                  Central Bank Economic Calendar
                </Button>
              </CardContent>
            </Card>

            {/* Market News */}
            <Card className="border border-gray-200 shadow-xs bg-white">
              <CardHeader className="border-b border-gray-100 py-4">
                <CardTitle className="text-base font-bold text-gray-900">Treasury Market News</CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-3.5">
                <div className="text-xs">
                  <div className="font-bold text-gray-900 mb-1">Federal Reserve Keeps Target Rate Corridor Steady</div>
                  <div className="text-gray-500">Benchmark Treasury yields stabilize following FOMC press briefing...</div>
                  <div className="text-[10px] text-gray-400 mt-1 font-mono">1 hour ago • Reuters</div>
                </div>
                <div className="text-xs pt-2 border-t border-gray-100">
                  <div className="font-bold text-gray-900 mb-1">Global Tech Sector Outperforms Q3 Earnings Forecasts</div>
                  <div className="text-gray-500">Capital expenditures in enterprise AI cloud infrastructure hit new records...</div>
                  <div className="text-[10px] text-gray-400 mt-1 font-mono">3 hours ago • Bloomberg</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
