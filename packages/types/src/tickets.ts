import { z } from 'zod';

export const TicketStatusSchema = z.enum(['OPEN', 'PENDING', 'RESOLVED', 'CLOSED']);
export const AgentStatusSchema = z.enum(['PENDING', 'PROCESSING', 'DONE', 'FAILED']);

export const CreateTicketSchema = z.object({
  customerEmail: z.string().email(),
  subject: z.string().min(1),
  content: z.string().min(1),
});
export type CreateTicketRequest = z.infer<typeof CreateTicketSchema>;

export const UpdateTicketSchema = z.object({
  status: TicketStatusSchema.optional(),
  assignedTo: z.string().uuid().nullable().optional(),
});
export type UpdateTicketRequest = z.infer<typeof UpdateTicketSchema>;

export const TicketResponseSchema = z.object({
  id: z.string(),
  customerEmail: z.string(),
  subject: z.string(),
  content: z.string(),
  status: TicketStatusSchema,
  agentStatus: AgentStatusSchema,
  assignedTo: z.string().nullable(),
  tenantId: z.string(),
  createdAt: z.string().or(z.date()),
  updatedAt: z.string().or(z.date()),
});
export type TicketResponse = z.infer<typeof TicketResponseSchema>;
