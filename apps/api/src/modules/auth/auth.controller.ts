import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../../lib/db.js';
import { env } from '../../config/env.js';
import { UnauthorizedError } from '../../errors/errors.js';
import { LoginRequest, AuthResponse, JwtPayload } from '@workspace/types';

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body as LoginRequest;

  const user = await db.user.findUnique({
    where: { email },
    include: { tenant: true },
  });

  if (!user) {
    throw UnauthorizedError('Invalid credentials');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw UnauthorizedError('Invalid credentials');
  }

  const payload: JwtPayload = {
    userId: user.id,
    tenantId: user.tenantId,
    role: user.role as 'SUPERADMIN' | 'TENANT_ADMIN',
  };

  const token = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });

  const response: AuthResponse = {
    success: true,
    data: {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role as 'SUPERADMIN' | 'TENANT_ADMIN',
        tenantId: user.tenantId,
      },
    },
  };

  res.json(response);
};

export const getMe = async (req: Request, res: Response) => {
  const userId = req.user!.userId;

  const user = await db.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw UnauthorizedError('User no longer exists');
  }

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
      },
    },
  });
};
