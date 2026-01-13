import { Request, Response, NextFunction } from 'express';
import { concertService } from '../services/concertService';
import { userService } from '../services/userService';
import { auditService } from '../services/auditService';
import { sendSuccess, sendPaginated } from '../utils/response';
import { Role } from '@prisma/client';

export class AdminController {
  // Concert Management
  async getConcerts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        location,
        genre,
        status,
        startDate,
        endDate,
        sortBy,
        sortOrder,
      } = req.query;

      const { concerts, total } = await concertService.getAllConcerts({
        page: Number(page),
        limit: Number(limit),
        search: search as string,
        location: location as string,
        genre: genre as string,
        status: status as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
      });

      sendPaginated(res, concerts, total, Number(page), Number(limit), 'Concerts retrieved');
    } catch (error) {
      next(error);
    }
  }

  async getConcertById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const concert = await concertService.getConcertByIdAdmin(req.params.id);
      sendSuccess(res, concert, 'Concert retrieved');
    } catch (error) {
      next(error);
    }
  }

  async createConcert(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const concert = await concertService.createConcert(req.body, req.user!.id);
      sendSuccess(res, concert, 'Concert created', 201);
    } catch (error) {
      next(error);
    }
  }

  async updateConcert(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const concert = await concertService.updateConcert(req.params.id, req.body);
      sendSuccess(res, concert, 'Concert updated');
    } catch (error) {
      next(error);
    }
  }

  async deleteConcert(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await concertService.deleteConcert(req.params.id);
      sendSuccess(res, null, 'Concert deleted');
    } catch (error) {
      next(error);
    }
  }

  async getConcertStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await concertService.getStats();
      sendSuccess(res, stats, 'Concert stats retrieved');
    } catch (error) {
      next(error);
    }
  }

  // User Management
  async getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 10, search, role } = req.query;

      const { users, total } = await userService.getUsers({
        page: Number(page),
        limit: Number(limit),
        search: search as string,
        role: role as Role,
      });

      sendPaginated(res, users, total, Number(page), Number(limit), 'Users retrieved');
    } catch (error) {
      next(error);
    }
  }

  async getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.getUserById(req.params.id);
      sendSuccess(res, user, 'User retrieved');
    } catch (error) {
      next(error);
    }
  }

  async updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.updateUser(
        req.params.id,
        req.body,
        req.user!.id,
        req.user!.role
      );
      sendSuccess(res, user, 'User updated');
    } catch (error) {
      next(error);
    }
  }

  async deactivateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.deactivateUser(
        req.params.id,
        req.user!.id,
        req.user!.role
      );
      sendSuccess(res, user, 'User deactivated');
    } catch (error) {
      next(error);
    }
  }

  async activateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.activateUser(req.params.id);
      sendSuccess(res, user, 'User activated');
    } catch (error) {
      next(error);
    }
  }

  async deleteUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await userService.deleteUser(req.params.id, req.user!.id, req.user!.role);
      sendSuccess(res, null, 'User deleted');
    } catch (error) {
      next(error);
    }
  }

  // Audit Logs
  async getAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        page = 1,
        limit = 50,
        userId,
        apiKeyId,
        action,
        method,
        startDate,
        endDate,
      } = req.query;

      const { logs, total } = await auditService.getLogs({
        page: Number(page),
        limit: Number(limit),
        userId: userId as string,
        apiKeyId: apiKeyId as string,
        action: action as string,
        method: method as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      });

      sendPaginated(res, logs, total, Number(page), Number(limit), 'Audit logs retrieved');
    } catch (error) {
      next(error);
    }
  }

  async getAuditStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { startDate, endDate } = req.query;
      const stats = await auditService.getStats({
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      });
      sendSuccess(res, stats, 'Audit stats retrieved');
    } catch (error) {
      next(error);
    }
  }
}

export const adminController = new AdminController();
export default adminController;
