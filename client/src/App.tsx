import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";
import Dashboard from "@/pages/dashboard";
import TransferFunds from "@/pages/transfer-funds";
import ProfileSettings from "@/pages/profile-settings";
import SecuritySettings from "@/pages/security-settings";
import PinSettings from "@/pages/pin-settings";
import CreditCards from "@/pages/credit-cards";
import TransactionHistory from "@/pages/transaction-history";
import History from "@/pages/history";
import StatementsReports from "@/pages/statements-reports";
import InvestmentPortfolio from "@/pages/investment-portfolio";
import WealthManagement from "@/pages/wealth-management";
import SupportCenter from "@/pages/support-center";
import CustomerSupport from "@/pages/customer-support";
import BankingServices from "./pages/banking-services";
import DigitalWallet from "./pages/digital-wallet";
import MobilePay from "./pages/mobile-pay";
import SecurityCenter from "./pages/security-center";
import FindBranches from "./pages/find-branches";
import InternationalTransfer from "./pages/international-transfer";
import InvestmentTrading from "./pages/investment-trading";
import BusinessBanking from "./pages/business-banking";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Register from "@/pages/register";
import MultiStepRegister from "@/pages/register-multi-step";
import AdminLogin from "@/pages/admin-login";
import AdminDashboard from "@/pages/admin-dashboard";
import SimpleAdmin from "@/pages/simple-admin";
import TransferProcessing from "@/pages/transfer-processing";
import TransferPending from "@/pages/transfer-pending";
import TransferSuccess from "@/pages/transfer-success";
import TransferFailed from "@/pages/transfer-failed";
import Transfer from "@/pages/transfer";
import Cards from "@/pages/cards";
import Receive from "@/pages/receive";
import AddMoney from "@/pages/add-money";
import Alerts from "@/pages/alerts";
import CustomerManagement from "@/pages/customer-management";
import FundManagement from "@/pages/fund-management";
import AdminLiveChat from "@/pages/admin-live-chat";
import AdminPanel from "@/pages/admin-panel";
import CustomerServicePortal from "@/pages/customer-service-portal";
import VerificationCenter from "@/pages/verification";
import AccountPreferences from "@/pages/account-preferences";
import MyAccountsPage from "@/pages/my-accounts";
import AccountDetailsPage from "@/pages/account-details";
import AdminTransactionDashboard from "@/pages/admin-transaction-dashboard";
import AdminTransactionCreator from "@/pages/admin-transaction-creator";
import TransactionRouter from "@/pages/transaction-router";
import About from "@/pages/about";
import Investment from "@/pages/investment";
import Exchange from "@/pages/exchange";
import SupportTicket from "@/pages/support-ticket";
import LiveChatPage from "@/pages/live-chat";
import AdminAccounts from "@/pages/admin-accounts";
import OpenBanking from "@/pages/open-banking";
import TermsPage from "@/pages/terms";
import PrivacyPage from "@/pages/privacy";
import EnhancedAdmin from "@/pages/enhanced-admin";
import Registration from "@/pages/registration";
import SettingsPage from "@/pages/settings";
import CardSettings from "@/pages/card-settings";
import ServicesPage from "@/pages/services";
import ProfilePage from "@/pages/profile";
import TierLevelPage from "@/pages/tier-level";
import ReceiptPage from "@/pages/receipt";
import ProfileDetailsPage from "@/pages/profile-details";
import MePage from "@/pages/me";
import PaymentSettingsPage from "@/pages/payment-settings";
import LoginSettingsPage from "@/pages/login-settings";
import ManageDevicesPage from "@/pages/manage-devices";
import ThemeSettingsPage from "@/pages/theme-settings";
import SavingsSettingsPage from "@/pages/savings-settings";
import HomepageSettingsPage from "@/pages/homepage-settings";
import FeedbackSuggestionsPage from "@/pages/feedback-suggestions";
import CloseAccountPage from "@/pages/close-account";
import AboutAppPage from "@/pages/about-app";
import ReferEarnPage from "@/pages/refer-earn";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import BottomNavigation from "@/components/BottomNavigation";
import PublicLanding from "@/pages/public-landing";

