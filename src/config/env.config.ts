import dotenv from "dotenv";

dotenv.config();

/**
 * Interface pour typer les variables d'environnement
 * => Permet d'avoir l'auto-complétion et de s'assurer que les variables nécessaires sont présentes
 */

interface EnvConfig {
  PORT: number;
  MONGODB_URI: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  NODE_ENV: "development" | "production" | "test";
}

/**
 * Fonction pour valider que toutes les variables d'environnement nécessaires sont présentes
 */

const validateEnv = (): EnvConfig  => {
  const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET"];

  // Vérifie que toutes les variables requises sont définies
  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName],
  );

  if (missingVars.length > 0) {
    throw new Error(
      `❌ Variables d'environnement manquantes: ${missingVars.join(", ")}\n` +
        "Veuillez créer un fichier .env avec toutes les variables requises.",
    );
  }

  return {
    PORT : parseInt(process.env.PORT || "3000", 10),
    MONGODB_URI: process.env.MONGODB_URI!,
    JWT_SECRET: process.env.JWT_SECRET!,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
    NODE_ENV:
      (process.env.NODE_ENV as EnvConfig["NODE_ENV"]) || "development",

  }
};

// Export de la configuration validée
// L'utilisation du ! (non-null assertion) indique à TypeScript que ces valeurs ne seront jamais undefined

export const config = validateEnv();

// Helper pour vérifier si on est en mode développement
export const isDevelopment = (): boolean => config.NODE_ENV === "development";

// Helper pour vérifier si on est en mode production
export const isProduction = (): boolean => config.NODE_ENV === "production";


