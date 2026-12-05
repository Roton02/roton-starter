import { JwtPayload } from 'jsonwebtoken';

// Global augmentation of Express needs declaration merging (namespace + interface).
/* eslint-disable @typescript-eslint/no-namespace, @typescript-eslint/consistent-type-definitions */
declare global {
  namespace Express {
    interface Request {
      // Set by the auth middleware after the access token is verified.
      user?: JwtPayload;
    }
  }
}
/* eslint-enable @typescript-eslint/no-namespace, @typescript-eslint/consistent-type-definitions */

export {};
