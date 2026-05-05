import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UnauthorizedError, ForbiddenError } from '../errors/errors.js';
import { JwtPayload } from '@workspace/types';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw UnauthorizedError('Missing or invalid authorization header');
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    throw UnauthorizedError('Malformed authorization header');
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as unknown as JwtPayload;
    req.user = payload;
    next();
  } catch (error) {
    throw UnauthorizedError('Invalid or expired token');
  }
};

export const requireSuperadmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    throw UnauthorizedError('Authentication required');
  }

  if (req.user.role !== 'SUPERADMIN') {
    throw ForbiddenError('Superadmin access required');
  }

  next();
};

export const requireTenantAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    throw UnauthorizedError('Authentication required');
  }

  if (req.user.role === 'SUPERADMIN') {
    // Superadmins can do anything, but they usually don't have a tenantId
    return next();
  }

  if (req.user.role !== 'TENANT_ADMIN' || !req.user.tenantId) {
    throw ForbiddenError('Tenant admin access required');
  }

  next();
};
