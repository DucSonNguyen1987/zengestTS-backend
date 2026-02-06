"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
/**
 * Service de gestion des MDP
 */
class PasswordService {
    /**
     * Hash du MDP
     * @param password - MDP
     * @returns MDP hashé
     */
    static async hash(password) {
        try {
            const salt = await bcryptjs_1.default.genSalt(this.SALT_ROUNDS);
            return await bcryptjs_1.default.hash(password, salt);
        }
        catch (error) {
            throw new Error('Erreur lors du hashage du mot de passe');
        }
    }
    /**
     *  Compare un MDP avec son hash
     * @param password => MDP
     * @param hash => hash stocké en DB
     * @returns true si correspondance
     */
    static async compare(password, hash) {
        try {
            return await bcryptjs_1.default.compare(password, hash);
        }
        catch (error) {
            return false;
        }
    }
    /**
     * Valide la force d'un MDP
     * @param password => MDP à valider
     * @returns Objet avec valid (boolean) et errors (array)
     */
    static validate(password) {
        const errors = [];
        // Longueur minimale
        if (!password || password.length < this.MIN_LENGTH) {
            errors.push(`Le mot de passe doit contenir au moins ${this.MIN_LENGTH} caractères`);
        }
        // Au moins une majuscule
        if (!/[A-Z]/.test(password)) {
            errors.push('Le mot de passe doit contenir au moins une majuscule.');
        }
        // Au moins un chiffre
        if (!/[0-9]/.test(password)) {
            errors.push('Le mot de passe doit contenir au moins un chiffre.');
        }
        // Au moins un caractère spécial
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            errors.push('Le mot de passe doit contenir au moins un caractère spécial (!@#$%^&*...)');
        }
        return {
            valid: errors.length === 0,
            errors
        };
    }
    /**
     * Génère un MDP aléatoire sécurisé
     * @param length => longueur souhaitée ( RANDOM_PASSWORD_LENGTH)
     * @returns MDP généré
     */
    static generate(length = this.RANDOM_PASSWORD_LENGTH) {
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = '0123456789';
        const specials = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        const allChars = lowercase + uppercase + numbers + specials;
        let password = '';
        // Garantir au moins un caractère de chaque type
        password += lowercase[Math.floor(Math.random() * lowercase.length)];
        password += uppercase[Math.floor(Math.random() * lowercase.length)];
        password += numbers[Math.floor(Math.random() * lowercase.length)];
        password += specials[Math.floor(Math.random() * lowercase.length)];
        // Compléter avec des caractères aléatoires
        for (let i = password.length; i < length; i++) {
            password += allChars[Math.floor(Math.random() * allChars.length)];
        }
        // Mélanger les caractères
        return password.split('').sort(() => Math.random() - 0.5).join('');
    }
}
exports.PasswordService = PasswordService;
// Configuration
PasswordService.SALT_ROUNDS = 10;
PasswordService.MIN_LENGTH = 8;
PasswordService.RANDOM_PASSWORD_LENGTH = 12;
