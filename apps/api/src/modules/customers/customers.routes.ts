import { Router } from 'express';
import {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from './customers.controller.js';
import { authenticate, requireTenantAdmin } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';
import { CreateCustomerSchema, UpdateCustomerSchema } from '@workspace/types';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const customersRoutes: Router = Router();

// Tenant Admin only
customersRoutes.use(authenticate, requireTenantAdmin);

customersRoutes.get('/', asyncHandler(getCustomers));
customersRoutes.get('/:id', asyncHandler(getCustomer));
customersRoutes.post('/', validateRequest(CreateCustomerSchema), asyncHandler(createCustomer));
customersRoutes.patch('/:id', validateRequest(UpdateCustomerSchema), asyncHandler(updateCustomer));
customersRoutes.delete('/:id', asyncHandler(deleteCustomer));
