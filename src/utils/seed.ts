/**
 * Script pour peupler la base de données avec des données de test
 * 
 * Utilisation :
 * npm run seed
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.model';
import MenuItem from '../models/MenuItem.model';
import Table from '../models/Table.model';
import { UserRole } from '../types/roles.enum';
import { MenuCategory, TableStatus } from '../types/roles.enum';

// Charger les variables d'environnement
dotenv.config();

/**
 * Données de test pour les utilisateurs
 */
const usersData = [
  {
    firstName: 'Admin',
    lastName: 'Principal',
    email: 'admin@restaurant.com',
    password: 'Admin123!',
    role: UserRole.ADMIN,
    phone: '+33612345678',
    isActive: true
  },
  {
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'owner@restaurant.com',
    password: 'Owner123!',
    role: UserRole.OWNER,
    phone: '+33612345679',
    isActive: true
  },
  {
    firstName: 'Marie',
    lastName: 'Martin',
    email: 'manager@restaurant.com',
    password: 'Manager123!',
    role: UserRole.MANAGER,
    phone: '+33612345680',
    isActive: true
  },
  {
    firstName: 'Pierre',
    lastName: 'Chef',
    email: 'kitchen@restaurant.com',
    password: 'Kitchen123!',
    role: UserRole.KITCHEN,
    phone: '+33612345681',
    isActive: true
  },
  {
    firstName: 'Sophie',
    lastName: 'Serveuse',
    email: 'staff@restaurant.com',
    password: 'Staff123!',
    role: UserRole.STAFF_SALLE,
    phone: '+33612345682',
    isActive: true
  },
  {
    firstName: 'Client',
    lastName: 'Test',
    email: 'client@test.com',
    password: 'Client123!',
    role: UserRole.CLIENT,
    phone: '+33612345683',
    isActive: true
  }
];

/**
 * Données de test pour le menu
 */
const menuItemsData = [
  {
    name: 'Salade César',
    description: 'Salade romaine, poulet grillé, parmesan, croûtons et sauce César maison',
    category: MenuCategory.ENTREE,
    price: 12.50,
    ingredients: ['laitue romaine', 'poulet', 'parmesan', 'croûtons', 'sauce césar'],
    allergens: ['gluten', 'lactose', 'œufs'],
    available: true,
    preparationTime: 10
  },
  {
    name: 'Soupe à l\'oignon',
    description: 'Soupe traditionnelle française avec oignons caramélisés et croûtons gratinés',
    category: MenuCategory.ENTREE,
    price: 8.00,
    ingredients: ['oignons', 'bouillon', 'pain', 'fromage'],
    allergens: ['gluten', 'lactose'],
    available: true,
    preparationTime: 15
  },
  {
    name: 'Steak Frites',
    description: 'Entrecôte grillée (250g) avec frites maison et sauce au poivre',
    category: MenuCategory.PLAT,
    price: 22.00,
    ingredients: ['bœuf', 'pommes de terre', 'sauce poivre', 'beurre'],
    allergens: ['lactose'],
    available: true,
    preparationTime: 20
  },
  {
    name: 'Saumon Grillé',
    description: 'Filet de saumon grillé avec légumes de saison et riz basmati',
    category: MenuCategory.PLAT,
    price: 24.50,
    ingredients: ['saumon', 'légumes', 'riz', 'citron', 'huile d\'olive'],
    allergens: ['poisson'],
    available: true,
    preparationTime: 25
  },
  {
    name: 'Risotto aux champignons',
    description: 'Risotto crémeux aux champignons des bois et parmesan',
    category: MenuCategory.PLAT,
    price: 18.00,
    ingredients: ['riz arborio', 'champignons', 'parmesan', 'vin blanc', 'bouillon'],
    allergens: ['lactose'],
    available: true,
    preparationTime: 30
  },
  {
    name: 'Tiramisu',
    description: 'Dessert italien traditionnel au mascarpone et café',
    category: MenuCategory.DESSERT,
    price: 7.50,
    ingredients: ['mascarpone', 'café', 'biscuits', 'cacao', 'œufs'],
    allergens: ['lactose', 'œufs', 'gluten'],
    available: true,
    preparationTime: 5
  },
  {
    name: 'Crème brûlée',
    description: 'Dessert français classique à la vanille avec sucre caramélisé',
    category: MenuCategory.DESSERT,
    price: 6.50,
    ingredients: ['crème', 'œufs', 'sucre', 'vanille'],
    allergens: ['lactose', 'œufs'],
    available: true,
    preparationTime: 5
  },
  {
    name: 'Coca Cola',
    description: 'Coca Cola 33cl',
    category: MenuCategory.BOISSON,
    price: 3.50,
    ingredients: ['eau', 'sucre', 'colorants'],
    allergens: [],
    available: true,
    preparationTime: 1
  },
  {
    name: 'Vin rouge - Bordeaux',
    description: 'Verre de vin rouge Bordeaux AOC',
    category: MenuCategory.APERITIF,
    price: 6.00,
    ingredients: ['raisin'],
    allergens: ['sulfites'],
    available: true,
    preparationTime: 1
  }
];

