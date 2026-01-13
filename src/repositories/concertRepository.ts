import prisma from '../config/database';
import { Prisma, Concert } from '@prisma/client';

export interface CreateConcertData {
  name: string;
  description?: string;
  location: string;
  venue?: string;
  date: Date;
  startTime?: string;
  endTime?: string;
  genre?: string;
  artist?: string;
  imageUrl?: string;
  capacity?: number;
  status?: string;
  isPublished?: boolean;
  createdById: string;
}

export interface UpdateConcertData {
  name?: string;
  description?: string;
  location?: string;
  venue?: string;
  date?: Date;
  startTime?: string;
  endTime?: string;
  genre?: string;
  artist?: string;
  imageUrl?: string;
  capacity?: number;
  status?: string;
  isPublished?: boolean;
}

export interface ConcertQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  location?: string;
  genre?: string;
  status?: string;
  startDate?: Date;
  endDate?: Date;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  isPublished?: boolean;
}

export class ConcertRepository {
  async findById(id: string): Promise<Concert | null> {
    return prisma.concert.findUnique({
      where: { id, deletedAt: null },
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });
  }

  async findByIdPublic(id: string): Promise<Concert | null> {
    return prisma.concert.findUnique({
      where: { id, deletedAt: null, isPublished: true },
    });
  }

  async create(data: CreateConcertData): Promise<Concert> {
    return prisma.concert.create({
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });
  }

  async update(id: string, data: UpdateConcertData): Promise<Concert> {
    return prisma.concert.update({
      where: { id },
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });
  }

  async delete(id: string): Promise<Concert> {
    return prisma.concert.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async hardDelete(id: string): Promise<Concert> {
    return prisma.concert.delete({
      where: { id },
    });
  }

  async findAll(options: ConcertQueryOptions = {}): Promise<{ concerts: Concert[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      location,
      genre,
      status,
      startDate,
      endDate,
      sortBy = 'date',
      sortOrder = 'asc',
      isPublished = true,
    } = options;

    const skip = (page - 1) * limit;

    const where: Prisma.ConcertWhereInput = {
      deletedAt: null,
      isPublished,
      ...(search && {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } },
          { artist: { contains: search } },
          { venue: { contains: search } },
        ],
      }),
      ...(location && { location: { contains: location } }),
      ...(genre && { genre: { contains: genre } }),
      ...(status && { status }),
      ...(startDate && { date: { gte: startDate } }),
      ...(endDate && { date: { lte: endDate } }),
    };

    const orderBy: Prisma.ConcertOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    };

    const [concerts, total] = await Promise.all([
      prisma.concert.findMany({
        where,
        skip,
        take: limit,
        orderBy,
      }),
      prisma.concert.count({ where }),
    ]);

    return { concerts, total };
  }

  async findAllAdmin(options: ConcertQueryOptions = {}): Promise<{ concerts: Concert[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      location,
      genre,
      status,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = options;

    const skip = (page - 1) * limit;

    const where: Prisma.ConcertWhereInput = {
      deletedAt: null,
      ...(search && {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } },
          { artist: { contains: search } },
          { venue: { contains: search } },
        ],
      }),
      ...(location && { location: { contains: location } }),
      ...(genre && { genre: { contains: genre } }),
      ...(status && { status }),
      ...(startDate && { date: { gte: startDate } }),
      ...(endDate && { date: { lte: endDate } }),
    };

    const orderBy: Prisma.ConcertOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    };

    const [concerts, total] = await Promise.all([
      prisma.concert.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          createdBy: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      }),
      prisma.concert.count({ where }),
    ]);

    return { concerts, total };
  }

  async getStats(): Promise<{
    total: number;
    upcoming: number;
    ongoing: number;
    completed: number;
    cancelled: number;
  }> {
    const [total, upcoming, ongoing, completed, cancelled] = await Promise.all([
      prisma.concert.count({ where: { deletedAt: null } }),
      prisma.concert.count({ where: { deletedAt: null, status: 'upcoming' } }),
      prisma.concert.count({ where: { deletedAt: null, status: 'ongoing' } }),
      prisma.concert.count({ where: { deletedAt: null, status: 'completed' } }),
      prisma.concert.count({ where: { deletedAt: null, status: 'cancelled' } }),
    ]);

    return { total, upcoming, ongoing, completed, cancelled };
  }
}

export const concertRepository = new ConcertRepository();
export default concertRepository;
