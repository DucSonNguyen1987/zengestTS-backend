"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuService = void 0;
const MenuItem_model_1 = __importDefault(require("../models/MenuItem.model"));
const validation_service_1 = require("./validation.service");
/**
 * Service de gestion du menu
 * => centralise la logique métier liée aux plats
 */
class MenuService {
    // Crée un nouveau plat
    static async createMenuItem(data) {
        // Validation du prix
        if (!validation_service_1.ValidationService.isValidPrice(data.price)) {
            throw new Error("Prix invalide (max 2 décimales)");
        }
        // Validation de la durée de préparation
        if (!validation_service_1.ValidationService.isValidDuration(data.prepartionTime)) {
            throw new Error("Temps de préparation invalide");
        }
        // Validation de l'Url de l'image si fournie
        if (data.imageUrl && !validation_service_1.ValidationService.isValidImageURL(data.imageUrl)) {
            throw new Error("URL d'image invalide");
        }
        // Nettoyer les données
        const cleanData = {
            ...data,
            name: validation_service_1.ValidationService.capitalize(data.name),
            description: validation_service_1.ValidationService.sanitizeString(data.description),
            ingredients: data.ingredients.map((i) => i.toLowerCase().trim()),
            allergens: data.allergens?.map((a) => a.toLowerCase().trim()),
        };
        const menuItem = new MenuItem_model_1.default(cleanData);
        await menuItem.save();
        return menuItem;
    }
    /** MAJ un plat */
    static async updateMenuItem(itemId, updateData) {
        // Validations
        if (updateData.price !== undefined &&
            !validation_service_1.ValidationService.isValidPrice(updateData.price)) {
            throw new Error("Prix invalide");
        }
        if (updateData.imageUrl &&
            !validation_service_1.ValidationService.isValidImageURL(updateData.imageUrl)) {
            throw new Error("URL d'image invalide");
        }
        // Nettoyer les données
        if (updateData.name) {
            updateData.name = validation_service_1.ValidationService.sanitizeString(updateData.name);
        }
        if (updateData.description) {
            updateData.description = validation_service_1.ValidationService.sanitizeString(updateData.description);
        }
        const menutItem = await MenuItem_model_1.default.findByIdAndUpdate(itemId, updateData, {
            new: true,
            runValidators: true,
        });
        return menutItem;
    }
    // Supprime un plat
    static async deleteMenuItem(itemId) {
        const menuItem = await MenuItem_model_1.default.findById(itemId);
        if (!menuItem) {
            throw new Error("Plat non trouvé");
        }
        await menuItem.deleteOne();
    }
    // Trouve un plat par son ID
    static async findById(itemId) {
        return await MenuItem_model_1.default.findById(itemId);
    }
    // Liste tous les plats
    static async findAll(onlyAvailable = false) {
        const filter = onlyAvailable ? { available: true } : {};
        return await MenuItem_model_1.default.find(filter).sort({ category: 1, name: 1 });
    }
    // Liste les plats par catégorie
    static async findByCategoy(category, onlyAvailable = false) {
        const filter = { category };
        if (onlyAvailable) {
            filter.available = true;
        }
        return await MenuItem_model_1.default.find(filter).sort({ name: 1 });
    }
    // Recherche de plat par nom
    static async searchByName(searchTerm) {
        return await MenuItem_model_1.default.find({
            $text: { $search: searchTerm },
        }).sort({ score: { $meta: "textScore" } });
    }
    // Recherche de plat par fourchette de prix
    static async findByPriceRange(minPrice, maxPrice) {
        return await MenuItem_model_1.default.find({
            price: { $gte: minPrice, $lte: maxPrice },
            available: true,
        }).sort({ price: 1 });
    }
    // Marque un plat comme dispo / indispo
    static async toggleAvailability(itemId, available) {
        const menuItem = await MenuItem_model_1.default.findById(itemId);
        if (!menuItem) {
            throw new Error("Plat non trouvé");
        }
        if (available) {
            await menuItem.markAsAvailable();
        }
        else {
            await menuItem.markAsUnavailable();
        }
        return menuItem;
    }
    // Obtient le menu du jour (plats disponibles par catégorie)
    static async getMenuOfTheDay() {
        const items = await MenuItem_model_1.default.findAvailableItems();
        // Grouper par catégorie
        const menu = {};
        for (const item of items) {
            if (!menu[item.category]) {
                menu[item.category] = [];
            }
            menu[item.category].push(item);
        }
        return menu;
    }
    // Obtient des statistiques sur le menu
    static async getStatistics() {
        const allItems = await MenuItem_model_1.default.find();
        const availableItems = allItems.filter((item) => item.available).length;
        // Group items by category
        const byCategory = {};
        for (const item of allItems) {
            byCategory[item.category] = (byCategory[item.category] || 0) + 1;
        }
        // Prix
        const prices = allItems.map((item) => item.price);
        const averagePrice = prices.reduce((a, b) => a + b, 0) / prices.length || 0;
        const priceRange = {
            min: Math.min(...prices) || 0,
            max: Math.max(...prices) || 0,
        };
        return {
            totalItems: allItems.length,
            availableItems: availableItems,
            byCategory,
            averagePrice: Number(averagePrice.toFixed(2)),
            priceRange,
        };
    }
}
exports.MenuService = MenuService;
