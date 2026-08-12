import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError';

export type Role = 'client' | 'admin';

export interface AuthRequest extends Request {
  userId?: string;
  role?: Role;
}

interface JwtPayload {
  userId: string;
  role: Role;
}

/** Exige un jeton valide ; injecte userId/role sur la requête. */
export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({ success: false, error: 'Connexion requise' });
    return;
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    res.status(500).json({ success: false, error: 'Configuration serveur invalide' });
    return;
  }

  jwt.verify(token, jwtSecret, (err, decoded) => {
    if (err || typeof decoded !== 'object' || decoded === null) {
      res.status(403).json({ success: false, error: 'Jeton invalide ou expiré' });
      return;
    }
    const payload = decoded as JwtPayload;
    req.userId = payload.userId;
    req.role = payload.role;
    next();
  });
};

/** À poser après authenticateToken : réserve la route au rôle admin. */
export const requireAdmin = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  if (req.role !== 'admin') {
    throw new AppError("Réservé à l'administrateur", 403);
  }
  next();
};

export const generateToken = (userId: string, role: Role): string => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT_SECRET manquant dans .env');
  }
  return jwt.sign({ userId, role }, jwtSecret, { expiresIn: '30d' });
};
