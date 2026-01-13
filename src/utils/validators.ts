import { z } from 'zod';

// Auth Schemas
export const registerSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must not exceed 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password must not exceed 100 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  usernameOrEmail: z.string().min(1, 'Username or email is required'),
  password: z.string().min(1, 'Password is required'),
});

// Concert Schemas
export const createConcertSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  description: z.string().optional(),
  location: z.string().min(1, 'Location is required').max(200),
  venue: z.string().optional(),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid date format'),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  genre: z.string().optional(),
  artist: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  capacity: z.number().int().positive().optional(),
  status: z.enum(['upcoming', 'ongoing', 'completed', 'cancelled']).optional(),
  isPublished: z.boolean().optional(),
});

export const updateConcertSchema = createConcertSchema.partial();

export const concertQuerySchema = z.object({
  page: z.string().transform(Number).pipe(z.number().int().positive()).optional(),
  limit: z.string().transform(Number).pipe(z.number().int().positive().max(100)).optional(),
  search: z.string().optional(),
  location: z.string().optional(),
  genre: z.string().optional(),
  status: z.enum(['upcoming', 'ongoing', 'completed', 'cancelled']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  sortBy: z.enum(['name', 'date', 'location', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

// API Key Schemas
export const createApiKeySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().optional(),
  expiresAt: z.string().refine((val) => !val || !isNaN(Date.parse(val)), 'Invalid date format').optional(),
  rateLimit: z.number().int().positive().max(10000).optional(),
});

// API Key Request Schemas
export const createApiKeyRequestSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().optional(),
  reason: z.string().min(10, 'Please provide a reason (at least 10 characters)').max(1000),
});

export const processApiKeyRequestSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  adminNote: z.string().optional(),
  rateLimit: z.number().int().positive().max(10000).optional(),
  expiresAt: z.string().refine((val) => !val || !isNaN(Date.parse(val)), 'Invalid date format').optional(),
});

// User Update Schema
export const updateUserSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must not exceed 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')
    .optional(),
  email: z.string().email('Invalid email address').optional(),
  isActive: z.boolean().optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
});

// Types
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateConcertInput = z.infer<typeof createConcertSchema>;
export type UpdateConcertInput = z.infer<typeof updateConcertSchema>;
export type ConcertQueryInput = z.infer<typeof concertQuerySchema>;
export type CreateApiKeyInput = z.infer<typeof createApiKeySchema>;
export type CreateApiKeyRequestInput = z.infer<typeof createApiKeyRequestSchema>;
export type ProcessApiKeyRequestInput = z.infer<typeof processApiKeyRequestSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
