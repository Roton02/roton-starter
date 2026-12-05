import jwt, { JwtPayload, Secret } from 'jsonwebtoken';

// Pin the algorithm so a token signed with "none" or a different algorithm is rejected.
export const verifyToken = (token: string, secret: Secret): JwtPayload => {
  const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
  if (typeof decoded === 'string') {
    throw new Error('Invalid token payload');
  }
  return decoded;
};
