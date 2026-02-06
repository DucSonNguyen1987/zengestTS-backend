"use strict";
/**Classes d'erreurs personnalisées pour l'app */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConflictError = exports.NotFoundError = exports.ValidationError = exports.AutorizationError = exports.AuthentificationError = exports.AppError = void 0;
// Classe de base pour toutes les erreurs
class AppError extends Error {
    constructor(stautsCode, message, isOperational = true) {
        super(message);
        this.statusCode = stautsCode;
        this.isOperational = isOperational;
        Object.setPrototypeOf(this, AppError.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
class AuthentificationError extends AppError {
    constructor(message = 'Non authentifié') {
        super(401, message);
        Object.setPrototypeOf(this, AuthentificationError.prototype);
    }
}
exports.AuthentificationError = AuthentificationError;
class AutorizationError extends AppError {
    constructor(message = 'Accès non autorisé') {
        super(403, message);
        Object.setPrototypeOf(this, AutorizationError.prototype);
    }
}
exports.AutorizationError = AutorizationError;
class ValidationError extends AppError {
    constructor(message = 'Données invalides') {
        super(400, message);
        Object.setPrototypeOf(this, ValidationError.prototype);
    }
}
exports.ValidationError = ValidationError;
class NotFoundError extends AppError {
    constructor(ressource = 'Ressource') {
        super(404, `${ressource} introuvable`);
        Object.setPrototypeOf(this, NotFoundError.prototype);
    }
}
exports.NotFoundError = NotFoundError;
class ConflictError extends AppError {
    constructor(message = 'Conflit de données ') {
        super(409, message);
        Object.setPrototypeOf(this, ConflictError.prototype);
    }
}
exports.ConflictError = ConflictError;
