import prisma from '../config/database';
import { Prisma, ApiKey, ApiKeyStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export interface CreateApiKeyData {
  name: string;
  description?: string;
  userId: string;
  expiresAt?: Date;
  rateLimit?: number;
}

export class ApiKeyRepository {
  generateKey(): string {
    return `cc_${uuidv4().replace(/-/g, '')}`;
  }

  async findById(id: string): Promise<ApiKey | null> {
    return prisma.apiKey.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async findByKey(key: string): Promise<ApiKey | null> {
    return prisma.apiKey.findUnique({
      where: { key },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            role: true,
            isActive: true,
          },
        },
      },
    });
  }

  async create(data: CreateApiKeyData): Promise<ApiKey> {
    return prisma.apiKey.create({
      data: {
        key: this.generateKey(),
        name: data.name,
        description: data.description,
        userId: data.userId,
        expiresAt: data.expiresAt,
        rateLimit: data.rateLimit || 100,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });
  }

  async revoke(id: string): Promise<ApiKey> {
    return prisma.apiKey.update({
      where: { id },
      data: { status: ApiKeyStatus.REVOKED },
    });
  }

  async delete(id: string): Promise<ApiKey> {
    return prisma.apiKey.delete({
      where: { id },
    });
  }

  async findByUserId(userId: string): Promise<ApiKey[]> {
    return prisma.apiKey.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateLastUsed(id: string): Promise<void> {
    const apiKey = await this.findById(id);
    if (!apiKey) return;

    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    const shouldReset = !apiKey.lastUsedAt || apiKey.lastUsedAt < fifteenMinutesAgo;

    await prisma.apiKey.update({
      where: { id },
      data: {
        lastUsedAt: new Date(),
        // Reset counter if window has passed, otherwise increment
        requestCount: shouldReset ? 1 : { increment: 1 },
      },
    });
  }

  async isValid(key: string): Promise<{ valid: boolean; apiKey: ApiKey | null; reason?: string }> {
    const apiKey = await this.findByKey(key);

    if (!apiKey) {
      return { valid: false, apiKey: null, reason: 'API key not found' };
    }

    if (apiKey.status !== ApiKeyStatus.ACTIVE) {
      return { valid: false, apiKey, reason: `API key is ${apiKey.status.toLowerCase()}` };
    }

    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
      await this.revoke(apiKey.id);
      return { valid: false, apiKey, reason: 'API key has expired' };
    }

    const user = apiKey.user as any;
    if (!user.isActive) {
      return { valid: false, apiKey, reason: 'User account is deactivated' };
    }

    return { valid: true, apiKey };
  }

  async resetRequestCount(id: string): Promise<void> {
    await prisma.apiKey.update({
      where: { id },
      data: { requestCount: 0 },
    });
  }

  async getStats(userId: string): Promise<{
    total: number;
    active: number;
    revoked: number;
    expired: number;
  }> {
    const [total, active, revoked, expired] = await Promise.all([
      prisma.apiKey.count({ where: { userId } }),
      prisma.apiKey.count({ where: { userId, status: ApiKeyStatus.ACTIVE } }),
      prisma.apiKey.count({ where: { userId, status: ApiKeyStatus.REVOKED } }),
      prisma.apiKey.count({ where: { userId, status: ApiKeyStatus.EXPIRED } }),
    ]);

    return { total, active, revoked, expired };
  }
}

export const apiKeyRepository = new ApiKeyRepository();
export default apiKeyRepository;
