import { Concert } from '@prisma/client';
import { concertRepository, ConcertQueryOptions } from '../repositories/concertRepository';
import { NotFoundError } from '../utils/errors';
import { CreateConcertInput, UpdateConcertInput } from '../utils/validators';

export class ConcertService {
  async getConcerts(options: ConcertQueryOptions): Promise<{
    concerts: Concert[];
    total: number;
  }> {
    return concertRepository.findAll({
      ...options,
      isPublished: true,
    });
  }

  async getConcertById(id: string): Promise<Concert> {
    const concert = await concertRepository.findByIdPublic(id);
    if (!concert) {
      throw new NotFoundError('Concert');
    }
    return concert;
  }

  async getAllConcerts(options: ConcertQueryOptions): Promise<{
    concerts: Concert[];
    total: number;
  }> {
    return concertRepository.findAllAdmin(options);
  }

  async getConcertByIdAdmin(id: string): Promise<Concert> {
    const concert = await concertRepository.findById(id);
    if (!concert) {
      throw new NotFoundError('Concert');
    }
    return concert;
  }

  async createConcert(data: CreateConcertInput, createdById: string): Promise<Concert> {
    return concertRepository.create({
      name: data.name,
      description: data.description,
      location: data.location,
      venue: data.venue,
      date: new Date(data.date),
      startTime: data.startTime,
      endTime: data.endTime,
      genre: data.genre,
      artist: data.artist,
      imageUrl: data.imageUrl || undefined,
      capacity: data.capacity,
      status: data.status || 'upcoming',
      isPublished: data.isPublished ?? true,
      createdById,
    });
  }

  async updateConcert(id: string, data: UpdateConcertInput): Promise<Concert> {
    const concert = await concertRepository.findById(id);
    if (!concert) {
      throw new NotFoundError('Concert');
    }

    return concertRepository.update(id, {
      ...data,
      date: data.date ? new Date(data.date) : undefined,
      imageUrl: data.imageUrl || undefined,
    });
  }

  async deleteConcert(id: string): Promise<Concert> {
    const concert = await concertRepository.findById(id);
    if (!concert) {
      throw new NotFoundError('Concert');
    }

    return concertRepository.delete(id);
  }

  async getStats(): Promise<{
    total: number;
    upcoming: number;
    ongoing: number;
    completed: number;
    cancelled: number;
  }> {
    return concertRepository.getStats();
  }
}

export const concertService = new ConcertService();
export default concertService;
