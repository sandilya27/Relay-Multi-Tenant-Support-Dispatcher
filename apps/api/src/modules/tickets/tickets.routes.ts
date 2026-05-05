import { Router } from 'express';
import {
  getTickets,
  getTicket,
  updateTicket,
  deleteTicket,
  createTicketPublic,
} from './tickets.controller.js';
import { authenticate, requireTenantAdmin } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';
import { CreateTicketSchema, UpdateTicketSchema } from '@workspace/types';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const ticketsRoutes: Router = Router();

// Public route for ticket intake (no auth required)
ticketsRoutes.post('/intake/:slug', validateRequest(CreateTicketSchema), asyncHandler(createTicketPublic));

// All following routes require Tenant Admin auth
ticketsRoutes.use(authenticate, requireTenantAdmin);

ticketsRoutes.get('/', asyncHandler(getTickets));
ticketsRoutes.get('/:id', asyncHandler(getTicket));
ticketsRoutes.patch('/:id', validateRequest(UpdateTicketSchema), asyncHandler(updateTicket));
ticketsRoutes.delete('/:id', asyncHandler(deleteTicket));
