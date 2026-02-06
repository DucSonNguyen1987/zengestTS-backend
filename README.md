# 🍽️ Zengest Backend

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen)
![Tests](https://img.shields.io/badge/Tests-10%20passing-success)
![License](https://img.shields.io/badge/License-MIT-yellow)

API REST backend pour système de gestion de restaurant, développée avec TypeScript, Express et MongoDB.

## 🚀 Fonctionnalités

- ✅ **Authentification JWT complète** (register, login, logout)
- ✅ **Gestion des utilisateurs** avec 6 rôles différents
- ✅ **Modèles de données** : Users, Menu Items, Tables
- ✅ **Validation Zod** pour toutes les entrées
- ✅ **Tests automatisés** avec Jest (10 tests)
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
git clone https://github.com/USERNAME/zengest-backend.git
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

## 📝 Variables d'Environnement

Créez un fichier `.env` à la racine :

```env
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

⚠️ **Important :** Ne commitez JAMAIS votre fichier `.env` !

## 🔐 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Créer un compte | ❌ |
| POST | `/api/auth/login` | Se connecter | ❌ |
| GET | `/api/auth/me` | Obtenir son profil | ✅ |
| POST | `/api/auth/logout` | Se déconnecter | ✅ |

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

#### Get Me (Protected)
```bash
GET /api/auth/me
Authorization: Bearer <your_jwt_token>
```

## 👥 Comptes de Test (après seed)

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@restaurant.com | Admin123! |
| Owner | owner@restaurant.com | Owner123! |
| Manager | manager@restaurant.com | Manager123! |
| Kitchen | kitchen@restaurant.com | Kitchen123! |
| Staff | staff@restaurant.com | Staff123! |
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

- ✅ Register : création de compte, gestion des doublons
- ✅ Login : connexion valide, credentials invalides
- ✅ Get Me : profil utilisateur, rejet sans token
- ✅ Total : **10 tests passants**

## 🏗️ Architecture du Projet

```
backend/
├── src/
│   ├── config/              # Configuration (DB, env)
│   │   ├── database.ts
│   │   └── env.config.ts
│   ├── controllers/         # Contrôleurs Express
│   │   └── auth.controller.ts
│   ├── middlewares/         # Middlewares
│   │   └── auth.middleware.ts
│   ├── models/              # Modèles Mongoose
│   │   ├── User.model.ts
│   │   ├── MenuItem.model.ts
│   │   └── Table.model.ts
│   ├── routes/              # Définition des routes
│   │   ├── index.ts
│   │   └── auth.routes.ts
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
│   │   └── auth.validator.ts
│   ├── __tests__/           # Tests Jest
│   │   ├── auth.test.ts
│   │   └── debug-auth.test.ts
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

## 📚 Modèles de Données

### User
- firstName, lastName
- email (unique)
- password (hashed)
- role (Admin, Owner, Manager, Kitchen, Staff_bar, Staff_salle, Client)
- phone (optional)
- isActive

### MenuItem
- name, description
- category (Entree, Plat, Dessert, Boisson, etc.)
- price, ingredients, allergens
- available, preparationTime
- imageUrl (optional)

### Table
- tableNumber (unique)
- capacity
- status (Available, Occupied, Reserved)
- location (terrasse, interieur, jardin, etc.)

## 🔄 Workflow de Développement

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

**Votre Nom**
- GitHub: [@DucSonNguyen1987](https://github.com/DucSonNguyen1987)
- Email: duc.son.nguyen48@gmail.com

## 🙏 Remerciements

- Express.js team
- MongoDB team
- TypeScript team
- Tous les contributeurs open-source

---

## 🗺️ Roadmap

### Version 1.0 (Actuelle) ✅
- [x] Authentication complète
- [x] User management
- [x] Tests automatisés
- [x] Database models

### Version 1.1 (Prochaine)
- [ ] CRUD Menu items
- [ ] CRUD Tables
- [ ] Documentation Swagger
- [ ] Rate limiting

### Version 2.0 (Future)
- [ ] Order management
- [ ] Reservations system
- [ ] Real-time notifications (WebSocket)
- [ ] Payment integration
- [ ] Analytics dashboard

---

**Made with ❤️ and TypeScript**

⭐ N'oubliez pas de star le projet si vous le trouvez utile !