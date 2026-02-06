"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.getMe = exports.login = exports.register = void 0;
const auth_service_1 = __importDefault(require("../services/auth.service"));
const register = async (req, res, next) => {
    try {
        const { user, token } = await auth_service_1.default.register(req.body);
        res.status(201).json({
            success: true,
            message: 'Inscription réussie',
            data: {
                token,
                user: { id: user._id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: user.role,
                    phone: user.phone,
                    isActive: user.isActive,
                    createdAt: user.createdAt
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
    ;
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const { user, token } = await auth_service_1.default.login(email, password);
        res.status(200).json({
            success: true,
            message: 'Connexion réussie',
            data: {
                data: {
                    token,
                    user: { id: user._id,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        email: user.email,
                        role: user.role,
                        phone: user.phone,
                        isActive: user.isActive,
                    }
                }
            }
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const getMe = async (req, res, next) => {
    try {
        if (!req.user) {
            throw new Error('Utitlisateur non authentifié');
        }
        const user = await auth_service_1.default.getUserById(req.user.userId);
        res.status(200).json({
            success: true,
            data: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                phone: user.phone,
                isActive: user.isActive,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMe = getMe;
const logout = (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'Déconnexion réussie. Supprimez le token coté client'
    });
};
exports.logout = logout;
