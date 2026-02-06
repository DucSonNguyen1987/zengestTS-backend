"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const env_config_1 = require("./config/env.config");
const database_1 = require("./config/database");
const routes_1 = __importDefault(require("./routes"));
const errors_1 = require("./utils/errors");
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: env_config_1.config.NODE_ENV === 'production'
        ? ['https://votredomaine.com']
        : '*',
    credentials: true
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
if (env_config_1.config.NODE_ENV === 'development') {
    app.use((req, _res, next) => {
        console.log(`${req.method} ${req.path}`);
        next();
    });
}
app.get('/', (_req, res) => {
    res.json({
        message: 'Restaurant API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            health: '/health'
        }
    });
});
app.get('/health', (_req, res) => {
    res.status(200).json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: env_config_1.config.NODE_ENV
    });
});
app.use('/api', routes_1.default);
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.originalUrl} introuvable`
    });
});
app.use((err, _req, _res, _next) => {
    if (env_config_1.config.NODE_ENV === 'development') {
        console.error('❌ Erreur:', err);
    }
    if (err instanceof errors_1.AppError) {
        return _res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(env_config_1.config.NODE_ENV === 'development' && { stack: err.stack })
        });
    }
    if (err.name === 'ValidationError') {
        return _res.status(400).json({
            success: false,
            message: 'Erreur de validation des données',
            errors: err.message
        });
    }
    if (err.name === 'CastError') {
        return _res.status(400).json({
            success: false,
            message: 'ID invalide'
        });
    }
    if (err.name === 'MongoServerError' && err.code === 11000) {
        return _res.status(409).json({
            success: false,
            message: 'Cette valeur existe déjà'
        });
    }
    if (err.name === 'JsonWebTokenError') {
        return _res.status(401).json({
            success: false,
            message: 'Token invalide'
        });
    }
    if (err.name === 'TokenExpiredError') {
        return _res.status(401).json({
            success: false,
            message: 'Token expiré'
        });
    }
    return _res.status(500).json({
        success: false,
        message: env_config_1.config.NODE_ENV === 'production'
            ? 'Une erreur est survenue'
            : err.message,
        ...(env_config_1.config.NODE_ENV === 'development' && { stack: err.stack })
    });
});
const startServer = async () => {
    try {
        await (0, database_1.connectToDB)();
        app.listen(env_config_1.config.PORT, () => {
            console.log('');
            console.log('🚀 ================================');
            console.log(`🚀 Serveur démarré avec succès`);
            console.log('🚀 ================================');
            console.log(`📍 URL: http://localhost:${env_config_1.config.PORT}`);
            console.log(`🌍 Environnement: ${env_config_1.config.NODE_ENV}`);
            console.log('🔐 Routes authentification:');
            console.log(`   POST   http://localhost:${env_config_1.config.PORT}/api/auth/register`);
            console.log(`   POST   http://localhost:${env_config_1.config.PORT}/api/auth/login`);
            console.log(`   GET    http://localhost:${env_config_1.config.PORT}/api/auth/me`);
            console.log('🚀 ================================');
            console.log('');
        });
    }
    catch (error) {
        console.error('❌ Erreur au démarrage du serveur:', error);
        process.exit(1);
    }
};
process.on('SIGTERM', () => {
    console.log('SIGTERM reçu, arrêt du serveur...');
    process.exit(0);
});
process.on('SIGINT', () => {
    console.log('SIGINT reçu, arrêt du serveur...');
    process.exit(0);
});
startServer();
exports.default = app;
