import { Router } from 'express';
import {
  getTenants,
  getTenant,
  createTenant,
  updateTenant,
  deleteTenant,
} from './tenants.controller.js';
import { authenticate, requireSuperadmin } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';
import { CreateTenantSchema, UpdateTenantSchema } from '@workspace/types';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const tenantsRoutes: Router = Router();

// Superadmin only
tenantsRoutes.use(authenticate, requireSuperadmin);

tenantsRoutes.get('/', asyncHandler(getTenants));
tenantsRoutes.get('/:id', asyncHandler(getTenant));
tenantsRoutes.post('/', validateRequest(CreateTenantSchema), asyncHandler(createTenant));
tenantsRoutes.patch('/:id', validateRequest(UpdateTenantSchema), asyncHandler(updateTenant));
tenantsRoutes.delete('/:id', asyncHandler(deleteTenant));
