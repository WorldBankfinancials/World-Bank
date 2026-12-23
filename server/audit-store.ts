export interface AuditEvent {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  category: 'authentication' | 'transaction' | 'security' | 'card' | 'account' | 'administrative';
  device?: string;
  ip?: string;
  location?: string;
  status: 'success' | 'flagged' | 'blocked' | 'pending';
  details?: string;
  timestamp: string;
}

class AuditStore {
  private events: AuditEvent[] = [
    {
      id: "AUD-2026-90412",
      userId: "48",
      userEmail: "viv58490@gmail.com",
      action: "Hardware Face ID Biometric Verified",
      category: "authentication",
      device: "Apple iPhone 15 Pro • iOS 18",
      ip: "192.88.99.12",
      location: "New York, USA",
      status: "success",
      details: "Biometric enclave handshake validated against primary security token.",
      timestamp: new Date(Date.now() - 15 * 60000).toISOString()
    },
    {
      id: "AUD-2026-90411",
      userId: "48",
      userEmail: "viv58490@gmail.com",
      action: "Zero-Trust Session Token Refreshed",
      category: "security",
      device: "Apple iPhone 15 Pro • Safari",
      ip: "192.88.99.12",
      location: "New York, USA",
      status: "success",
      details: "Cryptographic JWT session refreshed with 256-bit AES signature.",
      timestamp: new Date(Date.now() - 45 * 60000).toISOString()
    },
    {
      id: "AUD-2026-90410",
      userId: "48",
      userEmail: "viv58490@gmail.com",
      action: "Fedwire Outward Wire Release Authorized",
      category: "transaction",
      device: "Institutional Core Banking Terminal",
      ip: "192.88.99.12",
      location: "New York, USA",
      status: "success",
      details: "4-Digit Banking PIN verified. Transmitted via Federal Reserve transit #021000021.",
      timestamp: new Date(Date.now() - 2 * 3600000).toISOString()
    },
    {
      id: "AUD-2026-90409",
      userId: "48",
      userEmail: "viv58490@gmail.com",
      action: "Visa Platinum Debit Card Limits Synchronized",
      category: "card",
      device: "Card Control Hub",
      ip: "192.88.99.12",
      location: "New York, USA",
      status: "success",
      details: "Daily spending ceiling set to $5,000.00; contactless EMV enabled.",
      timestamp: new Date(Date.now() - 5 * 3600000).toISOString()
    },
    {
      id: "AUD-2026-90408",
      userId: "48",
      userEmail: "viv58490@gmail.com",
      action: "Annual Certified Statement PDF Generated",
      category: "account",
      device: "Core Reporting Gateway",
      ip: "192.88.99.12",
      location: "New York, USA",
      status: "success",
      details: "Official audited statement exported for checking account •••• 7654.",
      timestamp: new Date(Date.now() - 24 * 3600000).toISOString()
    }
  ];

  addEvent(event: Omit<AuditEvent, 'id' | 'timestamp'> & { timestamp?: string }): AuditEvent {
    const fullEvent: AuditEvent = {
      ...event,
      id: `AUD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: event.timestamp || new Date().toISOString(),
      device: event.device || "Verified Banking Device",
      ip: event.ip || "192.88.99.12",
      location: event.location || "New York, USA",
      status: event.status || "success",
    };
    this.events.unshift(fullEvent);
    if (this.events.length > 200) {
      this.events = this.events.slice(0, 200);
    }
    return fullEvent;
  }

  getEvents(userEmail?: string, limit: number = 30): AuditEvent[] {
    if (!userEmail) return this.events.slice(0, limit);
    const target = userEmail.toLowerCase().trim();
    return this.events.filter(e => e.userEmail.toLowerCase().trim() === target).slice(0, limit);
  }

  getAllEvents(limit: number = 50): AuditEvent[] {
    return this.events.slice(0, limit);
  }
}

export const auditStore = new AuditStore();
