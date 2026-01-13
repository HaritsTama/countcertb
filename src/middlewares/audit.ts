import { Request, Response, NextFunction } from 'express';
import { auditService } from '../services/auditService';

export const auditLogger = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const startTime = Date.now();

  // Store original end function
  const originalEnd = res.end;

  // Override end function to capture response
  res.end = function (chunk?: any, encoding?: any, cb?: any): Response {
    const responseTime = Date.now() - startTime;
    
    // Log the request asynchronously
    setImmediate(async () => {
      try {
        await auditService.log({
          action: `${req.method} ${req.path}`,
          method: req.method,
          endpoint: req.path,
          statusCode: res.statusCode,
          requestBody: req.body && Object.keys(req.body).length > 0 
            ? JSON.stringify(req.body) 
            : undefined,
          responseTime,
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.headers['user-agent'],
          userId: req.user?.id,
          apiKeyId: req.apiKey?.id,
        });
      } catch (error) {
        // Don't throw errors from audit logging
        console.error('Audit log error:', error);
      }
    });

    // Call original end function
    return originalEnd.call(this, chunk, encoding, cb);
  };

  next();
};
