import { Router, Request, Response } from 'express';
import authRoutes from './authRoutes';
import concertRoutes from './concertRoutes';
import adminRoutes from './adminRoutes';
import apiKeyRoutes from './apiKeyRoutes';

const router = Router();

// API root route
router.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      name: 'CountCert API',
      version: '1.0.0',
      description: 'Concert Management System API',
      endpoints: {
        auth: '/api/v1/auth',
        concerts: '/api/v1/concerts',
        admin: '/api/v1/admin',
        apiKeys: '/api/v1/api-keys',
      },
      documentation: '/api-docs',
    },
  });
});

router.use('/auth', authRoutes);
router.use('/concerts', concertRoutes);
router.use('/admin', adminRoutes);
router.use('/api-keys', apiKeyRoutes);

export default router;
