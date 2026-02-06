"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateOptional = exports.authorizeOwnerOrAdmin = exports.authorize = exports.authenticate = void 0;
const errors_1 = require("../utils/errors");
const auth_service_1 = __importDefault(require("../services/auth.service"));
const roles_enum_1 = require("../types/roles.enum");
const authenticate = async (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            throw new errors_1.AuthentificationError('Token d\'authentification manquant');
        }
        if (!authHeader.startsWith('Bearer ')) {
            throw new errors_1.AuthentificationError('Format du token invalide. Utilisez: Bearer <token>');
        }
        const token = authHeader.split(' ')[1];
        if (!token) {
            throw new errors_1.AuthentificationError('Token manquant');
        }
        const decoded = auth_service_1.default.verifyToken(token);
        req.user = {
            userId: decoded.userId,
            role: decoded.role
        };
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.authenticate = authenticate;
const authorize = (...allowedRoles) => {
    return (req, _res, next) => {
        try {
            if (!req.user) {
                throw new errors_1.AuthentificationError('Authentification requise. Utilisez le middleware authenticate.');
            }
            const hasPermission = allowedRoles.includes(req.user.role);
            if (!hasPermission) {
                throw new errors_1.AutorizationError(`Accès réservé aux rôles : ${allowedRoles.join(', ')}`);
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.authorize = authorize;
const authorizeOwnerOrAdmin = (userIdParam = 'userId') => {
    return (req, _res, next) => {
        try {
            if (!req.user) {
                throw new errors_1.AuthentificationError('Authentification requise. Utilisez le middleware authenticate.');
            }
            const targetUserId = req.params[userIdParam];
            const currentUserId = req.user.userId;
            const isAdmin = req.user.role === roles_enum_1.UserRole.ADMIN;
            const isOwner = currentUserId === targetUserId;
            if (!isOwner && !isAdmin) {
                throw new errors_1.AutorizationError('Vous ne pouvez accéder qu\'à vos propres données');
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
};
exports.authorizeOwnerOrAdmin = authorizeOwnerOrAdmin;
const authenticateOptional = async (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            if (token) {
                const decoded = auth_service_1.default.verifyToken(token);
                req.user = {
                    userId: decoded.userId,
                    role: decoded.role
                };
            }
        }
        next();
    }
    catch (error) {
        next();
    }
};
exports.authenticateOptional = authenticateOptional;
