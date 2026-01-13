import { Router } from 'express';
import { adminController } from '../controllers/adminController';
import { apiKeyRequestController } from '../controllers/apiKeyRequestController';
import { authenticate, requireAdmin } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { strictRateLimiter } from '../middlewares/rateLimit';
import { createConcertSchema, updateConcertSchema, updateUserSchema, processApiKeyRequestSchema } from '../utils/validators';

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticate, requireAdmin);

// ============ Concert Management ============

/**
 * @route GET /api/v1/admin/concerts
 * @desc Get all concerts (including unpublished)
 * @access Admin
 */
router.get('/concerts', adminController.getConcerts.bind(adminController));

/**
 * @route GET /api/v1/admin/concerts/stats
 * @desc Get concert statistics
 * @access Admin
 */
router.get('/concerts/stats', adminController.getConcertStats.bind(adminController));

/**
 * @route GET /api/v1/admin/concerts/:id
 * @desc Get concert by ID
 * @access Admin
 */
router.get('/concerts/:id', adminController.getConcertById.bind(adminController));

/**
 * @route POST /api/v1/admin/concerts
 * @desc Create a new concert
 * @access Admin
 */
router.post(
  '/concerts',
  strictRateLimiter,
  validate(createConcertSchema),
  adminController.createConcert.bind(adminController)
);

/**
 * @route PUT /api/v1/admin/concerts/:id
 * @desc Update a concert
 * @access Admin
 */
router.put(
  '/concerts/:id',
  strictRateLimiter,
  validate(updateConcertSchema),
  adminController.updateConcert.bind(adminController)
);

/**
 * @route DELETE /api/v1/admin/concerts/:id
 * @desc Delete a concert (soft delete)
 * @access Admin
 */
router.delete(
  '/concerts/:id',
  strictRateLimiter,
  adminController.deleteConcert.bind(adminController)
);

// ============ User Management ============

/**
 * @route GET /api/v1/admin/users
 * @desc Get all users
 * @access Admin
 */
router.get('/users', adminController.getUsers.bind(adminController));

/**
 * @route GET /api/v1/admin/users/:id
 * @desc Get user by ID
 * @access Admin
 */
router.get('/users/:id', adminController.getUserById.bind(adminController));

/**
 * @route PUT /api/v1/admin/users/:id
 * @desc Update user
 * @access Admin
 */
router.put(
  '/users/:id',
  strictRateLimiter,
  validate(updateUserSchema),
  adminController.updateUser.bind(adminController)
);

/**
 * @route PUT /api/v1/admin/users/:id/deactivate
 * @desc Deactivate user
 * @access Admin
 */
router.put(
  '/users/:id/deactivate',
  strictRateLimiter,
  adminController.deactivateUser.bind(adminController)
);

/**
 * @route PUT /api/v1/admin/users/:id/activate
 * @desc Activate user
 * @access Admin
 */
router.put(
  '/users/:id/activate',
  strictRateLimiter,
  adminController.activateUser.bind(adminController)
);

/**
 * @route DELETE /api/v1/admin/users/:id
 * @desc Delete user (soft delete)
 * @access Admin
 */
router.delete(
  '/users/:id',
  strictRateLimiter,
  adminController.deleteUser.bind(adminController)
);

// ============ Audit Logs ============

/**
 * @route GET /api/v1/admin/audit-logs
 * @desc Get audit logs
 * @access Admin
 */
router.get('/audit-logs', adminController.getAuditLogs.bind(adminController));

/**
 * @route GET /api/v1/admin/audit-logs/stats
 * @desc Get audit statistics
 * @access Admin
 */
router.get('/audit-logs/stats', adminController.getAuditStats.bind(adminController));

// ============ API Key Requests Management ============

/**
 * @route GET /api/v1/admin/api-key-requests
 * @desc Get all API key requests
 * @access Admin
 */
router.get('/api-key-requests', apiKeyRequestController.getAllRequests.bind(apiKeyRequestController));

/**
 * @route GET /api/v1/admin/api-key-requests/pending
 * @desc Get pending API key requests
 * @access Admin
 */
router.get('/api-key-requests/pending', apiKeyRequestController.getPendingRequests.bind(apiKeyRequestController));

/**
 * @route GET /api/v1/admin/api-key-requests/stats
 * @desc Get API key request statistics
 * @access Admin
 */
router.get('/api-key-requests/stats', apiKeyRequestController.getRequestStats.bind(apiKeyRequestController));

/**
 * @route PUT /api/v1/admin/api-key-requests/:id/process
 * @desc Approve or reject an API key request
 * @access Admin
 */
router.put(
  '/api-key-requests/:id/process',
  strictRateLimiter,
  validate(processApiKeyRequestSchema),
  apiKeyRequestController.processRequest.bind(apiKeyRequestController)
);

export default router;
