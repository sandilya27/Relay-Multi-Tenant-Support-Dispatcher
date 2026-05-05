import { Router } from 'express';
import {
  getKbArticles,
  getKbArticle,
  createKbArticle,
  updateKbArticle,
  deleteKbArticle,
} from './kb.controller.js';
import { authenticate, requireTenantAdmin } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';
import { CreateKbArticleSchema, UpdateKbArticleSchema } from '@workspace/types';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const kbRoutes: Router = Router();

// Tenant Admin only
kbRoutes.use(authenticate, requireTenantAdmin);

kbRoutes.get('/', asyncHandler(getKbArticles));
kbRoutes.get('/:id', asyncHandler(getKbArticle));
kbRoutes.post('/', validateRequest(CreateKbArticleSchema), asyncHandler(createKbArticle));
kbRoutes.patch('/:id', validateRequest(UpdateKbArticleSchema), asyncHandler(updateKbArticle));
kbRoutes.delete('/:id', asyncHandler(deleteKbArticle));
