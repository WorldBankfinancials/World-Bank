import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  X, 
  Send, 
  MessageCircle, 
  Loader2, 
  Trash2, 
  Check, 
  CheckCheck, 
  RefreshCw, 
  ShieldCheck, 
  Sparkles,
  PhoneCall,
  Clock,
  Lock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: Date;
  isRead?: boolean;
}

interface LiveChatProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const QUICK_INQUIRIES = [
  "Verify recent wire transfer",
  "Card limit increase request",
  "Transaction authorization PIN assistance",
  "SWIFT MT103 confirmation advice"
];

export default function LiveChat({ isOpen = true, onClose }: LiveChatProps) {
  const { toast } = useToast();
  const { user, userProfile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      sender: 'agent',
      text: `Hello ${userProfile?.fullName || 'World Bank Client'}, welcome to World Bank Priority Treasury Support. How may we assist you with your account, transfers, or banking services today?`,
      timestamp: new Date(),
      isRead: true
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const userId = userProfile?.id || user?.id || '1';
  const sessionId = `session_${userId}`;

  // Fetch messages from server
  const fetchMessages = useCallback(async () => {
    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const response = await authenticatedFetch(`/api/messages/session/${sessionId}`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const mapped: Message[] = data.map((m: any) => ({
            id: String(m.id),
            sender: m.senderRole === 'customer' || m.sender_role === 'customer' ? 'user' : 'agent',
            text: m.content || '',
            timestamp: new Date(m.createdAt || m.created_at || Date.now()),
            isRead: !!m.isRead || !!m.is_read
          }));
          setMessages(prev => {
            // Keep welcome message if present
            const welcome = prev.filter(x => x.id.startsWith('welcome-'));
            const nonWelcome = mapped.filter(x => !x.id.startsWith('welcome-'));
            return [...welcome, ...nonWelcome];
          });
        }
      }
    } catch (_) {}
  }, [sessionId]);

  useEffect(() => {
    if (!isOpen) return;
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [isOpen, fetchMessages]);

  // Realtime subscription via Supabase
  useEffect(() => {
    if (!isOpen || !userId) return;

    const channel = supabase
      .channel(`customer_inbox:${userId}`)
      .on('broadcast', { event: 'agent_message' }, (payload: any) => {
        if (payload?.payload) {
          const m = payload.payload;
          setMessages(prev => {
            if (prev.some(x => x.id === String(m.id))) return prev;
            return [...prev, {
              id: String(m.id),
              sender: 'agent',
              text: m.content || '',
              timestamp: new Date(m.createdAt || Date.now()),
              isRead: true
            }];
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isOpen, userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = useCallback(async (customText?: string) => {
    const text = (customText || inputText).trim();
    if (!text || sending) return;

    if (!customText) setInputText('');
    setSending(true);

    const tempId = `temp_${Date.now()}`;
    const userMsg: Message = {
      id: tempId,
      sender: 'user',
      text,
      timestamp: new Date(),
      isRead: false
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      const { authenticatedFetch } = await import('@/lib/queryClient');
      const response = await authenticatedFetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, content: text, sessionId, recipientId: 'admin' })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.message) {
          setMessages(prev => prev.map(m => m.id === tempId ? {
            ...m,
            id: String(data.message.id),
            isRead: true
          } : m));
        }
      }

    } catch (_) {
      toast({ title: 'Connection Notice', description: 'Message queued for Treasury dispatch.' });
    } finally {
      setSending(false);
    }
  }, [inputText, sending, sessionId, toast]);

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'agent',
        text: `Conversation restarted. World Bank Priority Treasury Support Desk is ready to assist you.`,
        timestamp: new Date(),
        isRead: true
      }
    ]);
    toast({ title: "Chat Refreshed", description: "Cleared local chat session." });
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className="w-full max-w-lg h-[560px] max-h-[88vh] flex flex-col shadow-2xl rounded-2xl sm:rounded-3xl overflow-hidden my-auto animate-in zoom-in-95 duration-150">
        <Card className="rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-700/40 bg-white h-full flex flex-col shadow-2xl">
          {/* Header */}
          <CardHeader className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white p-3.5 sm:p-4 flex items-center justify-between flex-shrink-0 border-b border-white/10">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600/30 flex items-center justify-center border border-blue-400/30 text-white">
                <ShieldCheck className="w-5 h-5 text-blue-300" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <CardTitle className="text-white text-sm font-bold tracking-tight">World Bank Treasury Support</CardTitle>
                  <Badge variant="outline" className="bg-emerald-500/20 text-emerald-300 border-emerald-400/30 text-[9px] py-0 px-1 font-mono">
                    Active
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>World Bank • Priority Client Services</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button 
                onClick={handleClearChat} 
                variant="ghost" 
                size="sm" 
                className="text-white/70 hover:text-white hover:bg-white/10 h-8 w-8 p-0 cursor-pointer rounded-lg" 
                title="Reset conversation"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
              {onClose && (
                <Button 
                  onClick={onClose} 
                  variant="ghost" 
                  size="sm" 
                  className="text-white hover:bg-white/10 h-8 w-8 p-0 cursor-pointer rounded-lg"
                  aria-label="Close live chat"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardHeader>

          {/* Security & Verification Banner */}
          <div className="bg-blue-50/80 px-3.5 py-1.5 border-b border-blue-100 flex items-center justify-between text-[11px] text-blue-900">
            <span className="font-semibold flex items-center gap-1">
              <Lock className="w-3 h-3 text-blue-700" />
              <span>End-to-End Encrypted Session</span>
            </span>
            <span className="text-slate-500 font-medium">Verified Channel</span>
          </div>

          {/* Message Area */}
          <div className="flex flex-col flex-1 bg-slate-50 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  {msg.sender === 'agent' && (
                    <span className="text-[10px] text-slate-500 font-semibold mb-0.5 ml-1">
                      Treasury Officer
                    </span>
                  )}
                  <div 
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs shadow-xs break-words ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                    }`}
                  >
                    <p className="leading-relaxed font-normal">{msg.text}</p>
                    <div className={`flex items-center justify-end gap-1 text-[10px] mt-1 ${
                      msg.sender === 'user' ? 'text-blue-200' : 'text-slate-400'
                    }`}>
                      <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {msg.sender === 'user' && (
                        <span className="flex items-center ml-0.5">
                          <CheckCheck className="w-3 h-3 text-emerald-300" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center space-x-1.5 text-slate-400 text-xs p-2 bg-white rounded-xl border border-slate-200 w-fit">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[10px] text-slate-500 ml-1">Officer is typing...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Quick Inquiries */}
            <div className="p-2 bg-slate-100/80 border-t border-slate-200 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-1.5">
              {QUICK_INQUIRIES.map((inquiry, idx) => (
                <button
                  key={`chip-${idx}`}
                  onClick={() => handleSendMessage(inquiry)}
                  className="text-[10px] font-medium bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 rounded-full px-2.5 py-1 transition-colors flex-shrink-0 cursor-pointer"
                >
                  {inquiry}
                </button>
              ))}
            </div>

            {/* Input Box */}
            <div className="bg-white p-2.5 sm:p-3 border-t border-slate-200 flex-shrink-0">
              <div className="flex gap-2">
                <Input
                  ref={inputRef}
                  placeholder="Type your message to Treasury support..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  disabled={sending}
                  className="border-slate-200 focus:border-blue-500 text-xs h-10 rounded-xl"
                />
                <Button
                  onClick={() => handleSendMessage()}
                  disabled={!inputText.trim() || sending}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 h-10 rounded-xl cursor-pointer"
                  size="sm"
                >
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
