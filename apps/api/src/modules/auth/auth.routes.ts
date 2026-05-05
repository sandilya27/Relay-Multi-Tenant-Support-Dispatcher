import { Router } from 'express';
import { login, getMe } from './auth.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validate.js';
import { LoginSchema } from '@workspace/types';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const authRoutes: Router = Router();

authRoutes.post('/login', validateRequest(LoginSchema), asyncHandler(login));
authRoutes.get('/me', authenticate, asyncHandler(getMe));
