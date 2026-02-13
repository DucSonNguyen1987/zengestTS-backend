# 🍽️ Zengest Backend

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen)
![Tests](https://img.shields.io/badge/Tests-80%20passing-success)
![License](https://img.shields.io/badge/License-MIT-yellow)

API REST backend pour système de gestion de restaurant, développée avec TypeScript, Express et MongoDB.

## 🚀 Fonctionnalités

- ✅ **Authentification JWT complète** (register, login, logout)
- ✅ **Gestion des utilisateurs** avec 6 rôles différents
- ✅ **CRUD Menu** complet avec filtres et recherche
- ✅ **CRUD Tables** avec gestion des statuts et disponibilité
- ✅ **Modèles de données** : Users, Menu Items, Tables
- ✅ **Validation Zod** pour toutes les entrées
- ✅ **Tests automatisés** avec Jest (80 tests passing)
- ✅ **Base de données cloud** MongoDB Atlas
- ✅ **Sécurité** : bcrypt, JWT, validation, CORS
- ✅ **TypeScript** strict mode
- ✅ **Architecture MVC** propre et maintenable

## 📋 Prérequis

- Node.js >= 18
- npm ou yarn
- Compte MongoDB Atlas (ou MongoDB local)

## 🔧 Installation

```bash
# Cloner le repository
git clone https://github.com/DucSonNguyen1987/zengest-backend.git
cd zengest-backend

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Puis éditer .env avec vos valeurs

# Initialiser la base de données avec des données de test
npm run seed
```

## 🏃 Démarrage

```bash
# Mode développement (avec hot-reload)
npm run dev

# Build de production
npm run build

# Démarrer la version compilée
npm start

# Lancer les tests
npm test

# Tests en mode watch
npm run test:watch

# Coverage des tests
npm run test:coverage
```

Le serveur démarre sur `http://localhost:3000`

## 🔐 Variables d'Environnement

Créez un fichier `.env` à la racine :

```env
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

⚠️ **Important :** Ne commitez JAMAIS votre fichier `.env` !

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required | Rôles |
|--------|----------|-------------|---------------|-------|
| POST | `/api/auth/register` | Créer un compte | ❌ | - |
| POST | `/api/auth/login` | Se connecter | ❌ | - |
| GET | `/api/auth/me` | Obtenir son profil | ✅ | Tous |

### Menu Items

| Method | Endpoint | Description | Auth Required | Rôles |
|--------|----------|-------------|---------------|-------|
| GET | `/api/menus` | Lister les plats | ❌ | - |
| GET | `/api/menus/search?q=...` | Rechercher des plats | ❌ | - |
| GET | `/api/menus/stats` | Statistiques du menu | ✅ | Admin, Owner, Manager |
| GET | `/api/menus/:id` | Détail d'un plat | ❌ | - |
| POST | `/api/menus` | Créer un plat | ✅ | Admin, Owner, Manager |
| PUT | `/api/menus/:id` | Modifier un plat | ✅ | Admin, Owner, Manager |
| PATCH | `/api/menus/:id/availability` | Toggle disponibilité | ✅ | Admin, Owner, Manager, Kitchen |
| DELETE | `/api/menus/:id` | Supprimer un plat | ✅ | Admin, Owner |

### Tables

| Method | Endpoint | Description | Auth Required | Rôles |
|--------|----------|-------------|---------------|-------|
| GET | `/api/tables` | Lister les tables | ✅ | Tous |
| GET | `/api/tables/stats` | Statistiques des tables | ✅ | Admin, Owner, Manager |
| GET | `/api/tables/availability?guests=N` | Check disponibilité | ✅ | Tous |
| GET | `/api/tables/:id` | Détail d'une table | ✅ | Tous |
| POST | `/api/tables` | Créer une table | ✅ | Admin, Owner, Manager |
| PUT | `/api/tables/:id` | Modifier une table | ✅ | Admin, Owner, Manager |
| PATCH | `/api/tables/:id/status` | Changer le statut | ✅ | Admin, Owner, Manager, Staff_salle |
| DELETE | `/api/tables/:id` | Supprimer une table | ✅ | Admin, Owner |

### Exemples de Requêtes

#### Register
```bash
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "SecurePass123!",
  "phone": "+33612345678"
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@restaurant.com",
  "password": "Admin123!"
}
```

#### Get Menus with Filters
```bash
GET /api/menus?category=dessert&available=true
```

#### Create Menu Item
```bash
POST /api/menus
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Tarte Tatin",
  "description": "Tarte aux pommes caramélisées",
  "category": "dessert",
  "price": 8.50,
  "ingredients": ["pommes", "pâte feuilletée", "sucre", "beurre"],
  "allergens": ["gluten", "lactose"],
  "preparationTime": 45
}
```

#### Check Table Availability
```bash
GET /api/tables/availability?guests=4
Authorization: Bearer <token>
```

#### Update Table Status
```bash
PATCH /api/tables/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "occupied"
}
```

## 👥 Comptes de Test (après seed)

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@restaurant.com | Admin123! |
| Owner | owner@restaurant.com | Owner123! |
| Manager | manager@restaurant.com | Manager123! |
| Kitchen | kitchen@restaurant.com | Kitchen123! |
| Staff_salle | staff@restaurant.com | Staff123! |
| Client | client@test.com | Client123! |

## 🧪 Tests

```bash
# Lancer tous les tests
npm test

