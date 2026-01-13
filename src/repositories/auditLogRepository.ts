import prisma from '../config/database';
import { AuditLog, Prisma } from '@prisma/client';

export interface CreateAuditLogData {
  action: string;
  method: string;
  endpoint: string;
  statusCode: number;
  requestBody?: string;
  responseTime: number;
  ipAddress?: string;
  userAgent?: string;
  userId?: string;
  apiKeyId?: string;
}

export interface AuditLogQueryOptions {
  page?: number;
  limit?: number;
  userId?: string;
  apiKeyId?: string;
  action?: string;
  method?: string;
  startDate?: Date;
  endDate?: Date;
}

export class AuditLogRepository {
  async create(data: CreateAuditLogData): Promise<AuditLog> {
    return prisma.auditLog.create({
      data,
    });
  }

  async findAll(options: AuditLogQueryOptions = {}): Promise<{ logs: AuditLog[]; total: number }> {
    const {
      page = 1,
      limit = 50,
      userId,
      apiKeyId,
      action,
      method,
      startDate,
      endDate,
    } = options;

    const skip = (page - 1) * limit;

    const where: Prisma.AuditLogWhereInput = {
      ...(userId && { userId }),
      ...(apiKeyId && { apiKeyId }),
      ...(action && { action: { contains: action } }),
      ...(method && { method }),
      ...(startDate && { createdAt: { gte: startDate } }),
      ...(endDate && { createdAt: { lte: endDate } }),
    };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
          apiKey: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { logs, total };
  }

  async findByUserId(userId: string, limit: number = 50): Promise<AuditLog[]> {
    return prisma.auditLog.findMany({
      where: { userId },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getStats(options: { startDate?: Date; endDate?: Date } = {}): Promise<{
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
    requestsByMethod: Record<string, number>;
    requestsByEndpoint: { endpoint: string; count: number }[];
  }> {
    const { startDate, endDate } = options;

    const where: Prisma.AuditLogWhereInput = {
      ...(startDate && { createdAt: { gte: startDate } }),
      ...(endDate && { createdAt: { lte: endDate } }),
    };

    const [totalRequests, successfulRequests, failedRequests, avgResponseTime, methodStats] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.count({ where: { ...where, statusCode: { lt: 400 } } }),
      prisma.auditLog.count({ where: { ...where, statusCode: { gte: 400 } } }),
      prisma.auditLog.aggregate({
        where,
        _avg: { responseTime: true },
      }),
      prisma.auditLog.groupBy({
        by: ['method'],
        where,
        _count: { method: true },
      }),
    ]);

    const requestsByMethod: Record<string, number> = {};
    methodStats.forEach((stat) => {
      requestsByMethod[stat.method] = stat._count.method;
    });

    const endpointStats = await prisma.auditLog.groupBy({
      by: ['endpoint'],
      where,
      _count: { endpoint: true },
      orderBy: { _count: { endpoint: 'desc' } },
      take: 10,
    });

    const requestsByEndpoint = endpointStats.map((stat) => ({
      endpoint: stat.endpoint,
      count: stat._count.endpoint,
    }));

    return {
      totalRequests,
      successfulRequests,
      failedRequests,
      averageResponseTime: Math.round(avgResponseTime._avg.responseTime || 0),
      requestsByMethod,
      requestsByEndpoint,
    };
  }

  async cleanup(olderThan: Date): Promise<number> {
    const result = await prisma.auditLog.deleteMany({
      where: { createdAt: { lt: olderThan } },
    });
    return result.count;
  }
}

export const auditLogRepository = new AuditLogRepository();
export default auditLogRepository;
