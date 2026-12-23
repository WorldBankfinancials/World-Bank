import React, { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { 
  ChevronLeft, 
  Smile, 
  Plus, 
  X, 
  Image as ImageIcon, 
  FileText, 
  Send, 
  Star, 
  CheckCheck, 
  ShieldCheck, 
  RefreshCw, 
  Lock, 
  Headphones, 
  Ticket as TicketIcon,
  CreditCard,
  Paperclip
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: 'agent' | 'user' | 'system';
  text: string;
  time: string;
  attachment?: {
    type: 'image' | 'document';
    name: string;
    url?: string;
  };
}

const QUICK_SUGGESTIONS = [
  "Check wire transfer clearance status",
  "Review daily transaction & card limits",
  "SWIFT MT103 confirmation advice",
  "Transaction authorization PIN assistance"
];

export default function LiveChatPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { userProfile } = useAuth();

  const [inputText, setInputText] = useState("");
  const [showAttachments, setShowAttachments] = useState(false);
  const [showEndChatModal, setShowEndChatModal] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [showTxModal, setShowTxModal] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [selectedRating, setSelectedRating] = useState(5);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const defaultAccNumber = userProfile?.accountNumber || (userProfile?.id ? `WB-ACC-${userProfile.id}` : 'WB-MEMBER');
  const safeAccNumber = defaultAccNumber;

  const initialTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      sender: "agent",
      text: "Hello! Welcome to World Bank Priority Treasury Support Desk.",
      time: initialTime
    },
    {
      id: "msg-2",
      sender: "agent",
      text: `We have accessed your account details (#${safeAccNumber}). How may we assist you with your transfers, limits, or banking services today?`,
      time: initialTime
    },
    {
      id: "msg-system-1",
      sender: "system",
      text: "End-to-End Encrypted Session • Official World Bank Priority Desk",
      time: initialTime
    }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = (customText?: string) => {
    const textToSend = (customText || inputText).trim();
    if (!textToSend || sessionEnded) return;

    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      time: currentTime
    };

    setMessages(prev => [...prev, newMsg]);
    if (!customText) setInputText("");
    setShowAttachments(false);

    // Live World Bank Treasury Support Desk automated concierge
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      let reply = "Thank you for contacting the World Bank Priority Desk. Your request has been logged into the secure institutional queue, and your dedicated relationship manager is reviewing your account parameters.";
      const lower = textToSend.toLowerCase();
      if (lower.includes("wire") || lower.includes("transfer") || lower.includes("swift") || lower.includes("fedwire")) {
        reply = `Wire inquiry logged for Account #${safeAccNumber}. Fedwire® domestic funds and SWIFT gpi cross-border channels are fully operational. Settlement advices are generated immediately upon counterparty confirmation.`;
      } else if (lower.includes("card") || lower.includes("limit") || lower.includes("freeze") || lower.includes("unfreeze")) {
        reply = "Card controls: You can instantly freeze/unfreeze your Platinum Debit or World Elite Credit cards, adjust daily spend ceilings, or view your physical chip PIN from the Cards & Card Settings hub.";
      } else if (lower.includes("pin") || lower.includes("password") || lower.includes("security")) {
        reply = "Security & PIN: Your 4-digit banking PIN is required for outbound wire releases and debit settlements. You can update your transaction PIN or review active sessions in Security Center.";
      } else if (lower.includes("receipt") || lower.includes("statement") || lower.includes("advice") || lower.includes("tax")) {
        reply = "Official transaction advices and monthly audited bank statements can be exported directly as certified PDF documents from the Statements & Reports section.";
      } else if (lower.includes("balance") || lower.includes("money") || lower.includes("deposit")) {
        reply = `Your active balances are live-synchronized with the Federal Reserve clearing ledger. You can view real-time balances across Checking, Savings, Investment, and Business accounts on your Dashboard.`;
      } else if (lower.includes("human") || lower.includes("agent") || lower.includes("representative")) {
        reply = "A senior institutional treasury officer has been notified and is monitoring this session. All guidance provided is backed by World Bank Priority Client Services.";
      }

      setMessages(prev => [
        ...prev,
        {
          id: `agent-${Date.now()}`,
          sender: "agent",
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 900);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'document') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg: ChatMessage = {
      id: `file-${Date.now()}`,
      sender: "user",
      text: `Attached file: ${file.name}`,
      time: currentTime,
      attachment: {
        type,
        name: file.name,
        url: type === 'image' ? URL.createObjectURL(file) : undefined
      }
    };

    setMessages(prev => [...prev, newMsg]);
    setShowAttachments(false);
    toast({
      title: "File Attached",
      description: `${file.name} sent securely to support officer.`
    });

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: `agent-${Date.now()}`,
          sender: "agent",
          text: `Thank you for sharing ${file.name}. I have received the document and added it to case reference #WB-TKT-30219.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1100);
  };

  const handleEndChatConfirm = () => {
    setShowEndChatModal(false);
    setSessionEnded(true);
    toast({
      title: "Chat Session Ended",
      description: "Support session concluded. Thank you for banking with World Bank."
    });
  };

  const handleRestartChat = () => {
    setSessionEnded(false);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: "agent",
        text: `Conversation restarted. World Bank Priority Support Desk is connected and ready to assist you.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    toast({
      title: "Chat Refreshed",
      description: "Started a fresh conversation session."
    });
  };

  const handleRateSubmit = () => {
    setShowRateModal(false);
    toast({
      title: "Rating Received",
      description: `Thank you! You rated World Bank Priority Support ${selectedRating} of 5 stars.`
    });
  };

  const handleSelectTransaction = (desc: string, amount: string) => {
    setShowTxModal(false);
    handleSendMessage(`Inquiry regarding transaction: ${desc} (${amount})`);
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-[#f8fafc] text-slate-900 overflow-hidden font-sans">
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER BAR: Sleek, Institutional World Bank Navy Bar                */}
      {/* Perfectly aligned with the central content container                      */}
      {/* ========================================================================= */}
      <header className="bg-[#0B192C] text-white border-b border-slate-800 flex-shrink-0 z-30 shadow-sm">
        <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 h-16 flex items-center justify-between">
          
          {/* Left: Back button & Officer Identity */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (window.history.length > 1) {
                  window.history.back();
                } else {
                  setLocation("/customer-support");
                }
              }}
              className="p-2 -ml-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
              aria-label="Back to previous page"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>

            {/* World Bank Avatar + Details */}
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-700 to-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-xs border border-white/20 tracking-wider">
                  WB
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#0B192C] rounded-full" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-sm sm:text-base font-bold text-white tracking-tight leading-none">
                    World Bank
                  </h1>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-400/30 px-1.5 py-0.2 rounded-full font-mono">
                    Priority Desk
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5">
                  <span>Priority Support Services</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-emerald-400 font-medium">Active</span>
                </p>
              </div>
            </div>
          </div>

          {/* Right Actions: Rate, Restart, End Chat */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowRateModal(true)}
              className="hidden sm:flex items-center gap-1 px-3 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer font-medium"
              title="Rate Experience"
            >
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>Rate</span>
            </button>

            <button
              type="button"
              onClick={handleRestartChat}
              className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
              title="Restart Chat"
              aria-label="Restart Chat"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (sessionEnded) {
                  setLocation("/customer-support");
                } else {
                  setShowEndChatModal(true);
                }
              }}
              className="ml-1 px-3 py-1.5 text-xs font-bold rounded-xl text-rose-300 hover:text-rose-100 hover:bg-rose-500/20 border border-rose-500/30 transition-colors cursor-pointer"
            >
              {sessionEnded ? "Exit" : "End Chat"}
            </button>
          </div>

        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. SUB-HEADER ENCRYPTION BAR                                              */}
      {/* ========================================================================= */}
      <div className="bg-slate-100 border-b border-slate-200/80 py-1.5 px-4 flex-shrink-0">
        <div className="max-w-3xl mx-auto w-full px-0 sm:px-2 flex items-center justify-between text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5 font-medium">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>256-Bit TLS Bank Encrypted Channel</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTicketModal(true)}
              className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Ticket #30219
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => setShowTxModal(true)}
              className="text-slate-600 hover:text-blue-600 cursor-pointer"
            >
              Ref Tx
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. MAIN CHAT SCROLL AREA: Peaceful, Generous, Well-Aligned Message Stream   */}
      {/* ========================================================================= */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 bg-[#f8fafc]">
        <div className="max-w-3xl mx-auto w-full space-y-4">
          
          {/* Day / Session Indicator */}
          <div className="flex justify-center my-2">
            <span className="bg-slate-200/70 text-slate-600 text-[11px] font-medium px-3 py-1 rounded-full border border-slate-300/50 shadow-2xs">
              Today • Priority Treasury Services
            </span>
          </div>

          {/* Messages Feed */}
          {messages.map((msg) => {
            if (msg.sender === "system") {
              return (
                <div key={msg.id} className="flex justify-center my-3">
                  <div className="bg-slate-100 text-slate-600 text-xs px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-1.5 max-w-md text-center">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span>{msg.text}</span>
                  </div>
                </div>
              );
            }

            if (msg.sender === "agent") {
              return (
                <div key={msg.id} className="flex items-start gap-3 max-w-[92%] sm:max-w-[85%]">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-700 to-indigo-600 text-white text-[11px] font-black flex items-center justify-center flex-shrink-0 mt-0.5 shadow-2xs border border-white tracking-wider">
                    WB
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 ml-1">
                      <span className="text-xs font-bold text-slate-800">World Bank</span>
                      <span className="text-[10px] text-slate-400 font-mono">{msg.time}</span>
                    </div>
                    <div className="bg-white text-slate-800 rounded-2xl rounded-tl-xs p-3.5 sm:p-4 text-xs sm:text-sm shadow-xs border border-slate-200/90 leading-relaxed break-words">
                      <p>{msg.text}</p>
                    </div>
                  </div>
                </div>
              );
            }

            // User message
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[88%] sm:max-w-[80%] space-y-1">
                  <div className="flex items-center justify-end gap-1.5 mr-1">
                    <span className="text-[10px] text-slate-400 font-mono">{msg.time}</span>
                    <span className="text-xs font-bold text-slate-700">You</span>
                  </div>
                  <div className="bg-[#0B192C] text-white rounded-2xl rounded-tr-xs p-3.5 sm:p-4 text-xs sm:text-sm shadow-xs leading-relaxed break-words">
                    {msg.attachment?.type === 'image' && msg.attachment.url && (
                      <div className="mb-2.5 rounded-xl overflow-hidden max-h-56 border border-white/20">
                        <img src={msg.attachment.url} alt="Attachment" className="w-full object-cover" />
                      </div>
                    )}
                    {msg.attachment?.type === 'document' && (
                      <div className="mb-2 flex items-center gap-2 p-2 rounded-xl bg-white/10 text-white text-xs font-medium border border-white/15">
                        <FileText className="w-4 h-4 text-blue-300" />
                        <span className="truncate">{msg.attachment.name}</span>
                      </div>
                    )}
                    <p>{msg.text}</p>
                    <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400 mt-1.5 pt-1 border-t border-white/10">
                      <span>Delivered</span>
                      <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-start gap-3 max-w-[80%]">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-700 to-indigo-600 text-white text-[11px] font-black flex items-center justify-center flex-shrink-0 mt-0.5 shadow-2xs">
                WB
              </div>
              <div className="bg-white rounded-2xl rounded-tl-xs p-3.5 shadow-xs border border-slate-200/90 flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
                </div>
                <span className="text-xs text-slate-500 ml-1">World Bank Priority Desk is reviewing your message...</span>
              </div>
            </div>
          )}

          {sessionEnded && (
            <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center">
                <CheckCheck className="w-5 h-5 text-emerald-600" />
              </div>
              <p className="text-xs font-bold text-slate-700">Support Session Concluded</p>
              <p className="text-[11px] text-slate-400 max-w-xs">
                A transcript of this session has been saved for compliance. Tap restart or exit.
              </p>
              <div className="pt-2 flex gap-2">
                <Button 
                  onClick={handleRestartChat} 
                  variant="outline" 
                  size="sm"
                  className="rounded-xl text-xs"
                >
                  Start New Inquiry
                </Button>
                <Button 
                  onClick={() => setLocation("/customer-support")} 
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs"
                  size="sm"
                >
                  Return to Support Desk
                </Button>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* ========================================================================= */}
      {/* 4. BOTTOM INPUT DOCK: Peaceful, Spacious, Perfectly Aligned                 */}
      {/* Aligned with max-w-3xl container so the box NEVER drifts or misaligns     */}
      {/* ========================================================================= */}
      <footer className="bg-white border-t border-slate-200/90 flex-shrink-0 z-30 shadow-lg">
        <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-3 space-y-2.5">
          
          {/* Quick Suggestion Chips */}
          {!sessionEnded && (
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
              {QUICK_SUGGESTIONS.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(chip)}
                  className="bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200/90 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer shadow-2xs transition-all flex-shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Unified Input Box */}
          <div className="bg-slate-50 hover:bg-white focus-within:bg-white rounded-2xl border border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 shadow-xs p-2 transition-all">
            
            {/* Textarea for peaceful multi-line writing */}
            <div className="px-2 pt-1 pb-1">
              <textarea
                ref={textareaRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                rows={1}
                placeholder={sessionEnded ? "Session ended. Tap restart to ask another question." : "Type your message to World Bank Priority Support..."}
                disabled={sessionEnded}
                className="w-full bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none resize-none leading-relaxed min-h-[38px] max-h-32"
              />
            </div>

            {/* Input Action Bar */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 mt-1 px-1">
              
              {/* Left Utilities: Attachment & Emoji */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={sessionEnded}
                  onClick={() => setShowAttachments(!showAttachments)}
                  className={`p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer ${
                    showAttachments ? 'bg-slate-200 text-slate-900' : ''
                  }`}
                  title="Attach Documents or Receipts"
                  aria-label="Attach Documents or Receipts"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  disabled={sessionEnded}
                  onClick={() => {
                    setInputText(prev => prev + " 😊 ");
                    textareaRef.current?.focus();
                  }}
                  className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer"
                  title="Insert Emoji"
                  aria-label="Insert Emoji"
                >
                  <Smile className="w-4 h-4" />
                </button>

                {inputText.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setInputText("")}
                    className="text-[11px] text-slate-400 hover:text-slate-600 px-2 py-1 rounded-md"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Right: Send Message Button */}
              <button
                type="button"
                disabled={!inputText.trim() || sessionEnded}
                onClick={() => handleSendMessage()}
                className={`h-9 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
                  inputText.trim() && !sessionEnded
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
                title="Send Message"
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5 ml-0.5" />
              </button>

            </div>

          </div>

          {/* Attachment Tray (When clicked) */}
          {showAttachments && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-around animate-in slide-in-from-bottom-2 duration-150">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-white cursor-pointer transition-colors border border-transparent hover:border-slate-200"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-800">Upload Image</div>
                  <div className="text-[10px] text-slate-500">PNG, JPG, or Screenshot</div>
                </div>
              </div>

              <div 
                onClick={() => docInputRef.current?.click()}
                className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-white cursor-pointer transition-colors border border-transparent hover:border-slate-200"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-800">Upload Document</div>
                  <div className="text-[10px] text-slate-500">PDF, Invoice, Receipt</div>
                </div>
              </div>
            </div>
          )}

          {/* Hidden file inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileUpload(e, 'image')}
          />
          <input
            ref={docInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            className="hidden"
            onChange={(e) => handleFileUpload(e, 'document')}
          />

        </div>
      </footer>

      {/* ========================================================================= */}
      {/* 5. MODALS & DIALOGS                                                       */}
      {/* ========================================================================= */}

      {/* End Chat Confirmation Modal */}
      <Dialog open={showEndChatModal} onOpenChange={setShowEndChatModal}>
        <DialogContent className="max-w-xs sm:max-w-sm bg-white rounded-2xl p-6 text-center shadow-2xl">
          <DialogHeader className="pt-1">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-2">
              <Headphones className="w-6 h-6" />
            </div>
            <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 text-center">
              End Support Session?
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 text-center mt-1 leading-relaxed">
              Are you sure you want to end your current session with World Bank Priority Support?
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-center gap-2.5 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowEndChatModal(false)}
              className="flex-1 rounded-xl text-xs font-semibold"
            >
              Continue Chat
            </Button>
            <Button
              type="button"
              onClick={handleEndChatConfirm}
              className="flex-1 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
            >
              End Session
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rate Support Modal */}
      <Dialog open={showRateModal} onOpenChange={setShowRateModal}>
        <DialogContent className="max-w-xs sm:max-w-sm bg-white rounded-2xl p-6 text-center">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 text-center">
              Rate Support Experience
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 text-center">
              How satisfied are you with World Bank Priority Support today?
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-center gap-2 py-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setSelectedRating(star)}
                className="p-1 cursor-pointer hover:scale-110 transition-transform"
              >
                <Star
                  className={`w-7 h-7 ${
                    star <= selectedRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
          </div>

          <Button
            type="button"
            onClick={handleRateSubmit}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl"
          >
            Submit Feedback
          </Button>
        </DialogContent>
      </Dialog>

      {/* Transaction Reference Modal */}
      <Dialog open={showTxModal} onOpenChange={setShowTxModal}>
        <DialogContent className="max-w-sm bg-white rounded-2xl p-5">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold text-slate-900">
              Attach Transaction Reference
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Select a recent settlement to share with World Bank Support.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 pt-2 max-h-60 overflow-y-auto">
            {[
              { desc: "Morgan Stanley Inward Wire Clearance", amount: "+$12,500.00", date: "Oct 3, 2026" },
              { desc: "Domestic Wire Transfer", amount: "-$4,850.00", date: "Oct 2, 2026" },
              { desc: "Apple Park Campus Virtual Card", amount: "-$2,499.00", date: "Sep 30, 2026" }
            ].map((tx, idx) => (
              <div
                key={idx}
                onClick={() => handleSelectTransaction(tx.desc, tx.amount)}
                className="p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 cursor-pointer flex items-center justify-between text-xs transition-colors"
              >
                <div>
                  <span className="font-bold text-slate-800 block">{tx.desc}</span>
                  <span className="text-[10px] text-slate-400">{tx.date}</span>
                </div>
                <span className="font-bold font-mono text-slate-900">{tx.amount}</span>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Ticket Modal */}
      <Dialog open={showTicketModal} onOpenChange={setShowTicketModal}>
        <DialogContent className="max-w-xs bg-white rounded-2xl p-5 text-center">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-2">
            <TicketIcon className="w-6 h-6" />
          </div>
          <DialogTitle className="text-sm font-bold text-slate-900">
            Case Reference #WB-TKT-30219
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 mt-1 leading-relaxed">
            Your live session is officially logged under World Bank Priority Case #WB-TKT-30219. Verified Treasury Clearance.
          </DialogDescription>
          <Button
            onClick={() => setShowTicketModal(false)}
            className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
          >
            Understood
          </Button>
        </DialogContent>
      </Dialog>

    </div>
  );
}
