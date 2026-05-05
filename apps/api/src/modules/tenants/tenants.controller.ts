import { Request, Response } from 'express';
import { db } from '../../lib/db.js';
import { NotFoundError } from '../../errors/errors.js';
import { CreateTenantRequest, UpdateTenantRequest } from '@workspace/types';

export const getTenants = async (req: Request, res: Response) => {
  const tenants = await db.tenant.findMany({
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: tenants,
  });
};

export const getTenant = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  const tenant = await db.tenant.findUnique({
    where: { id },
  });

  if (!tenant) {
    throw NotFoundError('Tenant');
  }

  res.json({
    success: true,
    data: tenant,
  });
};

export const createTenant = async (req: Request, res: Response) => {
  const data = req.body as CreateTenantRequest;

  const tenant = await db.tenant.create({
    data,
  });

  res.status(201).json({
    success: true,
    data: tenant,
  });
};

export const updateTenant = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const data = req.body as UpdateTenantRequest;

  const existing = await db.tenant.findUnique({ where: { id } });
  if (!existing) {
    throw NotFoundError('Tenant');
  }

  const tenant = await db.tenant.update({
    where: { id },
    data,
  });

  res.json({
    success: true,
    data: tenant,
  });
};

export const deleteTenant = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  const existing = await db.tenant.findUnique({ where: { id } });
  if (!existing) {
    throw NotFoundError('Tenant');
  }

  await db.tenant.delete({
    where: { id },
  });

  res.json({
    success: true,
    data: { id },
  });
};
