import { ApiKeyRequest, ApiKeyRequestStatus } from '@prisma/client';
import { apiKeyRequestRepository } from '../repositories/apiKeyRequestRepository';
import { apiKeyRepository } from '../repositories/apiKeyRepository';
import { NotFoundError, ForbiddenError, ConflictError } from '../utils/errors';

export interface CreateRequestInput {
  name: string;
  description?: string;
  reason: string;
}

export interface ProcessRequestInput {
  status: 'APPROVED' | 'REJECTED';
  adminNote?: string;
  rateLimit?: number;
  expiresAt?: string;
}

export class ApiKeyRequestService {
  async createRequest(data: CreateRequestInput, userId: string): Promise<ApiKeyRequest> {
    // Check if user already has a pending request
    const hasPending = await apiKeyRequestRepository.hasPendingRequest(userId);
    if (hasPending) {
      throw new ConflictError('You already have a pending API key request');
    }

    return apiKeyRequestRepository.create({
      name: data.name,
      description: data.description,
      reason: data.reason,
      userId,
    });
  }

  async getMyRequests(userId: string): Promise<ApiKeyRequest[]> {
    return apiKeyRequestRepository.findByUserId(userId);
  }

  async getRequestById(id: string, userId?: string, isAdmin?: boolean): Promise<ApiKeyRequest> {
    const request = await apiKeyRequestRepository.findById(id);
    if (!request) {
      throw new NotFoundError('API Key Request');
    }

    // Non-admin users can only view their own requests
    if (!isAdmin && request.userId !== userId) {
      throw new ForbiddenError('Not authorized to view this request');
    }

    return request;
  }

  async getAllRequests(options?: {
    status?: ApiKeyRequestStatus;
    page?: number;
    limit?: number;
  }): Promise<{ requests: ApiKeyRequest[]; total: number }> {
    return apiKeyRequestRepository.findAll(options);
  }

  async getPendingRequests(): Promise<ApiKeyRequest[]> {
    return apiKeyRequestRepository.findPending();
  }

  async processRequest(
    id: string,
    data: ProcessRequestInput,
    adminId: string
  ): Promise<{ request: ApiKeyRequest; apiKey?: any }> {
    const request = await apiKeyRequestRepository.findById(id);
    if (!request) {
      throw new NotFoundError('API Key Request');
    }

    if (request.status !== 'PENDING') {
      throw new ConflictError('This request has already been processed');
    }

    let apiKey = null;

    if (data.status === 'APPROVED') {
      // Create API key for the user
      apiKey = await apiKeyRepository.create({
        name: request.name,
        description: request.description || undefined,
        userId: request.userId,
        rateLimit: data.rateLimit || 100,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
      });
    }

    const processedRequest = await apiKeyRequestRepository.process(id, {
      status: data.status,
      adminNote: data.adminNote,
      processedById: adminId,
      apiKeyId: apiKey?.id,
    });

    return { request: processedRequest, apiKey };
  }

  async getStats(): Promise<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  }> {
    return apiKeyRequestRepository.getStats();
  }

  async cancelRequest(id: string, userId: string): Promise<ApiKeyRequest> {
    const request = await apiKeyRequestRepository.findById(id);
    if (!request) {
      throw new NotFoundError('API Key Request');
    }

    if (request.userId !== userId) {
      throw new ForbiddenError('Not authorized to cancel this request');
    }

    if (request.status !== 'PENDING') {
      throw new ConflictError('Only pending requests can be cancelled');
    }

    return apiKeyRequestRepository.delete(id);
  }
}

export const apiKeyRequestService = new ApiKeyRequestService();
export default apiKeyRequestService;
