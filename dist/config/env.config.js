"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isProduction = exports.isDevelopment = exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
/**
 * Fonction pour valider que toutes les variables d'environnement nécessaires sont présentes
 */
const validateEnv = () => {
    const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET"];
    // Vérifie que toutes les variables requises sont définies
    const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);
    if (missingVars.length > 0) {
        throw new Error(`❌ Variables d'environnement manquantes: ${missingVars.join(", ")}\n` +
            "Veuillez créer un fichier .env avec toutes les variables requises.");
    }
    return {
        PORT: parseInt(process.env.PORT || "3000", 10),
        MONGODB_URI: process.env.MONGODB_URI,
        JWT_SECRET: process.env.JWT_SECRET,
        JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
        NODE_ENV: process.env.NODE_ENV || "development",
    };
};
// Export de la configuration validée
// L'utilisation du ! (non-null assertion) indique à TypeScript que ces valeurs ne seront jamais undefined
exports.config = validateEnv();
// Helper pour vérifier si on est en mode développement
const isDevelopment = () => exports.config.NODE_ENV === "development";
exports.isDevelopment = isDevelopment;
// Helper pour vérifier si on est en mode production
const isProduction = () => exports.config.NODE_ENV === "production";
exports.isProduction = isProduction;
