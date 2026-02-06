import { Request, Response, NextFunction } from 'express';
import { AuthentificationError, AutorizationError } from '../utils/errors';
import AuthService from '../services/auth.service';
import { UserRole } from '../types/roles.enum';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: string;
      };
    }
  }
}

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AuthentificationError('Token d\'authentification manquant');
    }

    if (!authHeader.startsWith('Bearer ')) {
      throw new AuthentificationError(
        'Format du token invalide. Utilisez: Bearer <token>'
      );
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw new AuthentificationError('Token manquant');
    }

    const decoded = AuthService.verifyToken(token);

    req.user = {
      userId: decoded.userId,
      role: decoded.role
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AuthentificationError(
          'Authentification requise. Utilisez le middleware authenticate.'
        );
      }

      const hasPermission = allowedRoles.includes(req.user.role as UserRole);

      if (!hasPermission) {
        throw new AutorizationError(
          `Accès réservé aux rôles : ${allowedRoles.join(', ')}`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const authorizeOwnerOrAdmin = (userIdParam: string = 'userId') => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AuthentificationError(
          'Authentification requise. Utilisez le middleware authenticate.'
        );
      }

      const targetUserId = req.params[userIdParam];
      const currentUserId = req.user.userId;
      const isAdmin = req.user.role === UserRole.ADMIN;

      const isOwner = currentUserId === targetUserId;

      if (!isOwner && !isAdmin) {
        throw new AutorizationError(
          'Vous ne pouvez accéder qu\'à vos propres données'
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

export const authenticateOptional = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];

      if (token) {
        const decoded = AuthService.verifyToken(token);
        req.user = {
          userId: decoded.userId,
          role: decoded.role
        };
      }
    }

    next();
  } catch (error) {
    next();
  }
};