import { verifySupabaseIntegration, startSupabaseKeepAlive } from './database-verification';
import express, { type Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { registerFixedRoutes } from "./fix-routes";
import { setupVite, serveStatic, log } from "./vite";
import { WebSocketServer } from "ws";
import { setupLiveChatWebSocket } from "./supabase-live-chat";
import { generalRateLimiter } from "./rate-limiter";

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: false, limit: '50mb' }));

// Scoped CORS for API access (avoid wildcard origins on authenticated banking endpoints)
app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  const extraAllowed = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const isAllowedOrigin = (candidate: string): boolean => {
    if (!candidate) return false;
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
      if (host && parsed.host === String(host)) return true;
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') return true;
      if (parsed.hostname.endsWith('.run.app') || parsed.hostname.endsWith('.vercel.app')) return true;
      if (process.env.APP_URL && candidate === process.env.APP_URL) return true;
      return extraAllowed.includes(candidate);
    } catch {
      return false;
    }
  };

  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token, X-Requested-With, X-Client-Info, Apikey');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

// SECURITY: Add security headers middleware with nonce-based CSP
app.use((req: Request, res: Response, next: NextFunction) => {
  const nonce = crypto.randomBytes(16).toString('base64');
  res.locals.nonce = nonce;

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '1; mode=block');

  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  // CSRF protection: verify same-origin header, custom request header, CSRF token, or Bearer auth on mutations
  const method = req.method.toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && req.path.startsWith('/api/')) {
    const csrfToken = req.headers['x-csrf-token'];
    const sessionToken = req.headers['x-session-id'];
    const authHeader = req.headers.authorization;
    const origin = req.headers.origin;
    const requestHost = String(req.headers['x-forwarded-host'] || req.headers.host || '');
    let sameOrigin = false;
    if (origin && requestHost) {
      try {
        sameOrigin = new URL(origin).host === requestHost;
      } catch {
        sameOrigin = false;
      }
    }
    const hasValidCsrf = Boolean(
      csrfToken ||
      sessionToken ||
      req.headers['x-requested-with'] ||
      authHeader?.startsWith('Bearer ') ||
      sameOrigin
    );
    const isAuthEndpoint =
      req.path === '/api/auth/login' ||
      req.path === '/api/admin/login' ||
      req.path === '/api/admin/verify-stepup' ||
      req.path === '/api/auth/register-complete' ||
      req.path === '/api/auth/register';
    if (!isAuthEndpoint && !hasValidCsrf) {
      return res.status(403).json({ error: 'CSRF token required' });
    }
  }

  // Content Security Policy
  let supabaseHost = '';
  try {
    const rawSupabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
    if (rawSupabaseUrl) supabaseHost = new URL(rawSupabaseUrl).host;
  } catch {
    supabaseHost = '';
  }
  const requestHost = req.headers.host || '';
  const productionWs = requestHost ? `wss://${requestHost} ws://${requestHost}` : '';
  const isDev = process.env.NODE_ENV !== 'production';
  const supabaseConnect = supabaseHost ? `https://${supabaseHost} wss://${supabaseHost} ` : '';
  const supabaseImg = supabaseHost ? `https://${supabaseHost} ` : '';
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    isDev ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:" : `script-src 'self' 'nonce-${nonce}'`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src 'self' ${supabaseConnect}https://*.supabase.co wss://*.supabase.co ws://localhost:* wss://localhost:* ws://0.0.0.0:* ${productionWs} https://api.coingecko.com https://finnhub.io`,
    `img-src 'self' data: blob: ${supabaseImg}https://*.supabase.co https://*.amazonaws.com https://api.dicebear.com`,
    "media-src 'self' blob: data:",
    "worker-src 'self' blob:",
    "frame-src 'self'",
    "frame-ancestors 'self' https://*.google.com https://*.googleapis.com https://*.run.app",
    "object-src 'none'",
  ].join('; '));

  // Prevent caching of authenticated banking responses
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  next();
});

// Apply general rate limiter to all API routes
app.use('/api/', generalRateLimiter);

// Structured request logging without capturing sensitive financial JSON payloads
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;

  res.on("finish", () => {
    if (path.startsWith("/api")) {
      const duration = Date.now() - start;
      log(`${req.method} ${path} ${res.statusCode} in ${duration}ms`);
    }
  });

  next();
});

(async () => {
  try {
    console.log("Starting server initialization...");
    verifySupabaseIntegration();
    console.log("Supabase integration verified.");
    startSupabaseKeepAlive();

    console.log("Registering routes...");
    const server = await registerFixedRoutes(app);
    console.log("Routes registered.");

    const wss = new WebSocketServer({ server, path: '/ws/chat' });
    setupLiveChatWebSocket(wss);

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = Number(err?.status || err?.statusCode) || 500;
      const safeMessage = status >= 500 ? "Internal Server Error" : (err?.message || "Request Error");
      console.error(`[Error] ${status}:`, err?.message || err);
      res.status(status).json({ error: safeMessage, message: safeMessage });
    });

    // Ensure all unmatched API requests return JSON 404 and NEVER fall through to Vite HTML SPA handler
    app.all('/api/*', (req: Request, res: Response) => {
      res.status(404).json({ error: `API route ${req.method} ${req.path} not found` });
    });

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (process.env.NODE_ENV !== "production") {
      console.log("Setting up Vite...");
      await setupVite(app, server);
      console.log("Vite setup complete.");
    } else {
      serveStatic(app);
    }

    // Bind strictly to port 3000 for AI Studio container proxy
    const PORT = 3000;
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error: any) {
    console.error(`FATAL ERROR DURING STARTUP: ${error.message}`);
    console.error("FATAL ERROR STACK:", error.stack);
    process.exit(1);
  }
})();
