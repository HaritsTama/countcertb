import { Request, Response, NextFunction } from 'express';
import { apiKeyService } from '../services/apiKeyService';
import { sendSuccess } from '../utils/response';

export class ApiKeyController {
  async getApiKeys(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const apiKeys = await apiKeyService.getApiKeys(req.user!.id);
      sendSuccess(res, apiKeys, 'API keys retrieved');
    } catch (error) {
      next(error);
    }
  }

  async getApiKeyById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const apiKey = await apiKeyService.getApiKeyById(req.params.id, req.user!.id);
      sendSuccess(res, apiKey, 'API key retrieved');
    } catch (error) {
      next(error);
    }
  }

  async createApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const apiKey = await apiKeyService.createApiKey(req.body, req.user!.id);
      sendSuccess(res, apiKey, 'API key created', 201);
    } catch (error) {
      next(error);
    }
  }

  async revokeApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const apiKey = await apiKeyService.revokeApiKey(req.params.id, req.user!.id);
      sendSuccess(res, apiKey, 'API key revoked');
    } catch (error) {
      next(error);
    }
  }

  async deleteApiKey(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await apiKeyService.deleteApiKey(req.params.id, req.user!.id);
      sendSuccess(res, null, 'API key deleted');
    } catch (error) {
      next(error);
    }
  }

  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await apiKeyService.getStats(req.user!.id);
      sendSuccess(res, stats, 'API key stats retrieved');
    } catch (error) {
      next(error);
    }
  }
}

export const apiKeyController = new ApiKeyController();
export default apiKeyController;
