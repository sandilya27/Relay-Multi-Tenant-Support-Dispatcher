import { z } from 'zod';

// Health check schema
export const HealthCheckSchema = z.object({
  status: z.enum(['ok', 'error']),
  message: z.string().optional(),
  timestamp: z.string(),
});

export type HealthCheck = z.infer<typeof HealthCheckSchema>;

// Generic API response schema
export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema.optional(),
    error: z.string().optional(),
  });

// Sample User schema
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(1),
  createdAt: z.string().datetime(),
});

export type User = z.infer<typeof UserSchema>;

export * from './auth.js';
export * from './tenants.js';
export * from './customers.js';
export * from './kb.js';
export * from './tickets.js';
