import dotenv from 'dotenv';
dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3001', 10),
  
  database: {
    url: process.env.DATABASE_URL || 'mysql://root:8U6ty7r5%40371818@localhost:3309/countcert',
  },
  
  jwt: {
    secret: process.env.JWT_SECRET || '1lNs8+sFVGPA7SUDYQqO/JBXuQ6LztSc55IqujvAIKKA3PqT0QkQJKjeD4DuLfVMr5zFZr+6W8AreRNSn2wzFA',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },
  
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
};

export default config;