function RootRoute() {
  const { user, loading } = useAuth();
  let storedUser: any = null;
  try {
    const uStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    if (uStr) storedUser = JSON.parse(uStr);
  } catch (e) {}

  const activeUser = user || storedUser;

  if (loading && !activeUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400 text-xs font-mono">WORLD BANK SECURE GATEWAY</p>
        </div>
      </div>
    );
  }

  if (activeUser) {
    return (
      <ProtectedRoute>
        <div className="w-full max-w-full overflow-x-hidden min-h-screen">
          <Dashboard />
        </div>
        <BottomNavigation />
      </ProtectedRoute>
    );
  }

  return <PublicLanding />;
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <LanguageProvider>
            <div className="min-h-screen w-full overflow-x-clip bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
              <Switch>
                <Route path="/public" component={PublicLanding} />
                <Route path="/home" component={PublicLanding} />
                <Route path="/welcome" component={PublicLanding} />
                <Route path="/" component={RootRoute} />
                <Route path="/about" component={About} />
                <Route path="/terms" component={TermsPage} />
                <Route path="/banking-agreement" component={TermsPage} />
                <Route path="/privacy" component={PrivacyPage} />
                <Route path="/privacy-policy" component={PrivacyPage} />
                <Route path="/personal-banking" component={BankingServices} />
                <Route path="/find-branches" component={FindBranches} />
                <Route path="/login" component={Login} />
                <Route path="/register" component={Register} />
                <Route path="/registration" component={Registration} />
                <Route path="/register-multi" component={MultiStepRegister} />
                <Route path="/admin-login" component={AdminLogin} />
                <Route path="/admin">
                  <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
                </Route>
                <Route path="/admin/dashboard">
                  <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
                </Route>
                <Route path="/admin/panel">
                  <ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>
                </Route>
                <Route path="/admin/customers">
                  <ProtectedRoute adminOnly><CustomerManagement /></ProtectedRoute>
                </Route>
                <Route path="/admin/transfers">
                  <ProtectedRoute adminOnly><AdminTransactionDashboard /></ProtectedRoute>
                </Route>
                <Route path="/admin-dashboard">
                  <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
                </Route>
                <Route path="/enhanced-admin">
                  <ProtectedRoute adminOnly><EnhancedAdmin /></ProtectedRoute>
                </Route>
                <Route path="/admin-enhanced">
                  <ProtectedRoute adminOnly><EnhancedAdmin /></ProtectedRoute>
                </Route>
                <Route path="/admin-panel">
                  <ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>
                </Route>
                <Route path="/simple-admin">
                  <ProtectedRoute adminOnly><SimpleAdmin /></ProtectedRoute>
                </Route>
                <Route path="/admin-live-chat">
                  <ProtectedRoute adminOnly><AdminLiveChat /></ProtectedRoute>
                </Route>
                <Route path="/admin-accounts">
                  <ProtectedRoute adminOnly><AdminAccounts onBack={() => window.history.back()} /></ProtectedRoute>
                </Route>
                <Route path="/customer-service">
                  <ProtectedRoute adminOnly><CustomerServicePortal /></ProtectedRoute>
                </Route>
                <Route path="/admin-transaction-dashboard">
                  <ProtectedRoute adminOnly><AdminTransactionDashboard /></ProtectedRoute>
                </Route>
                <Route path="/admin-transaction-creator">
                  <ProtectedRoute adminOnly><AdminTransactionCreator /></ProtectedRoute>
                </Route>
                <Route path="/customer-management">
                  <ProtectedRoute adminOnly><CustomerManagement /></ProtectedRoute>
                </Route>
                <Route path="/fund-management">
                  <ProtectedRoute adminOnly><FundManagement /></ProtectedRoute>
                </Route>

                <Route path="/" nest>
                  <ProtectedRoute>
                    <div className="w-full max-w-full overflow-x-hidden min-h-screen">
                      <Switch>
                        <Route path="/" component={Dashboard} />
                        <Route path="/dashboard" component={Dashboard} />
                        <Route path="/transfer-funds" component={TransferFunds} />
                        <Route path="/transfer-processing" component={TransferProcessing} />
                        <Route path="/transfer-pending" component={TransferPending} />
                        <Route path="/transfer-success" component={TransferSuccess} />
                        <Route path="/transfer-failed" component={TransferFailed} />
                        <Route path="/settings" component={SettingsPage} />
                        <Route path="/dashboard/settings" component={SettingsPage} />
                        <Route path="/payment-settings" component={PaymentSettingsPage} />
                        <Route path="/settings/payment" component={PaymentSettingsPage} />
                        <Route path="/login-settings" component={LoginSettingsPage} />
                        <Route path="/settings/login" component={LoginSettingsPage} />
                        <Route path="/manage-devices" component={ManageDevicesPage} />
                        <Route path="/settings/devices" component={ManageDevicesPage} />
                        <Route path="/theme-settings" component={ThemeSettingsPage} />
                        <Route path="/settings/themes" component={ThemeSettingsPage} />
                        <Route path="/themes" component={ThemeSettingsPage} />
                        <Route path="/savings-settings" component={SavingsSettingsPage} />
                        <Route path="/settings/savings" component={SavingsSettingsPage} />
                        <Route path="/homepage-settings" component={HomepageSettingsPage} />
                        <Route path="/settings/homepage" component={HomepageSettingsPage} />
                        <Route path="/feedback-suggestions" component={FeedbackSuggestionsPage} />
                        <Route path="/settings/feedback" component={FeedbackSuggestionsPage} />
                        <Route path="/feedback" component={FeedbackSuggestionsPage} />
                        <Route path="/close-account" component={CloseAccountPage} />
                        <Route path="/settings/close-account" component={CloseAccountPage} />
                        <Route path="/about-app" component={AboutAppPage} />
                        <Route path="/settings/about" component={AboutAppPage} />
                        <Route path="/refer-earn" component={ReferEarnPage} />
                        <Route path="/referral" component={ReferEarnPage} />
                        <Route path="/notifications" component={Alerts} />
                        <Route path="/notification" component={Alerts} />
                        <Route path="/profile" component={ProfileDetailsPage} />
                        <Route path="/profile-settings" component={ProfileDetailsPage} />
                        <Route path="/profile-details" component={ProfileDetailsPage} />
                        <Route path="/me" component={MePage} />
                        <Route path="/dashboard/me" component={MePage} />
                        <Route path="/dashboard/profile" component={MePage} />
                        <Route path="/tier-level" component={TierLevelPage} />
                        <Route path="/tier" component={TierLevelPage} />
                        <Route path="/tier-limits" component={TierLevelPage} />
                        <Route path="/receipt" component={ReceiptPage} />
                        <Route path="/receipt/:id" component={ReceiptPage} />
                        <Route path="/transaction-receipt/:id" component={ReceiptPage} />
                        <Route path="/card-settings" component={CardSettings} />
                        <Route path="/cards/settings" component={CardSettings} />
                        <Route path="/services" component={ServicesPage} />
                        <Route path="/all-services" component={ServicesPage} />
                        <Route path="/account-settings" component={AccountPreferences} />
                        <Route path="/my-accounts" component={MyAccountsPage} />
                        <Route path="/accounts" component={MyAccountsPage} />
                        <Route path="/account-details" component={AccountDetailsPage} />
                        <Route path="/account-details/:id" component={AccountDetailsPage} />
                        <Route path="/account/:id" component={AccountDetailsPage} />
                        <Route path="/accounts/checking" component={AccountDetailsPage} />
                        <Route path="/accounts/savings" component={AccountDetailsPage} />
                        <Route path="/security-settings" component={SecuritySettings} />
                        <Route path="/pin-settings" component={PinSettings} />
                        <Route path="/credit-cards" component={Cards} />
                        <Route path="/transaction-history" component={TransactionHistory} />
                        <Route path="/history" component={History} />
                        <Route path="/statements-reports" component={StatementsReports} />
                        <Route path="/investment-portfolio" component={InvestmentPortfolio} />
                        <Route path="/wealth-management" component={WealthManagement} />
                        <Route path="/support-center" component={SupportCenter} />
                        <Route path="/customer-support" component={CustomerSupport} />
                        <Route path="/support-ticket" component={SupportTicket} />
                        <Route path="/live-chat" component={LiveChatPage} />
                        <Route path="/chat" component={LiveChatPage} />
                        <Route path="/support/chat" component={LiveChatPage} />
                        <Route path="/banking-services" component={ServicesPage} />
                        <Route path="/digital-wallet" component={DigitalWallet} />
                        <Route path="/wallet" component={DigitalWallet} />
                        <Route path="/dashboard/wallet" component={DigitalWallet} />
                        <Route path="/dashboard/transfers" component={TransferFunds} />
                        <Route path="/dashboard/cards" component={Cards} />
                        <Route path="/dashboard/statements" component={StatementsReports} />
                        <Route path="/dashboard/transactions" component={TransactionHistory} />
                        <Route path="/dashboard/security" component={SecurityCenter} />
                        <Route path="/dashboard/investments" component={InvestmentPortfolio} />
                        <Route path="/dashboard/business" component={BusinessBanking} />
                        <Route path="/dashboard/support" component={CustomerSupport} />
                        <Route path="/mobile-pay" component={MobilePay} />
                        <Route path="/security-center" component={SecurityCenter} />
                        <Route path="/transfer" component={Transfer} />
                        <Route path="/international-transfer" component={InternationalTransfer} />
                        <Route path="/investment-trading" component={InvestmentTrading} />
                        <Route path="/business-banking" component={BusinessBanking} />
                        <Route path="/cards" component={Cards} />
                        <Route path="/receive" component={Receive} />
                        <Route path="/add-money" component={AddMoney} />
                        <Route path="/alerts" component={Alerts} />
                        <Route path="/verification" component={VerificationCenter} />
                        <Route path="/account-preferences" component={AccountPreferences} />
                        <Route path="/open-banking" component={OpenBanking} />
                        <Route path="/transaction-router" component={TransactionRouter} />
                        <Route path="/investment" component={Investment} />
                        <Route path="/exchange" component={Exchange} />

                        <Route component={NotFound} />
                      </Switch>
                    </div>
                    <BottomNavigation />
                  </ProtectedRoute>
                </Route>
              </Switch>
            </div>
          </LanguageProvider>
        </AuthProvider>
      </TooltipProvider>
      <Toaster />
    </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
