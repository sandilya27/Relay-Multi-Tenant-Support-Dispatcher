import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginRequest = z.infer<typeof LoginSchema>;

export const JwtPayloadSchema = z.object({
  userId: z.string().uuid(),
  tenantId: z.string().uuid().nullable(), // null for superadmin
  role: z.enum(['SUPERADMIN', 'TENANT_ADMIN']),
});

export type JwtPayload = z.infer<typeof JwtPayloadSchema>;

export const AuthResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    token: z.string(),
    user: z.object({
      id: z.string(),
      email: z.string(),
      role: z.enum(['SUPERADMIN', 'TENANT_ADMIN']),
      tenantId: z.string().nullable(),
    }),
  }),
});

export type AuthResponse = z.infer<typeof AuthResponseSchema>;
