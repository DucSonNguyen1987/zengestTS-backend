"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const roles_enum_1 = require("../types/roles.enum");
const password_service_1 = require("../services/password.service");
/**
 * Schéma Mongoose pour User
 */
const userSchema = new mongoose_1.Schema({
    firstName: {
        type: String,
        required: [true, 'le prénom est requis.'],
        trim: true,
        minLength: [2, 'Le prénom doit contenir au moins 2 caractères'],
        maxLength: [50, 'Le prénom ne doit pas dépasser 50 caractères']
    },
    lastName: {
        type: String,
        required: [true, 'le prénom est requis.'],
        trim: true,
        minLength: [2, 'Le prénom doit contenir au moins 2 caractères'],
        maxLength: [50, 'Le prénom ne doit pas dépasser 50 caractères']
    },
    email: {
        type: String,
        required: [true, `L'email est requis.`],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Veuillez fournir un email valide'
        ]
    },
    password: {
        type: String,
        required: [true, 'Le mot de passe est requis.'],
        minLength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
        select: false, // Pour ne pas inclure le mdp dans la requête
    },
    role: {
        type: String,
        enum: Object.values(roles_enum_1.UserRole), // Valide si rôle existant
        default: roles_enum_1.UserRole.CLIENT,
        required: true
    },
    phone: {
        type: String,
        trim: true,
        match: [
            /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
            'Veuillez fournir un numéro de téléphone valide'
        ]
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    toJSON: {
        // Transforme le document lors de la conversion en JSON
        transform: function (_doc, ret) {
            delete ret.password; // Ne pas exposer le MDP
            return ret;
        }
    }
});
/**
 * Index pour optimiser les recherches
 */
userSchema.index({ email: 1 });
userSchema.index({ role: 1, isActive: 1 });
/**
 * Middleware PRE SAVE
 * Hook qui s'execute avant de sauvegarder un document
 * utilisé pour hasher le MDP via le PasswordService
 */
userSchema.pre('save', async function () {
    // Si MDP pas modifié, passer au suivant
    if (!this.isModified('password')) {
        return;
    }
    this.password = await password_service_1.PasswordService.hash(this.password);
});
/**
 * Méthode D'INSTANCE : comparePassword()
 * Compare un MDP en clair avec le hash stocké
 * appel: user.comparePassword('password123')
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await password_service_1.PasswordService.compare(candidatePassword, this.password);
};
/**
 * Méthode STATIQUE: getFullName()
 * Retourne le nom complet
 * appel : user.getFullName()
 */
userSchema.methods.getFullName = function () {
    return `${this.firstName} ${this.lastName}`;
};
/**
 * Methode STATIQUE: findByEmail()
 * Trouve un User par email
 * appel : User.findByEmail('email@example.com')
 */
userSchema.statics.findByEmail = function (email) {
    return this.findOne({ email }).select('+password');
};
/**
 * Méthode STATIQUE : findActiveUsers
 * trouve tous les utilisateurs actifs
 * Appel : User.findActiveUsers()
 */
userSchema.statics.findActiveUsers = function () {
    return this.find({ isActive: true });
};
const User = mongoose_1.default.model('User', userSchema);
exports.default = User;
