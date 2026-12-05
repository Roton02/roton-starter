import jwt, { Secret, SignOptions } from 'jsonwebtoken';

export const generateToken = (
  payload: Record<string, unknown>,
  secret: Secret,
  expiresIn: SignOptions['expiresIn'],
): string => {
  return jwt.sign(payload, secret, { algorithm: 'HS256', expiresIn });
};
