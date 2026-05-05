import { z } from 'zod';

export const CreateCustomerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  tier: z.enum(['BRONZE', 'SILVER', 'GOLD']).default('BRONZE'),
});
export type CreateCustomerRequest = z.infer<typeof CreateCustomerSchema>;

export const UpdateCustomerSchema = CreateCustomerSchema.partial();
export type UpdateCustomerRequest = z.infer<typeof UpdateCustomerSchema>;

export const CustomerResponseSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  tier: z.enum(['BRONZE', 'SILVER', 'GOLD']),
  tenantId: z.string(),
  createdAt: z.string().or(z.date()),
  updatedAt: z.string().or(z.date()),
});
export type CustomerResponse = z.infer<typeof CustomerResponseSchema>;
