import { useState } from 'react';
import { Link } from 'wouter';
import { 
  Shield, 
  Check, 
  AlertCircle, 
  Upload, 
  FileText, 
  CreditCard, 
  User, 
  Phone, 
  Mail, 
  Camera, 
  Calendar, 
  Globe, 
  Building2, 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  X,
  FileCheck
} from 'lucide-react';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface VerificationItem {
  id: string;
  title: string;
  description: string;
  status: 'verified' | 'pending' | 'required' | 'expired';
  icon: any;
  lastUpdated?: string;
  expiryDate?: string;
  documents?: string[];
}

export default function VerificationCenter() {
  const { userProfile } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedVerification, setSelectedVerification] = useState<string | null>(null);
  const [uploadFileName, setUploadFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const [verificationItems, setVerificationItems] = useState<VerificationItem[]>([
    {
      id: 'identity',
      title: 'Identity Verification (Government Photo ID)',
      description: 'Primary legal identity confirmation via biometric passport or national identity credential.',
      status: 'verified',
      icon: User,
      lastUpdated: 'Dec 10, 2024',
      documents: ['National ID Card', 'Passport']
    },
    {
      id: 'email',
      title: 'Email Address Authentication',
      description: 'Cryptographically bound electronic notification and statement delivery channel.',
      status: 'verified',
      icon: Mail,
      lastUpdated: 'Dec 15, 2024'
    },
    {
      id: 'phone',
      title: 'Mobile Phone 2FA Verification',
      description: 'Statutory 2-Factor multi-device authorization and out-of-band transaction clearing channel.',
      status: 'verified',
      icon: Phone,
      lastUpdated: 'Dec 15, 2024'
    },
    {
      id: 'address',
      title: 'Residential Proof of Address',
      description: 'Physical residential domicile validation through certified utility bills or bank statements.',
      status: 'verified',
      icon: Building2,
      lastUpdated: 'Dec 5, 2024',
      documents: ['Utility Bill', 'Bank Statement']
    },
    {
      id: 'income',
      title: 'Employment & Income Attestation',
      description: 'Annual corporate earnings verification and professional salary tax settlement statement.',
      status: 'verified',
      icon: FileText,
      lastUpdated: 'Nov 28, 2024',
      documents: ['Employment Letter', 'Salary Certificate']
    },
    {
      id: 'enhanced_due_diligence',
      title: 'Enhanced Due Diligence (EDD)',
      description: 'Institutional treasury clearing certification for high-value cross-border wire settlements.',
      status: 'verified',
      icon: Shield,
      lastUpdated: 'Dec 1, 2024',
      documents: ['Source of Funds Declaration', 'Corporate Register']
    },
    {
      id: 'biometric',
      title: 'Facial & Biometric Recognition',
      description: 'Continuous biometric presence verification for unauthorized remote session protection.',
      status: 'pending',
      icon: Camera,
      lastUpdated: 'Under review by Compliance Team'
    },
    {
      id: 'tax_compliance',
      title: 'International Tax Compliance (FATCA / CRS)',
      description: 'Statutory annual declaration of international tax domicile and foreign assets reporting.',
      status: 'required',
      icon: Globe,
      expiryDate: 'Due: Jan 30, 2026'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'pending': return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'required': return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'expired': return 'text-slate-600 bg-slate-50 border-slate-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
      case 'pending': return <Clock className="w-3.5 h-3.5 text-amber-600" />;
      case 'required': return <AlertCircle className="w-3.5 h-3.5 text-rose-600" />;
      case 'expired': return <X className="w-3.5 h-3.5 text-slate-500" />;
      default: return <Clock className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  const filteredItems = selectedCategory === 'all' 
    ? verificationItems 
    : verificationItems.filter(item => item.status === selectedCategory);

  const verificationStats = {
    total: verificationItems.length,
    verified: verificationItems.filter(item => item.status === 'verified').length,
    pending: verificationItems.filter(item => item.status === 'pending').length,
    required: verificationItems.filter(item => item.status === 'required').length
  };

  const handleSimulateUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setShowUploadModal(false);
      if (selectedVerification) {
        setVerificationItems(prev => prev.map(item => {
          if (item.id === selectedVerification) {
            return {
              ...item,
              status: 'pending',
              lastUpdated: 'Just submitted — In review',
              documents: [...(item.documents || []), uploadFileName || 'Tax_Compliance_Declaration_2026.pdf']
            };
          }
          return item;
        }));
      }
      toast({
        title: "Documents Received",
        description: "Your compliance documentation has been submitted for Treasury Officer review."
      });
      setUploadFileName('');
    }, 900);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
        {/* Subtitle & Clearance badge (Page title "Verification" and back button are in the top header) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-xs sm:text-sm text-gray-500">
            Statutory KYC, AML compliance audit, and institutional clearing credentials
          </p>

          <div className="flex items-center gap-2.5 p-2 sm:p-2.5 bg-emerald-50/80 rounded-xl border border-emerald-200/80 text-emerald-800 self-start sm:self-auto">
            <Shield className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div>
              <div className="text-[11px] font-semibold text-emerald-900">Security Clearance</div>
              <div className="text-xs text-emerald-700 font-bold">Tier 3 • Institutional Ready</div>
            </div>
          </div>
        </div>

        {/* Verification Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="border-gray-200 shadow-2xs bg-white">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Audits</p>
                <p className="text-xl sm:text-2xl font-black text-gray-900 mt-0.5">{verificationStats.total}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                <Shield className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-gray-200 shadow-2xs bg-white">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Verified</p>
                <p className="text-xl sm:text-2xl font-black text-emerald-600 mt-0.5">{verificationStats.verified}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-gray-200 shadow-2xs bg-white">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">In Review</p>
                <p className="text-xl sm:text-2xl font-black text-amber-600 mt-0.5">{verificationStats.pending}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                <Clock className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-gray-200 shadow-2xs bg-white">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-rose-600 uppercase tracking-wider">Action Needed</p>
                <p className="text-xl sm:text-2xl font-black text-rose-600 mt-0.5">{verificationStats.required}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
                <AlertCircle className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tiered Verification Sections - Strictly bounded within containers */}
        <div className="space-y-6">
          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {[
              { key: 'all', label: 'All Audits', count: verificationStats.total },
              { key: 'verified', label: 'Verified', count: verificationStats.verified },
              { key: 'pending', label: 'In Review', count: verificationStats.pending },
              { key: 'required', label: 'Action Required', count: verificationStats.required }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSelectedCategory(tab.key)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  selectedCategory === tab.key
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  selectedCategory === tab.key ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-700'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Verification Items List Container */}
          <Card className="border-gray-200 shadow-2xs overflow-hidden bg-white rounded-2xl w-full">
            <CardHeader className="py-3 px-4 border-b border-gray-100 bg-gray-50/60">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center justify-between">
                <span>Compliance & Statutory Audits</span>
                <span className="text-[11px] font-normal text-emerald-600 font-mono">Federal Clearance Active</span>
              </CardTitle>
            </CardHeader>
            <div className="divide-y divide-gray-100">
              {filteredItems.map((item) => (
                <div key={item.id} className="p-4 sm:p-5 hover:bg-gray-50/60 transition-colors w-full overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl flex-shrink-0 border border-blue-100/60 mt-0.5">
                        <item.icon className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="text-sm sm:text-base font-bold text-gray-900 break-words">{item.title}</h3>
                          <div className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold border flex-shrink-0 ${getStatusColor(item.status)}`}>
                            {getStatusIcon(item.status)}
                            <span className="capitalize">{item.status === 'required' ? 'Action Required' : item.status}</span>
                          </div>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 mb-2 leading-relaxed break-words">{item.description}</p>
                        
                        {item.documents && item.documents.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap mb-2">
                            <span className="text-[11px] text-gray-500 font-medium">Certified Documents:</span>
                            {item.documents.map((doc, index) => (
                              <span key={`doc-${index}`} className="inline-flex items-center space-x-1 px-2 py-0.5 bg-gray-100 text-gray-700 text-[11px] rounded-md font-medium border border-gray-200/60">
                                <FileText className="w-3 h-3 text-gray-500 flex-shrink-0" />
                                <span className="break-all">{doc}</span>
                              </span>
                            ))}
                          </div>
                        )}
                        
                        <div className="flex items-center gap-3 text-xs text-gray-400 font-mono flex-wrap">
                          {item.lastUpdated && (
                            <div className="flex items-center gap-1 text-slate-500">
                              <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                              <span>{item.lastUpdated}</span>
                            </div>
                          )}
                          {item.expiryDate && (
                            <div className="flex items-center gap-1 text-rose-600 font-bold">
                              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                              <span>{item.expiryDate}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Action Button - Strictly bounded */}
                    <div className="flex-shrink-0 self-start sm:self-center w-full sm:w-auto">
                      {item.status === 'required' && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedVerification(item.id);
                            setShowUploadModal(true);
                          }}
                          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Documents</span>
                        </Button>
                      )}
                      {item.status === 'pending' && (
                        <span className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold rounded-xl w-full sm:w-auto">
                          <Clock className="w-3.5 h-3.5" />
                          <span>In Compliance Review</span>
                        </span>
                      )}
                      {item.status === 'verified' && (
                        <span className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-xl w-full sm:w-auto">
                          <Check className="w-3.5 h-3.5" />
                          <span>Officially Verified</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Upload Modal - Properly sized and responsive */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Upload className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">Upload Verification Document</h3>
                </div>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="border-2 border-dashed border-blue-200 bg-blue-50/30 rounded-2xl p-6 text-center space-y-3">
                <FileCheck className="w-10 h-10 text-blue-600 mx-auto" />
                <div>
                  <p className="text-sm font-bold text-gray-800">
                    {uploadFileName || "Drag & drop your compliance document here"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Government ID, certified tax return, or proof of domicile</p>
                </div>
                <div>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 cursor-pointer shadow-xs transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose File from Device</span>
                    <input 
                      type="file" 
                      className="hidden" 
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setUploadFileName(file.name);
                      }}
                    />
                  </label>
                </div>
              </div>
              
              <div className="text-xs text-gray-500 space-y-1 bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p>• Accepted formats: <span className="font-semibold text-gray-700">PDF, JPG, PNG (Max 15MB)</span></p>
                <p>• Encrypted with <span className="font-semibold text-gray-700">AES-256 World Bank Treasury Security</span></p>
              </div>
              
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 text-xs border-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  disabled={isUploading}
                  onClick={handleSimulateUpload}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  {isUploading ? "Uploading & Encrypting..." : "Submit to Compliance"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Statutory Regulatory Compliance Advisory Card */}
        <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-blue-800">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0 border border-white/15">
              <Shield className="w-5 h-5 text-blue-300" />
            </div>
            <div className="space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-white tracking-wide">
                Statutory Bank Secrecy Act & Global AML Framework
              </h3>
              <p className="text-xs text-blue-200/90 leading-relaxed">
                World Bank operates under Bank Secrecy Act (BSA), FinCEN, FATCA, and statutory financial regulatory directives. Customer identification verification records are retained in compliance with federal anti-money laundering frameworks and FDIC deposit assurance requirements.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] text-blue-300 font-medium">
                <div>✓ FinCEN Certified</div>
                <div>✓ 256-Bit Hardware HSM</div>
                <div>✓ FDIC Protected Account</div>
                <div>✓ FATCA & CRS Compliant</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
