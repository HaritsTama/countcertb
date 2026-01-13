import prisma from '../config/database';
import { Prisma, User, Role } from '@prisma/client';

export interface CreateUserData {
  username: string;
  email: string;
  password: string;
  role?: Role;
}

export interface UpdateUserData {
  username?: string;
  email?: string;
  password?: string;
  role?: Role;
  isActive?: boolean;
}

export class UserRepository {
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id, deletedAt: null },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
  }

  async findByUsername(username: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: { username, deletedAt: null },
    });
  }

  async findByUsernameOrEmail(usernameOrEmail: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: {
        OR: [
          { email: usernameOrEmail },
          { username: usernameOrEmail },
        ],
        deletedAt: null,
      },
    });
  }

  async create(data: CreateUserData): Promise<User> {
    return prisma.user.create({
      data: {
        username: data.username,
        email: data.email,
        password: data.password,
        role: data.role || Role.USER,
      },
    });
  }

  async update(id: string, data: UpdateUserData): Promise<User> {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async findAll(options: {
    page?: number;
    limit?: number;
    search?: string;
    role?: Role;
  } = {}): Promise<{ users: User[]; total: number }> {
    const { page = 1, limit = 10, search, role } = options;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(search && {
        OR: [
          { username: { contains: search } },
          { email: { contains: search } },
        ],
      }),
      ...(role && { role }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
          password: false,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { users: users as User[], total };
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await prisma.user.count({
      where: { email, deletedAt: null },
    });
    return count > 0;
  }

  async existsByUsername(username: string): Promise<boolean> {
    const count = await prisma.user.count({
      where: { username, deletedAt: null },
    });
    return count > 0;
  }
}

export const userRepository = new UserRepository();
export default userRepository;
