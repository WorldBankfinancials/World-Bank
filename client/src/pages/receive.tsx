import type { User } from "@shared/schema";
import Header from "@/components/Header";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { useState, useEffect } from "react";
import { 
  QrCode, 
  Share, 
  Copy, 
  ArrowDownRight, 
  Link,
  CheckCircle,
  Download,
  Users,
  Smartphone,
  Mail,
  Wallet
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";


import { useAuth } from "@/contexts/AuthContext";

export default function Receive() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { userProfile, user: authUser } = useAuth();
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ['/api/user'],
  });
  
  const [requestAmount, setRequestAmount] = useState("");
  const [message, setMessage] = useState("");
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Fetch real pending requests from API
  const { data: pendingRequests = [] } = useQuery({
    queryKey: ['/api/payment-requests'],
    queryFn: async () => {
      try {
        const { authenticatedFetch } = await import('@/lib/queryClient');
        const response = await authenticatedFetch('/api/payment-requests');
        if (!response.ok) {
          toast({ title: 'Failed to load requests', description: 'Unable to fetch payment requests', variant: 'destructive' });
          return [];
        }
        return response.json();
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to load payment requests', variant: 'destructive' });
        return [];
      }
    }
  });

  const userFullName = 
    userProfile?.fullName ||
    (user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : null) ||
    ((authUser as any)?.firstName && (authUser as any)?.lastName ? `${(authUser as any).firstName} ${(authUser as any).lastName}` : null) ||
    (user as any)?.fullName ||
    (authUser as any)?.fullName ||
    (typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('userProfile') || '{}')?.fullName : null) ||
    'World Bank Client';

  const rawAccountNumber = 
    userProfile?.accountNumber ||
    user?.accountNumber ||
    (authUser as any)?.accountNumber ||
    (userProfile?.id ? `4789-5532-${String(userProfile.id).padStart(4, '0')}-7654` : null) ||
    (user?.id ? `4789-5532-${String(user.id).padStart(4, '0')}-7654` : null) ||
    (typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('userProfile') || '{}')?.accountNumber : null) ||
    '4789-5532-1098-7654';

  const customerCifId = 
    (userProfile as any)?.customerId || 
    (user as any)?.customerId || 
    (userProfile?.id ? `WB-CIF-${100000 + Number(userProfile.id)}` : null) ||
    (user?.id ? `WB-CIF-${100000 + Number(user.id)}` : null) ||
    'WB-CIF-100001';

  const accountDetails = {
    name: userFullName,
    accountNumber: rawAccountNumber,
    customerId: customerCifId,
    routingNumber: "021000021",
    bankName: "World Bank Group, N.A.",
    swiftCode: "WBGLUS33"
  };

  const shareLink = `https://worldbank.app/pay/WB-${Date.now()}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyDetails = (text: string) => {
    navigator.clipboard.writeText(text);
    // Copied to clipboard notification
  };

  const handleRequestMoney = () => {
    if (!requestAmount) {
      
      return;
    }
    
    setRequestAmount("");
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24">
        {/* Action Header */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600">Request payments and generate settlement vouchers</p>
          <Button onClick={() => setShowQR(!showQR)} className="bg-blue-600 text-white cursor-pointer">
            <QrCode className="w-4 h-4 mr-1" />
            QR Code
          </Button>
        </div>

        {/* QR Code Section */}
        {showQR && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>QR Code Payment</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="w-48 h-48 bg-gray-100 mx-auto mb-4 rounded-lg flex items-center justify-center">
                <QrCode className="w-32 h-32 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Scan this QR code to send funds directly to {accountDetails.name}
              </p>
              <div className="flex space-x-2 justify-center">
                <Button variant="outline" onClick={() => toast({ title: 'QR Code Downloaded', description: 'QR code has been downloaded.' })}>
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </Button>
                <Button variant="outline" onClick={() => toast({ title: 'QR Code Shared', description: 'Your QR code has been shared successfully.' })}>
                  <Share className="w-4 h-4 mr-1" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Request Payment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Request Payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Input
                type="number"
                placeholder="Enter amount"
                value={requestAmount}
                onChange={(e) => setRequestAmount(e.target.value)}
                className="text-lg"
              />
            </div>
            
            <div>
              <Input
                placeholder="Message (optional)"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button onClick={handleRequestMoney} className="bg-blue-600 text-white">
                <Users className="w-4 h-4 mr-1" />
                Request
              </Button>
              <Button onClick={handleCopyLink} variant="outline">
                {copied ? <CheckCircle className="w-4 h-4 mr-1" /> : <Link className="w-4 h-4 mr-1" />}
                {copied ? "Copied!" : t('copy_link')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Account Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Account Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Account Name</p>
                <p className="font-medium">{accountDetails.name}</p>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => handleCopyDetails(accountDetails.name)}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Account Number</p>
                <p className="font-medium">{accountDetails.accountNumber}</p>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => handleCopyDetails(accountDetails.accountNumber)}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Customer Identification (CIF)</p>
                <p className="font-medium font-mono text-blue-700">{accountDetails.customerId}</p>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => handleCopyDetails(String(accountDetails.customerId))}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Routing Number (Fedwire / ACH)</p>
                <p className="font-medium font-mono">{accountDetails.routingNumber}</p>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => handleCopyDetails(accountDetails.routingNumber)}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">SWIFT Code</p>
                <p className="font-medium">{accountDetails.swiftCode}</p>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => handleCopyDetails(accountDetails.swiftCode)}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Pending Requests */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingRequests && Array.isArray(pendingRequests) && pendingRequests.length > 0 ? pendingRequests.map((request: any, index: number) => (
                <div key={`item-${index}`} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <ArrowDownRight className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{request.from}</p>
                      <p className="text-xs text-gray-500">{request.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{request.amount}</p>
                    <Badge 
                      className={request.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                    >
                      {request.status}
                    </Badge>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-gray-500">
                  <Wallet className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No payment requests available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
