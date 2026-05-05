import { JwtPayload } from '@workspace/types';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
