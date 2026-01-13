import { Router } from 'express';
import { concertController } from '../controllers/concertController';
import { optionalAuth } from '../middlewares/auth';

const router = Router();

/**
 * @route GET /api/v1/concerts
 * @desc Get all published concerts
 * @access Public (optionally authenticated)
 * @note Rate limiting handled globally in server.ts
 */
router.get(
  '/',
  optionalAuth,
  concertController.getConcerts.bind(concertController)
);

/**
 * @route GET /api/v1/concerts/stats
 * @desc Get concert statistics
 * @access Public
 * @note Rate limiting handled globally in server.ts
 */
router.get(
  '/stats',
  concertController.getStats.bind(concertController)
);

/**
 * @route GET /api/v1/concerts/:id
 * @desc Get concert by ID
 * @access Public (optionally authenticated)
 * @note Rate limiting handled globally in server.ts
 */
router.get(
  '/:id',
  optionalAuth,
  concertController.getConcertById.bind(concertController)
);

export default router;
