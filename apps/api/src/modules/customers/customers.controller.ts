import { Request, Response } from 'express';
import { db } from '../../lib/db.js';
import { NotFoundError } from '../../errors/errors.js';
import { CreateCustomerRequest, UpdateCustomerRequest } from '@workspace/types';

export const getCustomers = async (req: Request, res: Response) => {
  const tenantId = req.user!.tenantId; // Will be injected by requireTenantAdmin
  
  const customers = await db.customer.findMany({
    where: { tenantId: tenantId! },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: customers,
  });
};

export const getCustomer = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const tenantId = req.user!.tenantId!;

  const customer = await db.customer.findUnique({
    where: { id, tenantId },
  });

  if (!customer) {
    throw NotFoundError('Customer');
  }

  res.json({
    success: true,
    data: customer,
  });
};

export const createCustomer = async (req: Request, res: Response) => {
  const tenantId = req.user!.tenantId!;
  const data = req.body as CreateCustomerRequest;

  const customer = await db.customer.create({
    data: {
      ...data,
      tenantId,
    },
  });

  res.status(201).json({
    success: true,
    data: customer,
  });
};

export const updateCustomer = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const tenantId = req.user!.tenantId!;
  const data = req.body as UpdateCustomerRequest;

  const existing = await db.customer.findUnique({ where: { id, tenantId } });
  if (!existing) {
    throw NotFoundError('Customer');
  }

  const customer = await db.customer.update({
    where: { id },
    data,
  });

  res.json({
    success: true,
    data: customer,
  });
};

export const deleteCustomer = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const tenantId = req.user!.tenantId!;

  const existing = await db.customer.findUnique({ where: { id, tenantId } });
  if (!existing) {
    throw NotFoundError('Customer');
  }

  await db.customer.delete({
    where: { id },
  });

  res.json({
    success: true,
    data: { id },
  });
};
