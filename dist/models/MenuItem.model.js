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
/**
 * Schema Mongoose pour MenuItem
 */
const menuItemSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, "Le nom du plat est requis"],
        trim: true,
        minLength: [3, "Le nom doit contenir au moins 3 caractères"],
        maxLength: [100, "Le nom ne peut dépasser 100 caractères"],
    },
    description: {
        type: String,
        required: true,
        minLength: [10, "Le nom doit contenir au moins 10 caractères"],
        maxLength: [500, "Le nom ne peut dépasser 500 caractères"],
    },
    price: {
        type: Number,
        required: [true, "Le prix est requis."],
        min: [0, "Le prix ne peut être nul."],
        validate: {
            validator: function (value) {
                return /^\d+(\.\d{1,2})?$/.test(value.toString());
            },
            message: "Le prix doit avoir au maximum 2 décimales.",
        },
    },
    ingredients: {
        type: [String],
        required: [true, "Au moins un ngrédient est requis"],
        validate: {
            validator: function (array) {
                return array.length > 0;
            },
            message: "Le plat doit contenir au moins un ingrédient",
        },
    },
    allergens: {
        type: [String],
        default: [],
    },
    available: {
        type: Boolean,
        default: true,
    },
    imageUrl: {
        type: String,
        trim: true,
        match: [
            /^https?:\/\/.+\.(jpg|jpeg|png|webp|gif)$/i,
            "L'URL de l'image doit être valide et pointer vers une image",
        ],
    },
    preparationTime: {
        type: Number,
        required: [true, "Le temps de préparation ens requis"],
        min: [1, "Le temps de prépartion doit être d'au moins 1 minute"],
        max: [100, "Le tempsde préparation ne doit pas dépasser 100 minutes"],
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
// INDEX pour optimiser les recherches
menuItemSchema.index({ name: 1 });
menuItemSchema.index({ category: 1, available: 1 });
menuItemSchema.index({ price: 1 });
// Index de texte
menuItemSchema.index({ name: "text", description: "text" });
/**
 * METHODE D'INSTANCE: isAvailable
 * Check la disponibilité d'un item
 */
menuItemSchema.methods.isAvailable = function () {
    return this.available;
};
/**
 * METHODE D'INSTANCE : markAsAvailable
 * Marque le plat comme disponible
 */
menuItemSchema.methods.markAsAvailable =
    async function () {
        this.available = true;
        return await this.save();
    };
/**
 * METHODE D'INSTANCE : markAsUnavailable
 * Marque le plat comme indisponible
 */
menuItemSchema.methods.markAsUnavailable =
    async function () {
        this.available = false;
        return await this.save();
    };
/**
 * METHODE STATIQUE : findByCategory
 * Trouve tous les plats d'une catégorie
 */
menuItemSchema.statics.findByCategory = function (category) {
    return this.find({ category }).sort({ name: 1 });
};
/**
 * METHODE STATIQUE : findAvailableItems
 * Trouve tous les plats disponibles
 */
menuItemSchema.statics.findAvailableItems = function () {
    return this.find({ available: true }).sort({ category: 1, name: 1 });
};
/**
 * METHODE STATIQUE : searchByName
 * Recherche des plats par nom (recherche partielle)
 */
menuItemSchema.statics.searchByName = function (searchTerm) {
    return this.find({
        $text: { $search: searchTerm },
    }).sort({ score: { $meta: "textScore" } });
};
/**
 * VIRTUAL : priceFormatted
 * Retourne le prix formaté avec le symbole €
 */
menuItemSchema.virtual("priceFormatted").get(function () {
    return `${this.price.toFixed(2)}€`;
});
/**
 * VIRTUAL : estimatedTime
 * Retourne le temps de préparation formaté
 */
menuItemSchema.virtual("estimatedTime").get(function () {
    if (this.preparationTime < 60) {
        return `${this.preparationTime} min`;
    }
    const hours = Math.floor(this.preparationTime / 60);
    const minutes = this.preparationTime % 60;
    return minutes > 0 ? `${hours}h${minutes}min` : `${hours}h`;
});
/**
 * MIDDLEWARE PRE-SAVE
 * Convertit le nom en capitalize (première lettre en majuscule)
 */
menuItemSchema.pre("save", async function () {
    if (this.isModified("name")) {
        this.name = this.name
            .split(" ")
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(" ");
    }
});
const MenuItem = mongoose_1.default.model('MenuItem', menuItemSchema);
exports.default = MenuItem;
