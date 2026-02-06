/**Classes d'erreurs personnalisées pour l'app */

// Classe de base pour toutes les erreurs
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(
    stautsCode: number,
    message: string,
    isOperational: boolean = true,
  ) {
    super(message);
    this.statusCode = stautsCode;
    this.isOperational = isOperational;

    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}


export class AuthentificationError extends AppError {
   constructor(message: string = 'Non authentifié'){
    super(401, message);
    Object.setPrototypeOf(this, AuthentificationError.prototype);
   } 
}

export class AutorizationError extends AppError {
    constructor(message : string = 'Accès non autorisé'){
        super(403, message);
        Object.setPrototypeOf(this, AutorizationError.prototype);
    }
}

export class ValidationError extends AppError {
    constructor(message: string = 'Données invalides'){
        super(400, message);
        Object.setPrototypeOf(this, ValidationError.prototype);
    }
}

export class NotFoundError extends AppError {
    constructor(ressource: string = 'Ressource'){
        super(404, `${ressource} introuvable`);
        Object.setPrototypeOf(this, NotFoundError.prototype);
    }
}
export class ConflictError extends AppError {
    constructor(message: string = 'Conflit de données '){
        super(409, message);
        Object.setPrototypeOf(this, ConflictError.prototype);
    }
}



