import { Request, Response } from 'express';
import { db } from '../../lib/db.js';
import { NotFoundError } from '../../errors/errors.js';
import { generateEmbedding } from '../../lib/embeddings.js';
import { CreateKbArticleRequest, UpdateKbArticleRequest } from '@workspace/types';

export const getKbArticles = async (req: Request, res: Response) => {
  const tenantId = req.user!.tenantId!;
  
  const articles = await db.kbArticle.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: articles,
  });
};

export const getKbArticle = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const tenantId = req.user!.tenantId!;

  const article = await db.kbArticle.findUnique({
    where: { id, tenantId },
  });

  if (!article) {
    throw NotFoundError('Knowledge Base Article');
  }

  res.json({
    success: true,
    data: article,
  });
};

export const createKbArticle = async (req: Request, res: Response) => {
  const tenantId = req.user!.tenantId!;
  const data = req.body as CreateKbArticleRequest;

  // 1. Create the base record
  const article = await db.kbArticle.create({
    data: {
      ...data,
      tenantId,
    },
  });

  // 2. Generate and store embedding
  const textToEmbed = `${article.title}\n\n${article.content}`;
  const embedding = await generateEmbedding(textToEmbed);
  const embeddingStr = `[${embedding.join(',')}]`;

  await db.$executeRaw`
    UPDATE "kb_articles" 
    SET "embedding" = ${embeddingStr}::vector
    WHERE "id" = ${article.id}
  `;

  res.status(201).json({
    success: true,
    data: article,
  });
};

export const updateKbArticle = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const tenantId = req.user!.tenantId!;
  const data = req.body as UpdateKbArticleRequest;

  const existing = await db.kbArticle.findUnique({ where: { id, tenantId } });
  if (!existing) {
    throw NotFoundError('Knowledge Base Article');
  }

  const article = await db.kbArticle.update({
    where: { id },
    data,
  });

  // Update embedding if title or content changed
  if (data.title || data.content) {
    const textToEmbed = `${article.title}\n\n${article.content}`;
    const embedding = await generateEmbedding(textToEmbed);
    const embeddingStr = `[${embedding.join(',')}]`;

    await db.$executeRaw`
      UPDATE "kb_articles" 
      SET "embedding" = ${embeddingStr}::vector
      WHERE "id" = ${article.id}
    `;
  }

  res.json({
    success: true,
    data: article,
  });
};

export const deleteKbArticle = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const tenantId = req.user!.tenantId!;

  const existing = await db.kbArticle.findUnique({ where: { id, tenantId } });
  if (!existing) {
    throw NotFoundError('Knowledge Base Article');
  }

  await db.kbArticle.delete({
    where: { id },
  });

  res.json({
    success: true,
    data: { id },
  });
};
