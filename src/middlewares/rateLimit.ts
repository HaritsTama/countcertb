import rateLimit from 'express-rate-limit';
import config from '../config';

export const apiRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  // Skip rate limiting if:
  // 1. User is authenticated (req.user exists from authenticate middleware)
  // 2. Valid API key in header (checked by authenticate middleware)
  // 3. Valid auth token in cookie or header
  skip: (req) => {
    // Check if user is already authenticated
    if (req.user) return true;
    
    // Check for authentication token or API key
    const hasAuthToken = req.headers.authorization?.startsWith('Bearer ') || req.cookies?.accessToken;
    const hasApiKey = !!req.headers['x-api-key'];
    
    return hasAuthToken || hasApiKey;
  },
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 attempts per window
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts, please try again later.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const strictRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please slow down.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});
