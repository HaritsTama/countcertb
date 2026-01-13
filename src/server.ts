import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import fs from 'fs';
import path from 'path';

import config from './config';
import logger from './config/logger';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';
import { auditLogger } from './middlewares/audit';
import { apiRateLimiter } from './middlewares/rateLimit';

const app: Application = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Audit logging (tracks all API requests)
app.use('/api', auditLogger);

// Global rate limiting
// Note: This runs before auth, so it checks IP for unauthenticated users
// Individual routes with authenticate() middleware will have req.user set
// and will be skipped by the rate limiter
app.use('/api', apiRateLimiter);

// OpenAPI documentation
try {
  const openApiPath = path.join(__dirname, 'openapi.yaml');
  const openApiFile = fs.readFileSync(openApiPath, 'utf8');
  const openApiDocument = YAML.parse(openApiFile);
  
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'CountCert API Documentation',
  }));
  
  // Serve raw OpenAPI spec
  app.get('/api/v1/openapi.json', (req, res) => {
    res.json(openApiDocument);
  });
  
  app.get('/api/v1/openapi.yaml', (req, res) => {
    res.type('text/yaml').send(openApiFile);
  });
} catch (error) {
  logger.warn('OpenAPI documentation not loaded:', error);
}

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// API routes
app.use('/api/v1', routes);

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Start server
const PORT = config.port;

app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
  logger.info(`📚 API Docs available at http://localhost:${PORT}/api-docs`);
  logger.info(`🔗 API Base URL: http://localhost:${PORT}/api/v1`);
});

export default app;
