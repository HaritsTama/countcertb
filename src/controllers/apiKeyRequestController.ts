import { Request, Response, NextFunction } from 'express';
import { apiKeyRequestService } from '../services/apiKeyRequestService';
import { sendSuccess } from '../utils/response';

export class ApiKeyRequestController {
  // User endpoints
  async createRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const request = await apiKeyRequestService.createRequest(req.body, req.user!.id);
      sendSuccess(res, request, 'API key request submitted successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async getMyRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const requests = await apiKeyRequestService.getMyRequests(req.user!.id);
      sendSuccess(res, requests, 'API key requests retrieved');
    } catch (error) {
      next(error);
    }
  }

  async getRequestById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const isAdmin = req.user!.role === 'ADMIN';
      const request = await apiKeyRequestService.getRequestById(
        req.params.id,
        req.user!.id,
        isAdmin
      );
      sendSuccess(res, request, 'API key request retrieved');
    } catch (error) {
      next(error);
    }
  }

  async cancelRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await apiKeyRequestService.cancelRequest(req.params.id, req.user!.id);
      sendSuccess(res, null, 'API key request cancelled');
    } catch (error) {
      next(error);
    }
  }

  // Admin endpoints
  async getAllRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, page, limit } = req.query;
      const result = await apiKeyRequestService.getAllRequests({
        status: status as any,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      sendSuccess(res, result.requests, 'API key requests retrieved', 200, {
        total: result.total,
        page: page ? parseInt(page as string) : 1,
        limit: limit ? parseInt(limit as string) : 20,
        totalPages: Math.ceil(result.total / (limit ? parseInt(limit as string) : 20)),
      });
    } catch (error) {
      next(error);
    }
  }

  async getPendingRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const requests = await apiKeyRequestService.getPendingRequests();
      sendSuccess(res, requests, 'Pending API key requests retrieved');
    } catch (error) {
      next(error);
    }
  }

  async processRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, adminNote, rateLimit, expiresAt } = req.body;
      const result = await apiKeyRequestService.processRequest(
        req.params.id,
        { status, adminNote, rateLimit, expiresAt },
        req.user!.id
      );
      
      const message = status === 'APPROVED' 
        ? 'API key request approved and key created' 
        : 'API key request rejected';
      
      sendSuccess(res, result, message);
    } catch (error) {
      next(error);
    }
  }

  async getRequestStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await apiKeyRequestService.getStats();
      sendSuccess(res, stats, 'API key request stats retrieved');
    } catch (error) {
      next(error);
    }
  }
}

export const apiKeyRequestController = new ApiKeyRequestController();
export default apiKeyRequestController;
