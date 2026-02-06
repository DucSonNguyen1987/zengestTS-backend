"use strict";
// Service de validation
// => Centraliser les validations réutilisables
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationService = void 0;
class ValidationService {
    // Validation Email
    static isValidEmail(email) {
        const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
        return emailRegex.test(email);
    }
    // Valide un numéro de téléphone fr
    static isValidPhoneFR(phone) {
        // Format: +33612345678 ou 0612345678
        const phoneRegex = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;
        return phoneRegex.test(phone);
    }
    // Valide une URL
    static isValidURL(url) {
        try {
            new URL(url);
            return true;
        }
        catch {
            return false;
        }
    }
    // Valide une URL d'image
    static isValidImageURL(url) {
        if (!this.isValidURL(url))
            return false;
        return /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(url);
    }
    // Néttoie une chaîne de caractères
    static sanitizeString(str) {
        return str
            .toLowerCase()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }
    // Capitilise la première lettre de chaque mot
    static capitalize(str) {
        return str
            .toLowerCase()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }
    // Valide un prix (positif avec max 2 décimales)
    static isValidPrice(price) {
        if (price < 0)
            return false;
        return /^\d+(\.\d{1,2})?$/.test(price.toString());
    }
    // Valide une durée en minutes (entier)
    static isValidDuration(minutes) {
        return Number.isInteger(minutes) && minutes > 0;
    }
}
exports.ValidationService = ValidationService;