/**
 * Données de test pour les tables
 */
const tablesData = [
  { tableNumber: 1, capacity: 2, status: TableStatus.AVAILABLE, location: 'terrasse' },
  { tableNumber: 2, capacity: 2, status: TableStatus.AVAILABLE, location: 'terrasse' },
  { tableNumber: 3, capacity: 4, status: TableStatus.AVAILABLE, location: 'interieur' },
  { tableNumber: 4, capacity: 4, status: TableStatus.AVAILABLE, location: 'interieur' },
  { tableNumber: 5, capacity: 6, status: TableStatus.AVAILABLE, location: 'interieur' },
  { tableNumber: 6, capacity: 8, status: TableStatus.AVAILABLE, location: 'salle-privee' },
  { tableNumber: 7, capacity: 2, status: TableStatus.AVAILABLE, location: 'bar' },
  { tableNumber: 8, capacity: 2, status: TableStatus.AVAILABLE, location: 'bar' },
  { tableNumber: 9, capacity: 4, status: TableStatus.AVAILABLE, location: 'jardin' },
  { tableNumber: 10, capacity: 10, status: TableStatus.AVAILABLE, location: 'salle-privee' }
];

/**
 * Fonction principale pour peupler la base
 */
async function seedDatabase(): Promise<void> {
  try {
    // Connexion à MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_db';
    await mongoose.connect(mongoUri);
    console.log('✅ Connecté à MongoDB');

    // Supprimer toutes les données existantes
    console.log('🗑️  Suppression des données existantes...');
    await User.deleteMany({});
    await MenuItem.deleteMany({});
    await Table.deleteMany({});

    // Créer les utilisateurs UN PAR UN pour déclencher le hook pre-save
    console.log('👤 Création des utilisateurs...');
    const users = [];
    for (const userData of usersData) {
      const user = new User(userData);
      await user.save(); // Ceci déclenche le hook pre-save qui hashe le mot de passe
      users.push(user);
    }
    console.log(`✅ ${users.length} utilisateurs créés`);

    // Créer les items du menu
    console.log('🍽️  Création des plats...');
    const menuItems = await MenuItem.insertMany(menuItemsData);
    console.log(`✅ ${menuItems.length} plats créés`);

    // Créer les tables
    console.log('🪑 Création des tables...');
    const tables = await Table.insertMany(tablesData);
    console.log(`✅ ${tables.length} tables créées`);

    console.log('\n✨ Base de données peuplée avec succès!\n');
    
    // Afficher les comptes de test
    console.log('📋 Comptes de test créés:');
    console.log('─'.repeat(80));
    usersData.forEach(user => {
      console.log(`${user.role.toUpperCase().padEnd(15)} | ${user.email.padEnd(30)} | ${user.password}`);
    });
    console.log('─'.repeat(80));
    console.log('\n⚠️  NOTE: Les mots de passe ont été hashés en base de données');
    console.log('✅ Utilisez les mots de passe ci-dessus pour vous connecter\n');

  } catch (error) {
    console.error('❌ Erreur lors du peuplement:', error);
  } finally {
    // Fermer la connexion
    await mongoose.connection.close();
    console.log('👋 Connexion fermée');
    process.exit(0);
  }
}

// Exécuter le script
seedDatabase();