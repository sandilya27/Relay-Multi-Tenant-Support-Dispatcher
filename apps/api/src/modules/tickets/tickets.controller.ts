import { Request, Response } from 'express';
import { db } from '../../lib/db.js';
import { NotFoundError, ValidationError } from '../../errors/errors.js';
import { CreateTicketRequest, UpdateTicketRequest } from '@workspace/types';

// ==========================================
// Tenant Admin Routes
// ==========================================

export const getTickets = async (req: Request, res: Response) => {
  const tenantId = req.user!.tenantId!;
  
  const tickets = await db.ticket.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: tickets,
  });
};

export const getTicket = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const tenantId = req.user!.tenantId!;

  const ticket = await db.ticket.findUnique({
    where: { id, tenantId },
    include: { agentTraces: true },
  });

  if (!ticket) {
    throw NotFoundError('Ticket');
  }

  res.json({
    success: true,
    data: ticket,
  });
};

export const updateTicket = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const tenantId = req.user!.tenantId!;
  const data = req.body as UpdateTicketRequest;

  const existing = await db.ticket.findUnique({ where: { id, tenantId } });
  if (!existing) {
    throw NotFoundError('Ticket');
  }

  const ticket = await db.ticket.update({
    where: { id },
    data,
  });

  res.json({
    success: true,
    data: ticket,
  });
};

export const deleteTicket = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const tenantId = req.user!.tenantId!;

  const existing = await db.ticket.findUnique({ where: { id, tenantId } });
  if (!existing) {
    throw NotFoundError('Ticket');
  }

  await db.ticket.delete({
    where: { id },
  });

  res.json({
    success: true,
    data: { id },
  });
};

// ==========================================
// Public Routes
// ==========================================

import { addAgentJob } from '../agent/agent.queue.js';

export const createTicketPublic = async (req: Request, res: Response) => {
  const slug = req.params.slug as string;
  const data = req.body as CreateTicketRequest;

  // Resolve tenant by slug
  const tenant = await db.tenant.findUnique({ where: { slug } });
  if (!tenant) {
    throw NotFoundError('Tenant');
  }

  // Ensure customer exists or create them
  let customer = await db.customer.findUnique({
    where: { tenantId_email: { tenantId: tenant.id, email: data.customerEmail } },
  });

  if (!customer) {
    customer = await db.customer.create({
      data: {
        tenantId: tenant.id,
        email: data.customerEmail,
        name: data.customerEmail.split('@')[0] || 'Customer', 
        tier: 'BRONZE',
      },
    });
  }

  // Create ticket
  const ticket = await db.ticket.create({
    data: {
      tenantId: tenant.id,
      customerId: customer.id,
      customerEmail: customer.email,
      customerName: customer.name,
      subject: data.subject,
      content: data.content,
      status: 'OPEN',
      agentStatus: 'PENDING',
    },
  });

  // Phase 4 - Enqueue job to 'agent-dispatch' queue
  await addAgentJob(ticket.id, tenant.id);

  res.status(201).json({
    success: true,
    data: {
      id: ticket.id,
      status: ticket.status,
    },
  });
};
