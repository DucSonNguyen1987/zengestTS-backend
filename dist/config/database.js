"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.disconnectFromDB = exports.connectToDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
// Charger les variables d'environnement depuis le fichier .env
dotenv_1.default.config();
/**
 * Configuration de la connexion à la DB
 */
const connectToDB = async () => {
    try {
        // Révupère l'URI de connexion depuis les variables d'environnement ou utilise une valeur par défaut
        const mongoUri = process.env.MONGODB_URI;
        if (!mongoUri) {
            throw new Error('MONGODB_URI n\'est pas défini dans le .env');
        }
        await mongoose_1.default.connect(mongoUri);
        console.log('✅ Connexion à MongoDB réussie');
        console.log(`📦 Base de données: ${mongoose_1.default.connection.name}`);
    }
    catch (error) {
        console.error('❌ Erreur de connexion à MongoDB:', error);
        process.exit(1);
    }
};
exports.connectToDB = connectToDB;
/**
 * Fermeture de la connexion à la DB
 */
const disconnectFromDB = async () => {
    try {
        await mongoose_1.default.connection.close();
        console.log('🔌 Connexion à MongoDB fermée');
    }
    catch (error) {
        console.error('❌ Erreur lors de la fermeture de la connexion à MongoDB:', error);
    }
};
exports.disconnectFromDB = disconnectFromDB;
/**
 * Gestion   des events de connexion
 */
mongoose_1.default.connection.on('connected', () => {
    console.log('🔗 Mongoose connecté à MongoDB');
});
mongoose_1.default.connection.on('error', (err) => {
    console.error('❌ Erreur de connexion Mongoose:', err);
});
mongoose_1.default.connection.on('disconnected', () => {
    console.log('🔌 Mongoose déconnecté de MongoDB');
});
