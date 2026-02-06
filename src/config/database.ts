import mongoose from 'mongoose';
import dotenv from 'dotenv';


// Charger les variables d'environnement depuis le fichier .env
dotenv.config();


/**
 * Configuration de la connexion à la DB
 */

export const connectToDB = async (): Promise<void> => {
    try {
        // Révupère l'URI de connexion depuis les variables d'environnement ou utilise une valeur par défaut
        const mongoUri = process.env.MONGODB_URI;

        if(!mongoUri) {
            throw new Error ('MONGODB_URI n\'est pas défini dans le .env')
        }

        await mongoose.connect(mongoUri);

        console.log('✅ Connexion à MongoDB réussie');
        console.log(`📦 Base de données: ${mongoose.connection.name}`);
    } catch (error) {
        console.error('❌ Erreur de connexion à MongoDB:', error);
        process.exit(1);
    }
};


/**
 * Fermeture de la connexion à la DB
 */

export const disconnectFromDB = async (): Promise<void> => {
    try {
        await mongoose.connection.close();
        console.log('🔌 Connexion à MongoDB fermée');
    } catch (error) {
        console.error('❌ Erreur lors de la fermeture de la connexion à MongoDB:', error);
    }
};



/** 
 * Gestion   des events de connexion
 */

mongoose.connection.on('connected', () => {
    console.log('🔗 Mongoose connecté à MongoDB');
})

mongoose.connection.on('error', (err) => {
    console.error('❌ Erreur de connexion Mongoose:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('🔌 Mongoose déconnecté de MongoDB');
});


