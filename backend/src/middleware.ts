import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';

// cors config helper - defined early so it can be used by other middleware
const getAllowedOrigins = (): string[] => {
  const origins: string[] = [];

  // Always allow localhost for development
  origins.push('http://localhost:5173');
  origins.push('http://localhost:3000');

  // Add production frontend URL from environment variable
  if (process.env.FRONTEND_URL) {
    origins.push(process.env.FRONTEND_URL);
  }

  // Add feature/preview frontend URL from environment variable
  if (process.env.FRONTEND_FEATURE_URL) {
    origins.push(process.env.FRONTEND_FEATURE_URL);
  }

  // Add Vercel frontend URL (hardcoded for your production deployment)
  origins.push('https://empire-compass.vercel.app');
  origins.push('https://empire-compass.tib.eu');

  return origins;
};

const isVercelPreviewUrl = (origin: string): boolean => {
  try {
    const url = new URL(origin);
    // Allow any .vercel.app domain (includes preview and feature branches)
    return (
      url.hostname.endsWith('.vercel.app') || url.hostname.endsWith('.vercel')
    );
  } catch {
    return false;
  }
};

// rate limit
export const createRateLimiter = (
  windowMs: number = 5 * 60 * 1000, // 5 minutes
  max: number = 2000
) => {
  return rateLimit({
    windowMs,
    max, // 100 requests per windowMs
    message: {
      error: 'Too many requests from this IP, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

export const validateApiKey = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const apiKey = req.headers['x-api-key'] || req.headers['authorization'];
  const origin = req.headers.origin;

  // Allow requests from trusted frontend origins without API key
  const allowedOrigins = getAllowedOrigins();
  // Case-insensitive origin matching
  const isTrustedOrigin =
    origin &&
    (allowedOrigins.some(
      (allowedOrigin) => allowedOrigin.toLowerCase() === origin.toLowerCase()
    ) ||
      isVercelPreviewUrl(origin));

  // In production, require API key OR trusted origin
  if (process.env.NODE_ENV === 'production') {
    if (!apiKey && !isTrustedOrigin) {
      // Log for debugging (remove in production if needed)
      console.log('API key validation failed:', {
        hasApiKey: !!apiKey,
        origin,
        allowedOrigins,
        isTrustedOrigin,
      });
      return res.status(401).json({
        error: 'API key required or request must come from trusted origin',
      });
    }
  }

  // In development, allow all requests
  next();
};

// request validation
export const validateGenerateTextRequest = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { prompt, provider, temperature, maxTokens } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    return res
      .status(400)
      .json({ error: 'Prompt is required and must be a string' });
  }

  if (prompt.length > 300000) {
    return res
      .status(400)
      .json({ error: 'Prompt too long (max 300000 characters)' });
  }

  const allowedProviders = [
    'openai',
    'groq',
    'mistral',
    'google',
    'openrouter',
  ];
  if (provider && !allowedProviders.includes(provider)) {
    return res.status(400).json({
      error: `Invalid provider. Must be one of: ${allowedProviders.join(', ')}`,
    });
  }

  if (provider === 'openrouter') {
    const h = req.headers['x-openrouter-api-key'];
    const headerKey =
      typeof h === 'string'
        ? h.trim()
        : Array.isArray(h) && h[0]
          ? String(h[0]).trim()
          : '';
    const envKey = (process.env.OPENAI_API_KEY || '')
      .trim()
      .replace(/^["']|["']$/g, '');
    if (!headerKey && !envKey) {
      return res.status(400).json({
        error:
          'OpenRouter API key is required (send x-openrouter-api-key header or set OPENAI_API_KEY)',
      });
    }
  }

  if (
    temperature !== undefined &&
    (typeof temperature !== 'number' || temperature < 0 || temperature > 2)
  ) {
    return res
      .status(400)
      .json({ error: 'Temperature must be a number between 0 and 2' });
  }

  if (
    maxTokens !== undefined &&
    (typeof maxTokens !== 'number' || maxTokens < 1 || maxTokens > 8000)
  ) {
    return res
      .status(400)
      .json({ error: 'Max tokens must be a number between 1 and 8000' });
  }

  next();
};

// cors config
export const corsOptions = {
  origin: (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void
  ) => {
    const allowedOrigins = getAllowedOrigins();

    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      return callback(null, true);
    }

    // Case-insensitive origin matching
    const isAllowed = allowedOrigins.some(
      (allowedOrigin) => allowedOrigin.toLowerCase() === origin.toLowerCase()
    );

    if (isAllowed) {
      callback(null, true);
    } else if (isVercelPreviewUrl(origin)) {
      // Allow any Vercel preview/feature branch URL
      callback(null, true);
    } else {
      // In development, be more permissive
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`CORS: Allowing origin ${origin} in development mode`);
        callback(null, true);
      } else {
        console.warn(`CORS: Blocked origin ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'x-api-key',
    'x-user-id',
    'x-user-email',
    'x-openrouter-api-key',
  ],
};

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // Express only treats a handler as an error handler when it declares 4 params
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
) => {
  console.error('Error:', err);

  if (err.message.includes('API key is not configured')) {
    return res
      .status(500)
      .json({ error: 'AI service not properly configured' });
  }

  if (err.message.includes('rate limit')) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  res.status(500).json({ error: 'Internal server error' });
};
