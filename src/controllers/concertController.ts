import { Request, Response, NextFunction } from 'express';
import { concertService } from '../services/concertService';
import { sendSuccess, sendPaginated } from '../utils/response';

export class ConcertController {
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

      const { concerts, total } = await concertService.getConcerts({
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
      const concert = await concertService.getConcertById(req.params.id);
      sendSuccess(res, concert, 'Concert retrieved');
    } catch (error) {
      next(error);
    }
  }

  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await concertService.getStats();
      sendSuccess(res, stats, 'Stats retrieved');
    } catch (error) {
      next(error);
    }
  }
}

export const concertController = new ConcertController();
export default concertController;
