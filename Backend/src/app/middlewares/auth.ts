import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import { Secret } from 'jsonwebtoken';
import config from '../../config';
import AppError from '../errors/AppError';
import { verifyToken } from '../utils/verifyToken';

// Usage: router.get('/x', auth(), handler)            -> any valid token
//        router.post('/x', auth('ADMIN'), handler)    -> token with role ADMIN
// The token is verified statelessly. If you need to revoke users, add a lookup here.
const auth = (...roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const header = req.headers.authorization;

      if (!header || !header.startsWith('Bearer ')) {
        throw new AppError(httpStatus.UNAUTHORIZED, 'You are not authorized!');
      }

      const token = header.slice('Bearer '.length).trim();
      const payload = verifyToken(token, config.jwt.access_secret as Secret);

      if (roles.length && !roles.includes(String(payload.role))) {
        throw new AppError(httpStatus.FORBIDDEN, 'Forbidden!');
      }

      req.user = payload;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
