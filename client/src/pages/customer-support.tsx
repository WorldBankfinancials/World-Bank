import type { User } from "@shared/schema";
import { useState } from "react";
import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNavigation from "@/components/BottomNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import { Send, MessageSquare, Users, AlertCircle, Headphones, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import LiveChat from "@/components/LiveChat";

export default function CustomerSupport() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ['/api/user'],
  });
  
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('technical');
  const [priority, setPriority] = useState('medium');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLiveChatOpen, setIsLiveChatOpen] = useState(false);

  const handleSubmitTicket = async () => {
    if (!subject || !category || !priority || !description) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const response = await authenticatedFetch('/api/support-tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          category,
          priority,
          description
        })
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: 'Success!',
          description: `Support ticket #${data.id} submitted successfully! Our team will respond within 24 hours.`,
        });
        setSubject('');
        setCategory('technical');
        setPriority('medium');
        setDescription('');
      } else {
        toast({
          title: 'Submission Failed',
          description: 'Failed to submit ticket. Please try again.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'An error occurred while submitting your ticket.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-wb-gray flex items-center justify-center">
        <div className="text-wb-dark">{t('loading')}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <Header user={user} />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
        {/* Subtitle (Page title "Support" and Back button are in the top header) */}
        <div>
          <p className="text-xs sm:text-sm text-gray-500">
            Submit a support inquiry, dispute transactions, or reach the 24/7 treasury desk
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Send className="w-5 h-5" />
                <span>Submit Support Request</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium wb-dark">Subject</label>
                <Input 
                  placeholder="Brief description of your issue" 
                  className="mt-1"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium wb-dark">Category</label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select issue category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="account">Account Issues</SelectItem>
                    <SelectItem value="transactions">Transaction Problems</SelectItem>
                    <SelectItem value="cards">Card Services</SelectItem>
                    <SelectItem value="technical">Technical Support</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium wb-dark">Priority</label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select priority level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium wb-dark">Description</label>
                <Textarea 
                  placeholder="Please provide detailed information about your issue..."
                  className="mt-1 min-h-[120px]"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <Button 
                type="button"
                className="bg-wb-blue text-white w-full font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                onClick={handleSubmitTicket}
                disabled={isSubmitting}
                data-testid="button-submit-support"
              >
                <Send className="w-4 h-4 mr-2" />
                {isSubmitting ? (t('submitting') || 'Submitting...') : 'Submit Request'}
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5" />
                  <span>Contact Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-blue-900 flex items-center gap-1.5">
                      <Headphones className="w-4 h-4 text-blue-600" />
                      Live Chat Support
                    </h3>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                      Active Desk
                    </span>
                  </div>
                  <p className="text-xs text-blue-700 mb-3">
                    Connect instantly with a live World Bank support specialist.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Link href="/live-chat" className="flex-1">
                      <Button
                        type="button"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 rounded-lg cursor-pointer flex items-center justify-center gap-2"
                      >
                        <MessageSquare className="w-4 h-4" />
                        Start Live Chat
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="p-4 bg-wb-blue-light rounded-lg">
                  <h3 className="font-semibold wb-blue mb-2">Phone Support</h3>
                  <p className="wb-dark font-semibold">1-800-WORLD-BANK</p>
                  <p className="text-sm text-wb-text">Available 24/7</p>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg">
                  <h3 className="font-semibold text-green-800 mb-2">Email Support</h3>
                  <p className="text-green-700">support@worldbank.com</p>
                  <p className="text-sm text-green-600">Response within 24 hours</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5" />
                  <span>Emergency Services</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start border-red-300 text-red-600 hover:bg-red-50">
                  Report Lost/Stolen Card
                </Button>
                <Button variant="outline" className="w-full justify-start border-red-300 text-red-600 hover:bg-red-50">
                  Dispute Transaction
                </Button>
                <Button variant="outline" className="w-full justify-start border-red-300 text-red-600 hover:bg-red-50">
                  Freeze Account
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

    </div>
  );
}
