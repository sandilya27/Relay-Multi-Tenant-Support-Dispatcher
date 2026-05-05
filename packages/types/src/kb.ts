import { z } from 'zod';

export const CreateKbArticleSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  tags: z.array(z.string()).default([]),
});
export type CreateKbArticleRequest = z.infer<typeof CreateKbArticleSchema>;

export const UpdateKbArticleSchema = CreateKbArticleSchema.partial();
export type UpdateKbArticleRequest = z.infer<typeof UpdateKbArticleSchema>;

export const KbArticleResponseSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  tags: z.array(z.string()),
  tenantId: z.string(),
  createdAt: z.string().or(z.date()),
});
export type KbArticleResponse = z.infer<typeof KbArticleResponseSchema>;
