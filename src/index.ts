import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { config } from './config/env.config';
import { connectToDB } from './config/database';
import routes from './routes';
import { AppError } from './utils/errors';

const app: Application = express();

app.use(cors({
  origin: config.NODE_ENV === 'production' 
    ? ['https://votredomaine.com'] 
    : '*',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (config.NODE_ENV === 'development') {
  app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

app.get('/', (_req: Request, res: Response) => {
  res.json({
    message: 'Restaurant API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      health: '/health'
    }
  });
});

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.NODE_ENV
  });
});

app.use('/api', routes);

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} introuvable`
  });
});

app.use((
  err: Error | AppError,
  _req: Request,
  _res: Response,
  _next: NextFunction
): any => {
  if (config.NODE_ENV === 'development') {
    console.error('❌ Erreur:', err);
  }

  if (err instanceof AppError) {
    return _res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(config.NODE_ENV === 'development' && { stack: err.stack })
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

  if (err.name === 'MongoServerError' && (err as any).code === 11000) {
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
    message: config.NODE_ENV === 'production' 
      ? 'Une erreur est survenue' 
      : err.message,
    ...(config.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const startServer = async () => {
  try {
    await connectToDB();

    // En mode test, Jest importe app directement via supertest
    // → pas besoin de listen(), et ça évite le warning "open handles"
    if (config.NODE_ENV !== 'test') {
      app.listen(config.PORT, () => {
        console.log('');
        console.log('🚀 ================================');
        console.log(`🚀 Serveur démarré avec succès`);
        console.log('🚀 ================================');
        console.log(`📍 URL: http://localhost:${config.PORT}`);
        console.log(`🌍 Environnement: ${config.NODE_ENV}`);
        console.log('🔐 Routes authentification:');
        console.log(`   POST   http://localhost:${config.PORT}/api/auth/register`);
        console.log(`   POST   http://localhost:${config.PORT}/api/auth/login`);
        console.log(`   GET    http://localhost:${config.PORT}/api/auth/me`);
        console.log('🚀 ================================');
        console.log('');
      });
    }
  } catch (error) {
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

export default app;