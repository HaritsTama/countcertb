import { User, Role } from '@prisma/client';
import { userRepository } from '../repositories/userRepository';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { UpdateUserInput } from '../utils/validators';

export class UserService {
  async getUsers(options: {
    page?: number;
    limit?: number;
    search?: string;
    role?: Role;
  }): Promise<{ users: User[]; total: number }> {
    return userRepository.findAll(options);
  }

  async getUserById(id: string): Promise<Omit<User, 'password'>> {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User');
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as Omit<User, 'password'>;
  }

  async updateUser(id: string, data: UpdateUserInput, requesterId: string, requesterRole: Role): Promise<User> {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User');
    }

    // Only admins can change roles
    if (data.role && requesterRole !== Role.ADMIN) {
      throw new ForbiddenError('Only admins can change user roles');
    }

    // Only admins can update other users
    if (id !== requesterId && requesterRole !== Role.ADMIN) {
      throw new ForbiddenError('Not authorized to update this user');
    }

    // Prevent self-demotion for last admin
    if (data.role && data.role !== Role.ADMIN && id === requesterId) {
      const { users } = await userRepository.findAll({ role: Role.ADMIN });
      if (users.length <= 1) {
        throw new ForbiddenError('Cannot demote the last admin');
      }
    }

    return userRepository.update(id, data);
  }

  async deactivateUser(id: string, requesterId: string, requesterRole: Role): Promise<User> {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User');
    }

    // Only admins can deactivate other users
    if (id !== requesterId && requesterRole !== Role.ADMIN) {
      throw new ForbiddenError('Not authorized to deactivate this user');
    }

    // Prevent deactivating the last admin
    if (user.role === Role.ADMIN) {
      const { users } = await userRepository.findAll({ role: Role.ADMIN });
      const activeAdmins = users.filter(u => u.isActive);
      if (activeAdmins.length <= 1) {
        throw new ForbiddenError('Cannot deactivate the last active admin');
      }
    }

    return userRepository.update(id, { isActive: false });
  }

  async activateUser(id: string): Promise<User> {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User');
    }

    return userRepository.update(id, { isActive: true });
  }

  async deleteUser(id: string, requesterId: string, requesterRole: Role): Promise<User> {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User');
    }

    // Only admins can delete other users
    if (id !== requesterId && requesterRole !== Role.ADMIN) {
      throw new ForbiddenError('Not authorized to delete this user');
    }

    // Prevent deleting the last admin
    if (user.role === Role.ADMIN) {
      const { users } = await userRepository.findAll({ role: Role.ADMIN });
      if (users.length <= 1) {
        throw new ForbiddenError('Cannot delete the last admin');
      }
    }

    return userRepository.delete(id);
  }
}

export const userService = new UserService();
export default userService;
