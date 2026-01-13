import { ApiKey } from '@prisma/client';
import { apiKeyRepository } from '../repositories/apiKeyRepository';
import { NotFoundError, ForbiddenError, RateLimitError } from '../utils/errors';
import { CreateApiKeyInput } from '../utils/validators';

export class ApiKeyService {
  async createApiKey(data: CreateApiKeyInput, userId: string): Promise<ApiKey> {
    return apiKeyRepository.create({
      name: data.name,
      description: data.description,
      userId,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
      rateLimit: data.rateLimit,
    });
  }

  async getApiKeys(userId: string): Promise<ApiKey[]> {
    return apiKeyRepository.findByUserId(userId);
  }

  async getApiKeyById(id: string, userId: string): Promise<ApiKey> {
    const apiKey = await apiKeyRepository.findById(id);
    if (!apiKey) {
      throw new NotFoundError('API Key');
    }

    if (apiKey.userId !== userId) {
      throw new ForbiddenError('Not authorized to access this API key');
    }

    return apiKey;
  }

  async revokeApiKey(id: string, userId: string): Promise<ApiKey> {
    const apiKey = await apiKeyRepository.findById(id);
    if (!apiKey) {
      throw new NotFoundError('API Key');
    }

    if (apiKey.userId !== userId) {
      throw new ForbiddenError('Not authorized to revoke this API key');
    }

    return apiKeyRepository.revoke(id);
  }

  async deleteApiKey(id: string, userId: string): Promise<ApiKey> {
    const apiKey = await apiKeyRepository.findById(id);
    if (!apiKey) {
      throw new NotFoundError('API Key');
    }

    if (apiKey.userId !== userId) {
      throw new ForbiddenError('Not authorized to delete this API key');
    }

    return apiKeyRepository.delete(id);
  }

  async validateApiKey(key: string): Promise<{ valid: boolean; apiKey: ApiKey | null; reason?: string }> {
    return apiKeyRepository.isValid(key);
  }

  async trackUsage(id: string): Promise<void> {
    await apiKeyRepository.updateLastUsed(id);
  }

  async checkRateLimit(apiKey: ApiKey): Promise<boolean> {
    // Time-based rate limiting with 15-minute window
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    
    // If last used was more than 15 minutes ago, reset is automatic
    // We use requestCount as requests in current window
    const shouldReset = !apiKey.lastUsedAt || apiKey.lastUsedAt < fifteenMinutesAgo;
    
    if (!shouldReset && apiKey.requestCount >= apiKey.rateLimit) {
      throw new RateLimitError(
        `Rate limit exceeded. Maximum ${apiKey.rateLimit} requests per 15 minutes. ` +
        `Resets at ${new Date(apiKey.lastUsedAt!.getTime() + 15 * 60 * 1000).toISOString()}`
      );
    }
    
    return true;
  }

  async getStats(userId: string): Promise<{
    total: number;
    active: number;
    revoked: number;
    expired: number;
  }> {
    return apiKeyRepository.getStats(userId);
  }
}

export const apiKeyService = new ApiKeyService();
export default apiKeyService;
