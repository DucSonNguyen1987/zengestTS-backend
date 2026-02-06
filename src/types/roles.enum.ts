/**
 * Enumération des rôles utilisateur dans le système.
 */

export enum UserRole {
    ADMIN = "Admin",
    OWNER = "Owner",
    MANAGER = "Manager",
    KITCHEN = "Kitchen",
    STAFF_BAR = "Staff_bar",
    STAFF_SALLE = "Staff_salle",
    CLIENT = "Client"
}

/**
 * Statuts possibles d'une commande
 */
export enum OrderStatus {
  PENDING = 'pending',       // En attente
  PREPARING = 'preparing',   // En préparation
  READY = 'ready',          // Prête
  SERVED = 'served',        // Servie
  PAID = 'paid',            // Payée
  CANCELLED = 'cancelled'    // Annulée
}

/**
 * Statuts possibles d'une table
 */
export enum TableStatus {
  AVAILABLE = 'available',   // Disponible
  OCCUPIED = 'occupied',     // Occupée
  RESERVED = 'reserved'      // Réservée
}

/**
 * Catégories de plats
 */
export enum MenuCategory {
  ENTREE = 'entree',
  PLAT = 'plat',
  DESSERT = 'dessert',
  BOISSON = 'boisson',
  APERITIF = 'aperitif',
  VIN = 'vin',
  BIERE = 'biere',
  ALCOOL = 'alcool',
}




