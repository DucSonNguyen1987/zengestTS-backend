"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_model_1 = __importDefault(require("../models/User.model"));
const env_config_1 = require("../config/env.config");
const errors_1 = require("../utils/errors");
class AuthService {
    generateToken(userId, role) {
        const payload = {
            userId,
            role,
        };
        return jsonwebtoken_1.default.sign(payload, env_config_1.config.JWT_SECRET, {
            expiresIn: "7d",
        });
    }
    verifyToken(token) {
        try {
            const decoded = jsonwebtoken_1.default.verify(token, env_config_1.config.JWT_SECRET);
            return decoded;
        }
        catch (error) {
            if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
                throw new errors_1.AuthentificationError("Token invalide");
            }
            throw new errors_1.AuthentificationError("Erreur de vérification du token");
        }
    }
    async register(userData) {
        const existingUser = await User_model_1.default.findByEmail(userData.email);
        if (existingUser) {
            throw new errors_1.ConflictError("Cet email est déjà utilisé");
        }
        const user = new User_model_1.default(userData);
        await user.save();
        const token = this.generateToken(user._id.toString(), user.role);
        return { user, token };
    }
    async login(email, password) {
        const user = await User_model_1.default.findOne({ email }).select('+password');
        if (!user) {
            throw new errors_1.AuthentificationError("Identifiants incorrects");
        }
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            throw new errors_1.AuthentificationError("Identifiants incorrects");
        }
        if (!user.isActive) {
            throw new errors_1.AuthentificationError("Votre compte a été désactivé");
        }
        const token = this.generateToken(user._id.toString(), user.role);
        return { user, token };
    }
    async getUserById(userId) {
        const user = await User_model_1.default.findById(userId);
        if (!user) {
            throw new errors_1.AuthentificationError("Utilisateur introuvable");
        }
        if (!user.isActive) {
            throw new errors_1.AuthentificationError("Compte désactivé");
        }
        return user;
    }
    async emailExists(email) {
        const user = await User_model_1.default.findByEmail(email);
        return !!user;
    }
}
exports.AuthService = AuthService;
exports.default = new AuthService();