# Tests en mode watch
npm run test:watch

# Générer le coverage
npm run test:coverage
```

### Suite de Tests

**Authentication (7 tests)** ✅
- Register : création de compte, gestion des doublons
- Login : connexion valide, credentials invalides
- Get Me : profil utilisateur, rejet sans token

**Menu Items (38 tests)** ✅
- CRUD complet avec validation
- Filtres par catégorie et disponibilité
- Recherche textuelle
- Statistiques
- Autorisation par rôle

**Tables (35 tests)** ✅
- CRUD complet avec validation
- Gestion des statuts (available, occupied, reserved)
- Check de disponibilité par nombre de guests
- Filtres multiples (status, location, capacity)
- Autorisation par rôle

**Total : 80 tests passants** 🎉

## 🗂️ Architecture du Projet

```
backend/
├── src/
│   ├── config/              # Configuration (DB, env)
│   │   ├── database.ts
│   │   └── env.config.ts
│   ├── controllers/         # Contrôleurs Express
│   │   ├── auth.controller.ts
│   │   ├── menu.controller.ts
│   │   └── table.controller.ts
│   ├── middlewares/         # Middlewares
│   │   └── auth.middleware.ts
│   ├── models/              # Modèles Mongoose
│   │   ├── User.model.ts
│   │   ├── MenuItem.model.ts
│   │   └── Table.model.ts
│   ├── routes/              # Définition des routes
│   │   ├── index.ts
│   │   ├── auth.routes.ts
│   │   ├── menu.routes.ts
│   │   └── table.routes.ts
│   ├── services/            # Logique métier
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── password.service.ts
│   │   ├── validation.service.ts
│   │   ├── menu.service.ts
│   │   └── table.service.ts
│   ├── types/               # Types TypeScript
│   │   ├── interfaces.ts
│   │   └── roles.enum.ts
│   ├── utils/               # Utilitaires
│   │   ├── errors.ts
│   │   └── seed.ts
│   ├── validators/          # Schémas Zod
│   │   ├── auth.validator.ts
│   │   ├── menu.validator.ts
│   │   └── table.validator.ts
│   ├── __tests__/           # Tests Jest
│   │   ├── auth.test.ts
│   │   ├── menu.test.ts
│   │   └── table.test.ts
│   └── index.ts             # Point d'entrée
├── dist/                    # Code compilé (généré)
├── .env                     # Variables d'environnement (non versionné)
├── .env.example             # Template des variables
├── .gitignore
├── jest.config.js
├── nodemon.json
├── package.json
├── tsconfig.json
└── README.md
```

## 🛠️ Stack Technique

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express 5.x
- **Langage:** TypeScript 5.9
- **Base de données:** MongoDB 9.x avec Mongoose
- **Authentication:** JSON Web Tokens (JWT)
- **Hashing:** bcryptjs
- **Validation:** Zod 4.x

### DevOps & Testing
- **Testing:** Jest 29 + Supertest
- **Hot Reload:** Nodemon
- **Linting:** TypeScript strict mode
- **Build:** tsc (TypeScript Compiler)

### Sécurité
- ✅ Hash des mots de passe (bcrypt, 10 rounds)
- ✅ Tokens JWT sécurisés
- ✅ Validation des entrées (Zod)
- ✅ CORS configuré
- ✅ Mongoose schema validation
- ✅ Error handling centralisé
- ✅ Autorisation basée sur les rôles

## 📚 Modèles de Données

### User
```typescript
{
  firstName: string;
  lastName: string;
  email: string;          // unique
  password: string;       // hashed
  role: UserRole;         // Admin | Owner | Manager | Kitchen | Staff_salle | Client
  phone?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### MenuItem
```typescript
{
  name: string;
  description: string;
  category: MenuCategory; // Entree | Plat | Dessert | Boisson | Aperitif
  price: number;
  ingredients: string[];
  allergens?: string[];
  available: boolean;
  preparationTime: number; // minutes
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Table
```typescript
{
  tableNumber: number;     // unique
  capacity: number;        // 1-20
  status: TableStatus;     // Available | Occupied | Reserved
  location: string;        // terrasse | interieur | jardin | salle-privee | bar
  createdAt: Date;
  updatedAt: Date;
}
```

## 📄 Workflow de Développement

### Créer une nouvelle feature

```bash
# 1. Créer une branche
git checkout -b feature/nom-de-la-feature

# 2. Développer
# ... coder ...

# 3. Tester
npm test

# 4. Commit
git add .
git commit -m "feat: description de la feature"

# 5. Push
git push -u origin feature/nom-de-la-feature

# 6. Créer une Pull Request sur GitHub
```

## 🤝 Contribution

Les contributions sont les bienvenues !

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'feat: Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

### Conventions de Commit

Nous suivons les [Conventional Commits](https://www.conventionalcommits.org/) :

- `feat:` Nouvelle fonctionnalité
- `fix:` Correction de bug
- `docs:` Documentation
- `style:` Formatting, point-virgules manquants, etc.
- `refactor:` Refactoring du code
- `test:` Ajout de tests
- `chore:` Maintenance

## 📄 License

MIT License - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👤 Auteur

**Duc Son Nguyen**
- GitHub: [@DucSonNguyen1987](https://github.com/DucSonNguyen1987)
- Email: duc.son.nguyen48@gmail.com

## 🙏 Remerciements

- Express.js team
- MongoDB team
- TypeScript team
- Tous les contributeurs open-source

---

## 🗺️ Roadmap

### Version 1.0 ✅
- [x] Authentication complète
- [x] User management
- [x] CRUD Menu items complet
- [x] CRUD Tables complet
- [x] Tests automatisés (80 tests)
- [x] Database models
- [x] Validation Zod

### Version 1.1 (Prochaine)
- [ ] Order management (Commandes)
- [ ] Reservations system
- [ ] Documentation Swagger/OpenAPI
- [ ] Rate limiting
- [ ] Logging avancé

### Version 2.0 (Future)
- [ ] Real-time notifications (WebSocket)
- [ ] Payment integration (Stripe)
- [ ] Analytics dashboard
- [ ] Image upload (Cloudinary/S3)
- [ ] Email notifications
- [ ] Multi-restaurant support

---

**Made with ❤️ and TypeScript**

⭐ N'oubliez pas de star le projet si vous le trouvez utile !