import { Router } from 'express';
import { apiKeyController } from '../controllers/apiKeyController';
import { apiKeyRequestController } from '../controllers/apiKeyRequestController';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { strictRateLimiter } from '../middlewares/rateLimit';
import { createApiKeySchema, createApiKeyRequestSchema } from '../utils/validators';

const router = Router();

// All API key routes require authentication
router.use(authenticate);

// ============ API Key Request Routes ============

/**
 * @route POST /api/v1/api-keys/request
 * @desc Submit a request for an API key (user requests, admin approves)
 * @access Private
 */
router.post(
  '/request',
  strictRateLimiter,
  validate(createApiKeyRequestSchema),
  apiKeyRequestController.createRequest.bind(apiKeyRequestController)
);

/**
 * @route GET /api/v1/api-keys/requests
 * @desc Get all API key requests for current user
 * @access Private
 */
router.get('/requests', apiKeyRequestController.getMyRequests.bind(apiKeyRequestController));

/**
 * @route GET /api/v1/api-keys/requests/:id
 * @desc Get API key request by ID
 * @access Private
 */
router.get('/requests/:id', apiKeyRequestController.getRequestById.bind(apiKeyRequestController));

/**
 * @route DELETE /api/v1/api-keys/requests/:id
 * @desc Cancel a pending API key request
 * @access Private
 */
router.delete(
  '/requests/:id',
  strictRateLimiter,
  apiKeyRequestController.cancelRequest.bind(apiKeyRequestController)
);

// ============ API Key Routes ============
router.use(authenticate);

/**
 * @route GET /api/v1/api-keys
 * @desc Get all API keys for current user
 * @access Private
 */
router.get('/', apiKeyController.getApiKeys.bind(apiKeyController));

/**
 * @route GET /api/v1/api-keys/stats
 * @desc Get API key statistics for current user
 * @access Private
 */
router.get('/stats', apiKeyController.getStats.bind(apiKeyController));

/**
 * @route GET /api/v1/api-keys/:id
 * @desc Get API key by ID
 * @access Private
 */
router.get('/:id', apiKeyController.getApiKeyById.bind(apiKeyController));

/**
 * @route POST /api/v1/api-keys
 * @desc Create a new API key
 * @access Private
 */
router.post(
  '/',
  strictRateLimiter,
  validate(createApiKeySchema),
  apiKeyController.createApiKey.bind(apiKeyController)
);

/**
 * @route PUT /api/v1/api-keys/:id/revoke
 * @desc Revoke an API key
 * @access Private
 */
router.put(
  '/:id/revoke',
  strictRateLimiter,
  apiKeyController.revokeApiKey.bind(apiKeyController)
);

/**
 * @route DELETE /api/v1/api-keys/:id
 * @desc Delete an API key
 * @access Private
 */
router.delete(
  '/:id',
  strictRateLimiter,
  apiKeyController.deleteApiKey.bind(apiKeyController)
);

export default router;
