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
/**
 *  Schéma Mongoose pour Table
 */
const tableSchema = new mongoose_1.Schema({
    tableNumber: {
        type: Number,
        required: [true, 'Le numéro de table est requis.'],
        unique: true,
        min: [1, 'Le numéro de table doit être au moins 1.'],
        validate: {
            validator: Number.isInteger,
            message: 'Le numéro de table doit être un entier'
        }
    },
    capacity: {
        type: Number,
        required: [true, 'La capacité est requise'],
        min: [1, 'La capacité doit être au moins 1 personne'],
        max: [20, 'La capacité ne doit pas dépasser 20 personnes'],
        validate: {
            validator: Number.isInteger,
            message: 'La capacité doit être un entier'
        }
    },
    status: {
        type: String,
        enum: Object.values(roles_enum_1.TableStatus),
        default: roles_enum_1.TableStatus.AVAILABLE,
        required: true
    },
    location: {
        type: String,
        trim: true,
        enum: {
            values: ['terrasse', 'interieur', 'jardin', 'salle-privee', 'bar'],
            default: 'Emplacement invalide'
        },
        default: 'intérieur'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});
/**
 * Index pour optimiser les recherches
 */
tableSchema.index({ tableNumber: 1 });
tableSchema.index({ status: 1, capacity: 1 });
tableSchema.index({ location: 1, status: 1 });
/**
 * METHODE D'INSTANCE: occupy()
 * set la table comme occupée
 */
tableSchema.methods.occupy = async function () {
    if (this.status === roles_enum_1.TableStatus.RESERVED) {
        throw new Error('Impossible d\'occuper une table réservée sans confirmation');
    }
    this.status = roles_enum_1.TableStatus.OCCUPIED;
    return await this.save();
};
/**
 * METHODE D'INSTANCE: free()
 * set la table comme libre
 */
tableSchema.methods.free = async function () {
    this.status = roles_enum_1.TableStatus.AVAILABLE;
    return await this.save();
};
/**
 * METHODE D'INSTANCE: reserve()
 * set la table comme réservée
 */
tableSchema.methods.reserve = async function () {
    if (this.status === roles_enum_1.TableStatus.OCCUPIED) {
        throw new Error('Impossible de réserver une table occupée');
    }
    this.status = roles_enum_1.TableStatus.RESERVED;
    return await this.save();
};
/**
 * METHODE D'INSTANCE: isOccupied()
 * set la table comme occupée
 */
tableSchema.methods.isOccupied = function () {
    return this.status === roles_enum_1.TableStatus.OCCUPIED;
};
/**
 * METHODE D'INSTANCE: canFit()
 * Vérifie si la table peut accueillir un certain nombre de personnes
 */
tableSchema.methods.canFit = function (numberOfGuests) {
    return this.capacity >= numberOfGuests;
};
/**
 * METHODE STATIQUE: findAvailableTables
 * Trouve toutes les tables disponibles
 */
tableSchema.statics.findAvailableTables = function () {
    return this.find({ status: roles_enum_1.TableStatus.AVAILABLE }).sort({ tableNumber: 1 });
};
/**
 * METHODE STATIQUE: findByCapacity
 * Trouve toutes les tables avec une capacité minimale
 */
tableSchema.statics.findByCapacity = function (minCapacity) {
    return this.find({
        capacity: { $gte: minCapacity },
        status: roles_enum_1.TableStatus.AVAILABLE
    }).sort({ capacity: 1 });
};
/**
 * METHODE STATIQUE: findTableByNumber
 * Trouve une table par son numéro
 */
tableSchema.statics.findTableByNumber = function (tableNumber) {
    return this.findOne({ tableNumber });
};
/**
 * VIRTUAL: statusLabel
 * Traduit le libellé en français
 */
tableSchema.virtual('statusLabel').get(function () {
    const labels = {
        [roles_enum_1.TableStatus.AVAILABLE]: 'Disponible',
        [roles_enum_1.TableStatus.OCCUPIED]: 'Occupée',
        [roles_enum_1.TableStatus.RESERVED]: 'Réservée'
    };
    return labels[this.status];
});
/**
 * VIRTUAL : capacityLabel
 * Retourne une description de la capacité
 */
tableSchema.virtual('capacityLabel').get(function () {
    if (this.capacity === 1)
        return '1 personne';
    if (this.capacity === 2)
        return 'Couple';
    if (this.capacity <= 4)
        return 'Petite table';
    if (this.capacity <= 8)
        return 'Table moyenne';
    return 'Grande table';
});
/**
 * MIDDLEWARE PRE-SAVE
 * Validation : une table ne peut pas passer de OCCUPIED à RESERVED
 */
tableSchema.pre('save', async function () {
    if (this.isModified('status')) {
        // Récupérer l'ancien statut
        const oldStatus = this._doc?.status;
        if (oldStatus === roles_enum_1.TableStatus.OCCUPIED && this.status === roles_enum_1.TableStatus.RESERVED) {
            throw new Error('Une table occupée doit d\'abord être libérée avant d\'être réservée');
        }
    }
});
/**
 * MIDDLEWARE POST-SAVE
 * Log les changements de statut
 */
tableSchema.post('save', function (doc) {
    console.log(`📊 Table ${doc.tableNumber} : ${doc.status}`);
});
const Table = mongoose_1.default.model('Table', tableSchema);
exports.default = Table;
