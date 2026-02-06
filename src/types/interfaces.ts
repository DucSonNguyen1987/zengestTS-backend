import {UserRole, OrderStatus, TableStatus, MenuCategory} from '../types/roles.enum';

/**
 * Interface pour un user
 */

export interface IUser {
    _id? : string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: UserRole;
    phone?: string;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

/**
 * Interface pour un item du menu
 */

export interface IMenuItem {
    _id?: string;
    name: string;
    description : string;
    category: MenuCategory;
    price: number;
    ingredients: string[];
    allergens?: string[];
    available: boolean;
    imageUrl?: string;
    preparationTime: number; // en minutes
    createdAt?: Date;
    updatedAt?: Date;
}

/**
 * Interface pour une table
 */

export interface ITable {
    _id?: string;
    tableNumber: number;
    capacity: number;
    status: TableStatus;
    location?: string;
    positionX?: number;
    positionY?: number;
    createdAt?: Date;
    updatedAt?: Date;
}


/**
 * Inteface pour un item dans une commande
 */

export interface IOrderItem {
    menuItem: string; // Référence à l'ID de l'item du menu
    quantity: number;
    price: number; // Prix unitaire au moment de la commande
    specialInstructions?: string;
}

/**
 * Interface pour une commande
 */

export interface IOrder {
    _id?: string;
    orderNumber: string;
    table : string; // Référence à l'ID de la table
    client?: string; // Référence à l'ID de l'utilisateur (client)
    items: IOrderItem[];
    status: OrderStatus;
    totalAmount: number;
    assignedTo?: string; // Référence à l'ID de l'utilisateur (serveur/cuisinier)
    notes: string;
    createdAt?: Date;
    updatedAt?: Date;
}

/**
 * Interface pour une réservation
 */

export interface IReservation {
    _id?: string;
    client: string; // Référence à l'ID de l'utilisateur (client)
    table : string;
    date: Date;
    numberOfGuests: number;
    duration: number; // en minutes
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
    specialRequests?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

/**
 * Types utilitaires TS
 */

// Création d'un user sans l'ID et les timestamps

export type CreateUserDTO = Omit<IUser, '_id' | 'createdAt' | 'updatedAt'>;

// Type pour la MAJ d'un user (sauf _id)

export type UpdateUserDTO = Partial<Omit<IUser, '_id' | 'password' | 'createdAt' | 'updatedAt'>>;

// Type pour la connexion d'un user

export type LoginDTO = Pick<IUser, 'email' | 'password'>;

// Type pour la réponse d'authentification

export interface AuthResponse {
    user: Omit<IUser, 'password'>;
    token: string;
}



