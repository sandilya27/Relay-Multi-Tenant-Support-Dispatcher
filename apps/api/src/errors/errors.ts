import { AppError } from './AppError.js';
import { ZodError } from 'zod';

export const NotFoundError = (resource = 'Resource') =>
  new AppError(`${resource} not found`, 404, 'NOT_FOUND');

export const ForbiddenError = (message = 'Forbidden access') =>
  new AppError(message, 403, 'FORBIDDEN');

export const UnauthorizedError = (message = 'Unauthorized') =>
  new AppError(message, 401, 'UNAUTHORIZED');

export const ValidationError = (error: ZodError) =>
  new AppError('Validation failed', 422, 'VALIDATION_ERROR', true, error.format());

export const ConflictError = (message = 'Conflict') =>
  new AppError(message, 409, 'CONFLICT');

export const InternalError = (message = 'Internal server error') =>
  new AppError(message, 500, 'INTERNAL_ERROR', false);
