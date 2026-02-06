"use strict";
/**
 * Script pour peupler la base de données avec des données de test
 *
 * Utilisation :
 * npm run seed
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const User_model_1 = __importDefault(require("../models/User.model"));
const MenuItem_model_1 = __importDefault(require("../models/MenuItem.model"));
const Table_model_1 = __importDefault(require("../models/Table.model"));
const roles_enum_1 = require("../types/roles.enum");
const roles_enum_2 = require("../types/roles.enum");
// Charger les variables d'environnement
dotenv_1.default.config();
/**
 * Données de test pour les utilisateurs
 */
const usersData = [
    {
        firstName: 'Admin',
        lastName: 'Principal',
        email: 'admin@restaurant.com',
        password: 'Admin123!',
        role: roles_enum_1.UserRole.ADMIN,
        phone: '+33612345678',
        isActive: true
    },
    {
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'owner@restaurant.com',
        password: 'Owner123!',
        role: roles_enum_1.UserRole.OWNER,
        phone: '+33612345679',
        isActive: true
    },
    {
        firstName: 'Marie',
        lastName: 'Martin',
        email: 'manager@restaurant.com',
        password: 'Manager123!',
        role: roles_enum_1.UserRole.MANAGER,
        phone: '+33612345680',
        isActive: true
    },
    {
        firstName: 'Pierre',
        lastName: 'Chef',
        email: 'kitchen@restaurant.com',
        password: 'Kitchen123!',
        role: roles_enum_1.UserRole.KITCHEN,
        phone: '+33612345681',
        isActive: true
    },
    {
        firstName: 'Sophie',
        lastName: 'Serveuse',
        email: 'staff@restaurant.com',
        password: 'Staff123!',
        role: roles_enum_1.UserRole.STAFF_SALLE,
        phone: '+33612345682',
        isActive: true
    },
    {
        firstName: 'Client',
        lastName: 'Test',
        email: 'client@test.com',
        password: 'Client123!',
        role: roles_enum_1.UserRole.CLIENT,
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
        category: roles_enum_2.MenuCategory.ENTREE,
        price: 12.50,
        ingredients: ['laitue romaine', 'poulet', 'parmesan', 'croûtons', 'sauce césar'],
        allergens: ['gluten', 'lactose', 'œufs'],
        available: true,
        preparationTime: 10
    },
    {
        name: 'Soupe à l\'oignon',
        description: 'Soupe traditionnelle française avec oignons caramélisés et croûtons gratinés',
        category: roles_enum_2.MenuCategory.ENTREE,
        price: 8.00,
        ingredients: ['oignons', 'bouillon', 'pain', 'fromage'],
        allergens: ['gluten', 'lactose'],
        available: true,
        preparationTime: 15
    },
    {
        name: 'Steak Frites',
        description: 'Entrecôte grillée (250g) avec frites maison et sauce au poivre',
        category: roles_enum_2.MenuCategory.PLAT,
        price: 22.00,
        ingredients: ['bœuf', 'pommes de terre', 'sauce poivre', 'beurre'],
        allergens: ['lactose'],
        available: true,
        preparationTime: 20
    },
    {
        name: 'Saumon Grillé',
        description: 'Filet de saumon grillé avec légumes de saison et riz basmati',
        category: roles_enum_2.MenuCategory.PLAT,
        price: 24.50,
        ingredients: ['saumon', 'légumes', 'riz', 'citron', 'huile d\'olive'],
        allergens: ['poisson'],
        available: true,
        preparationTime: 25
    },
    {
        name: 'Risotto aux champignons',
        description: 'Risotto crémeux aux champignons des bois et parmesan',
        category: roles_enum_2.MenuCategory.PLAT,
        price: 18.00,
        ingredients: ['riz arborio', 'champignons', 'parmesan', 'vin blanc', 'bouillon'],
        allergens: ['lactose'],
        available: true,
        preparationTime: 30
    },
    {
        name: 'Tiramisu',
        description: 'Dessert italien traditionnel au mascarpone et café',
        category: roles_enum_2.MenuCategory.DESSERT,
        price: 7.50,
        ingredients: ['mascarpone', 'café', 'biscuits', 'cacao', 'œufs'],
        allergens: ['lactose', 'œufs', 'gluten'],
        available: true,
        preparationTime: 5
    },
    {
        name: 'Crème brûlée',
        description: 'Dessert français classique à la vanille avec sucre caramélisé',
        category: roles_enum_2.MenuCategory.DESSERT,
        price: 6.50,
        ingredients: ['crème', 'œufs', 'sucre', 'vanille'],
        allergens: ['lactose', 'œufs'],
        available: true,
        preparationTime: 5
    },
    {
        name: 'Coca Cola',
        description: 'Coca Cola 33cl',
        category: roles_enum_2.MenuCategory.BOISSON,
        price: 3.50,
        ingredients: ['eau', 'sucre', 'colorants'],
        allergens: [],
        available: true,
        preparationTime: 1
    },
    {
        name: 'Vin rouge - Bordeaux',
        description: 'Verre de vin rouge Bordeaux AOC',
        category: roles_enum_2.MenuCategory.APERITIF,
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
    { tableNumber: 1, capacity: 2, status: roles_enum_2.TableStatus.AVAILABLE, location: 'terrasse' },
    { tableNumber: 2, capacity: 2, status: roles_enum_2.TableStatus.AVAILABLE, location: 'terrasse' },
    { tableNumber: 3, capacity: 4, status: roles_enum_2.TableStatus.AVAILABLE, location: 'interieur' },
    { tableNumber: 4, capacity: 4, status: roles_enum_2.TableStatus.AVAILABLE, location: 'interieur' },
    { tableNumber: 5, capacity: 6, status: roles_enum_2.TableStatus.AVAILABLE, location: 'interieur' },
    { tableNumber: 6, capacity: 8, status: roles_enum_2.TableStatus.AVAILABLE, location: 'salle-privee' },
    { tableNumber: 7, capacity: 2, status: roles_enum_2.TableStatus.AVAILABLE, location: 'bar' },
    { tableNumber: 8, capacity: 2, status: roles_enum_2.TableStatus.AVAILABLE, location: 'bar' },
    { tableNumber: 9, capacity: 4, status: roles_enum_2.TableStatus.AVAILABLE, location: 'jardin' },
    { tableNumber: 10, capacity: 10, status: roles_enum_2.TableStatus.AVAILABLE, location: 'salle-privee' }
];
/**
 * Fonction principale pour peupler la base
 */
async function seedDatabase() {
    try {
        // Connexion à MongoDB
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_db';
        await mongoose_1.default.connect(mongoUri);
        console.log('✅ Connecté à MongoDB');
        // Supprimer toutes les données existantes
        console.log('🗑️  Suppression des données existantes...');
        await User_model_1.default.deleteMany({});
        await MenuItem_model_1.default.deleteMany({});
        await Table_model_1.default.deleteMany({});
        // Créer les utilisateurs UN PAR UN pour déclencher le hook pre-save
        console.log('👤 Création des utilisateurs...');
        const users = [];
        for (const userData of usersData) {
            const user = new User_model_1.default(userData);
            await user.save(); // Ceci déclenche le hook pre-save qui hashe le mot de passe
            users.push(user);
        }
        console.log(`✅ ${users.length} utilisateurs créés`);
        // Créer les items du menu
        console.log('🍽️  Création des plats...');
        const menuItems = await MenuItem_model_1.default.insertMany(menuItemsData);
        console.log(`✅ ${menuItems.length} plats créés`);
        // Créer les tables
        console.log('🪑 Création des tables...');
        const tables = await Table_model_1.default.insertMany(tablesData);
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
    }
    catch (error) {
        console.error('❌ Erreur lors du peuplement:', error);
    }
    finally {
        // Fermer la connexion
        await mongoose_1.default.connection.close();
        console.log('👋 Connexion fermée');
        process.exit(0);
    }
}
// Exécuter le script
seedDatabase();
