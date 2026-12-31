import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const generateAccessToken = (payload) =>
  jwt.sign(payload, env.jwtSecret, { algorithm: 'HS256', expiresIn: env.jwtExpiresIn });

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
