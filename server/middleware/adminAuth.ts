import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AdminRequest extends Request {
  adminId?: string;
  admin?: {
    id: string;
    email: string;
  };
}

// Fixed admin credentials (should be in .env in production)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@pixelperfect.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'admin-secret-key-change-in-production';

export const authenticateAdmin = (
  req: AdminRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Admin access token required' });
  }

  jwt.verify(token, ADMIN_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired admin token' });
    }

    const payload = decoded as { adminId: string; email: string; isAdmin: boolean };
    if (!payload.isAdmin) {
      return res.status(403).json({ error: 'Not authorized as admin' });
    }

    req.adminId = payload.adminId;
    req.admin = {
      id: payload.adminId,
      email: payload.email,
    };
    next();
  });
};

export { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SECRET };

