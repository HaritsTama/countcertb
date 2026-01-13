import { Request, Response, NextFunction } from 'express';
import { Role, User } from '@prisma/client';
import { authService } from '../services/authService';
import { apiKeyService } from '../services/apiKeyService';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import { userRepository } from '../repositories/userRepository';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: Omit<User, 'password'>;
      apiKey?: any;
    }
  }
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    // Check for Bearer token in Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
    
    // Check for token in HttpOnly cookie (fallback)
    if (!token && req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      const payload = authService.verifyToken(token);
      
      const user = await userRepository.findById(payload.userId);
      if (!user) {
        throw new UnauthorizedError('User not found');
      }
      
      if (!user.isActive) {
        throw new UnauthorizedError('Account is deactivated');
      }
      
      const { password: _, ...userWithoutPassword } = user;
      req.user = userWithoutPassword as Omit<User, 'password'>;
      return next();
    }

    // Check for API key
    const apiKey = req.headers['x-api-key'] as string;
    if (apiKey) {
      const result = await apiKeyService.validateApiKey(apiKey);
      if (!result.valid || !result.apiKey) {
        throw new UnauthorizedError(result.reason || 'Invalid API key');
      }

      // Check rate limit
      await apiKeyService.checkRateLimit(result.apiKey);
      
      // Track usage
      await apiKeyService.trackUsage(result.apiKey.id);

      const user = await userRepository.findById(result.apiKey.userId);
      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      const { password: _, ...userWithoutPassword } = user;
      req.user = userWithoutPassword as Omit<User, 'password'>;
      req.apiKey = result.apiKey;
      return next();
    }

    throw new UnauthorizedError('No authentication provided');
  } catch (error) {
    next(error);
  }
};

export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Check for Bearer token
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const payload = authService.verifyToken(token);
        const user = await userRepository.findById(payload.userId);
        if (user && user.isActive) {
          const { password: _, ...userWithoutPassword } = user;
          req.user = userWithoutPassword as Omit<User, 'password'>;
        }
      } catch {
        // Token invalid, continue without user
      }
    }

    // Check for API key
    const apiKey = req.headers['x-api-key'] as string;
    if (apiKey && !req.user) {
      try {
        const result = await apiKeyService.validateApiKey(apiKey);
        if (result.valid && result.apiKey) {
          const user = await userRepository.findById(result.apiKey.userId);
          if (user) {
            const { password: _, ...userWithoutPassword } = user;
            req.user = userWithoutPassword as Omit<User, 'password'>;
            req.apiKey = result.apiKey;
          }
        }
      } catch {
        // API key invalid, continue without user
      }
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }

    next();
  };
};

export const requireAdmin = requireRole(Role.ADMIN);
