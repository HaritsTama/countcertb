import { PrismaClient, ApiKeyRequest, ApiKeyRequestStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateApiKeyRequestInput {
  name: string;
  description?: string;
  reason: string;
  userId: string;
}

export interface ProcessApiKeyRequestInput {
  status: ApiKeyRequestStatus;
  adminNote?: string;
  processedById: string;
  apiKeyId?: string;
}

export class ApiKeyRequestRepository {
  async create(data: CreateApiKeyRequestInput): Promise<ApiKeyRequest> {
    return prisma.apiKeyRequest.create({
      data: {
        name: data.name,
        description: data.description,
        reason: data.reason,
        userId: data.userId,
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

  async findById(id: string): Promise<ApiKeyRequest | null> {
    return prisma.apiKeyRequest.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        processedBy: {
          select: {
            id: true,
            username: true,
          },
        },
        apiKey: true,
      },
    });
  }

  async findByUserId(userId: string): Promise<ApiKeyRequest[]> {
    return prisma.apiKeyRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        apiKey: {
          select: {
            id: true,
            key: true,
            status: true,
          },
        },
      },
    });
  }

  async findAll(options?: {
    status?: ApiKeyRequestStatus;
    page?: number;
    limit?: number;
  }): Promise<{ requests: ApiKeyRequest[]; total: number }> {
    const page = options?.page || 1;
    const limit = options?.limit || 20;
    const skip = (page - 1) * limit;

    const where = options?.status ? { status: options.status } : {};

    const [requests, total] = await Promise.all([
      prisma.apiKeyRequest.findMany({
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
          processedBy: {
            select: {
              id: true,
              username: true,
            },
          },
          apiKey: {
            select: {
              id: true,
              key: true,
              status: true,
            },
          },
        },
      }),
      prisma.apiKeyRequest.count({ where }),
    ]);

    return { requests, total };
  }

  async findPending(): Promise<ApiKeyRequest[]> {
    return prisma.apiKeyRequest.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'asc' },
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

  async process(id: string, data: ProcessApiKeyRequestInput): Promise<ApiKeyRequest> {
    return prisma.apiKeyRequest.update({
      where: { id },
      data: {
        status: data.status,
        adminNote: data.adminNote,
        processedById: data.processedById,
        processedAt: new Date(),
        apiKeyId: data.apiKeyId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        processedBy: {
          select: {
            id: true,
            username: true,
          },
        },
        apiKey: true,
      },
    });
  }

  async hasPendingRequest(userId: string): Promise<boolean> {
    const count = await prisma.apiKeyRequest.count({
      where: {
        userId,
        status: 'PENDING',
      },
    });
    return count > 0;
  }

  async getStats(): Promise<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  }> {
    const [total, pending, approved, rejected] = await Promise.all([
      prisma.apiKeyRequest.count(),
      prisma.apiKeyRequest.count({ where: { status: 'PENDING' } }),
      prisma.apiKeyRequest.count({ where: { status: 'APPROVED' } }),
      prisma.apiKeyRequest.count({ where: { status: 'REJECTED' } }),
    ]);

    return { total, pending, approved, rejected };
  }

  async delete(id: string): Promise<ApiKeyRequest> {
    return prisma.apiKeyRequest.delete({
      where: { id },
    });
  }
}

export const apiKeyRequestRepository = new ApiKeyRequestRepository();
export default apiKeyRequestRepository;
