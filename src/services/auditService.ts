import { AuditLog } from '@prisma/client';
import { auditLogRepository, AuditLogQueryOptions, CreateAuditLogData } from '../repositories/auditLogRepository';

export class AuditService {
  async log(data: CreateAuditLogData): Promise<AuditLog> {
    return auditLogRepository.create(data);
  }

  async getLogs(options: AuditLogQueryOptions): Promise<{ logs: AuditLog[]; total: number }> {
    return auditLogRepository.findAll(options);
  }

  async getStats(options: { startDate?: Date; endDate?: Date } = {}): Promise<{
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
    requestsByMethod: Record<string, number>;
    requestsByEndpoint: { endpoint: string; count: number }[];
  }> {
    return auditLogRepository.getStats(options);
  }

  async cleanup(daysToKeep: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    return auditLogRepository.cleanup(cutoffDate);
  }
}

export const auditService = new AuditService();
export default auditService;
