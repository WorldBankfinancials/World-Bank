import fs from 'fs';
import path from 'path';

export interface ChatMessage {
  id: string;
  senderId: string | number;
  senderName: string;
  senderRole: 'customer' | 'admin';
  recipientId: string | number;
  recipientRole: 'customer' | 'admin';
  content: string;
  sessionId: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
}

const CACHE_FILE = path.join(process.cwd(), '.chat_messages.json');

class ChatStore {
  private messages: ChatMessage[] = [];

  constructor() {
    this.loadFromDisk();
    if (this.messages.length === 0) {
      // Seed initial helpful message for customer 1 and 2
      this.messages.push({
        id: 'msg_welcome_sys',
        senderId: 1,
        senderName: 'World Bank Treasury Officer',
        senderRole: 'admin',
        recipientId: 'all',
        recipientRole: 'customer',
        content: 'Welcome to World Bank VIP Private Banking Support. A dedicated officer is on standby 24/7 to assist with wire clearances, fund transfers, and ledger inquiries.',
        sessionId: 'session_default',
        isRead: true,
        createdAt: new Date(Date.now() - 3600000).toISOString()
      });
    }
  }

  private loadFromDisk() {
    try {
      if (fs.existsSync(CACHE_FILE)) {
        const data = fs.readFileSync(CACHE_FILE, 'utf-8');
        this.messages = JSON.parse(data);
      }
    } catch (e) {
      this.messages = [];
    }
  }

  private saveToDisk() {
    try {
      fs.writeFileSync(CACHE_FILE, JSON.stringify(this.messages, null, 2), 'utf-8');
    } catch (e) {
      console.warn('Could not save chat cache to disk:', e);
    }
  }

  public getSessionMessages(sessionId: string): ChatMessage[] {
    return this.messages
      .filter(m => m.sessionId === sessionId || m.sessionId === 'session_default')
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  public addMessage(msg: {
    senderId: string | number;
    senderName: string;
    senderRole: 'customer' | 'admin';
    recipientId: string | number;
    recipientRole: 'customer' | 'admin';
    content: string;
    sessionId?: string;
  }): ChatMessage {
    const finalSessionId = msg.sessionId || (msg.senderRole === 'customer' ? `session_${msg.senderId}` : `session_${msg.recipientId}`);
    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      senderId: msg.senderId,
      senderName: msg.senderName,
      senderRole: msg.senderRole,
      recipientId: msg.recipientId,
      recipientRole: msg.recipientRole,
      content: msg.content.trim(),
      sessionId: finalSessionId,
      isRead: false,
      createdAt: new Date().toISOString()
    };

    this.messages.push(newMessage);
    this.saveToDisk();
    return newMessage;
  }

  public deleteMessage(id: string): boolean {
    const idx = this.messages.findIndex(m => m.id === id);
    if (idx !== -1) {
      this.messages.splice(idx, 1);
      this.saveToDisk();
      return true;
    }
    return false;
  }

  public clearSession(sessionId: string): boolean {
    this.messages = this.messages.filter(m => m.sessionId !== sessionId && m.sessionId !== 'session_default');
    this.saveToDisk();
    return true;
  }

  public markSessionAsRead(sessionId: string, readerRole: 'customer' | 'admin'): number {
    let count = 0;
    const now = new Date().toISOString();
    for (const m of this.messages) {
      if ((m.sessionId === sessionId || m.sessionId === 'session_default') && m.senderRole !== readerRole && !m.isRead) {
        m.isRead = true;
        m.readAt = now;
        count++;
      }
    }
    if (count > 0) this.saveToDisk();
    return count;
  }

  public markMessageAsRead(id: string): boolean {
    const msg = this.messages.find(m => m.id === id);
    if (msg) {
      msg.isRead = true;
      msg.readAt = new Date().toISOString();
      this.saveToDisk();
      return true;
    }
    return false;
  }

  public getActiveSessions() {
    const sessionsMap = new Map<string, { lastMessage: ChatMessage; unreadForAdmin: number }>();
    for (const m of this.messages) {
      if (m.sessionId === 'session_default') continue;
      const existing = sessionsMap.get(m.sessionId);
      const isNewer = !existing || new Date(m.createdAt).getTime() > new Date(existing.lastMessage.createdAt).getTime();
      const unreadInc = (m.senderRole === 'customer' && !m.isRead) ? 1 : 0;
      sessionsMap.set(m.sessionId, {
        lastMessage: isNewer ? m : (existing?.lastMessage || m),
        unreadForAdmin: (existing?.unreadForAdmin || 0) + unreadInc
      });
    }

    return Array.from(sessionsMap.entries()).map(([sessionId, info]) => {
      const customerId = sessionId.replace('session_', '');
      return {
        id: sessionId,
        customerId,
        lastMessage: info.lastMessage,
        unreadForAdmin: info.unreadForAdmin
      };
    });
  }
}

export const chatStore = new ChatStore();
