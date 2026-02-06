import MenuItem, { IMenuItemDocument } from "../models/MenuItem.model";
import { MenuCategory } from "../types/roles.enum";
import { ValidationService } from "./validation.service";

/**
 * Service de gestion du menu
 * => centralise la logique métier liée aux plats
 */

export class MenuService {
  // Crée un nouveau plat
  static async createMenuItem(data: {
    name: string;
    description: string;
    category: MenuCategory;
    price: number;
    ingredients: string[];
    allergens: string[];
    imageUrl?: string;
    prepartionTime: number;
  }): Promise<IMenuItemDocument> {
    // Validation du prix
    if (!ValidationService.isValidPrice(data.price)) {
      throw new Error("Prix invalide (max 2 décimales)");
    }

    // Validation de la durée de préparation
    if (!ValidationService.isValidDuration(data.prepartionTime)) {
      throw new Error("Temps de préparation invalide");
    }

    // Validation de l'Url de l'image si fournie
    if (data.imageUrl && !ValidationService.isValidImageURL(data.imageUrl)) {
      throw new Error("URL d'image invalide");
    }

    // Nettoyer les données
    const cleanData = {
      ...data,
      name: ValidationService.capitalize(data.name),
      description: ValidationService.sanitizeString(data.description),
      ingredients: data.ingredients.map((i) => i.toLowerCase().trim()),
      allergens: data.allergens?.map((a) => a.toLowerCase().trim()),
    };

    const menuItem = new MenuItem(cleanData);
    await menuItem.save();
    return menuItem;
  }

  /** MAJ un plat */
  static async updateMenuItem(
    itemId: string,
    updateData: Partial<{
      name: string;
      description: string;
      category: MenuCategory;
      price: number;
      ingredient: string[];
      allergens: string[];
      available: boolean;
      imageUrl: string;
      preparationTime: number;
    }>,
  ): Promise<IMenuItemDocument | null> {
    // Validations
    if (
      updateData.price !== undefined &&
      !ValidationService.isValidPrice(updateData.price)
    ) {
      throw new Error("Prix invalide");
    }

    if (
      updateData.imageUrl &&
      !ValidationService.isValidImageURL(updateData.imageUrl)
    ) {
      throw new Error("URL d'image invalide");
    }

    // Nettoyer les données
    if (updateData.name) {
      updateData.name = ValidationService.sanitizeString(updateData.name);
    }

    if (updateData.description) {
      updateData.description = ValidationService.sanitizeString(
        updateData.description,
      );
    }

    const menutItem = await MenuItem.findByIdAndUpdate(itemId, updateData, {
      new: true,
      runValidators: true,
    });
    return menutItem;
  }

  // Supprime un plat

  static async deleteMenuItem(itemId: string): Promise<void> {
    const menuItem = await MenuItem.findById(itemId);
    if (!menuItem) {
      throw new Error("Plat non trouvé");
    }
    await menuItem.deleteOne();
  }

  // Trouve un plat par son ID
  static async findById(itemId: string): Promise<IMenuItemDocument | null> {
    return await MenuItem.findById(itemId);
  }

  // Liste tous les plats
  static async findAll(
    onlyAvailable: boolean = false,
  ): Promise<IMenuItemDocument[]> {
    const filter = onlyAvailable ? { available: true } : {};
    return await MenuItem.find(filter).sort({ category: 1, name: 1 });
  }

  // Liste les plats par catégorie

  static async findByCategoy(
    category: MenuCategory,
    onlyAvailable: boolean = false,
  ): Promise<IMenuItemDocument[]> {
    const filter: any = { category };
    if (onlyAvailable) {
      filter.available = true;
    }
    return await MenuItem.find(filter).sort({ name: 1 });
  }

  // Recherche de plat par nom

  static async searchByName(searchTerm: string): Promise<IMenuItemDocument[]> {
    return await MenuItem.find({
      $text: { $search: searchTerm },
    }).sort({ score: { $meta: "textScore" } });
  }

  // Recherche de plat par fourchette de prix

  static async findByPriceRange(
    minPrice: number,
    maxPrice: number,
  ): Promise<IMenuItemDocument[]> {
    return await MenuItem.find({
      price: { $gte: minPrice, $lte: maxPrice },
      available: true,
    }).sort({ price: 1 });
  }

  // Marque un plat comme dispo / indispo

  static async toggleAvailability(
    itemId: string,
    available: boolean,
  ): Promise<IMenuItemDocument | null> {
    const menuItem = await MenuItem.findById(itemId);
    if (!menuItem) {
      throw new Error("Plat non trouvé");
    }

    if (available) {
      await menuItem.markAsAvailable();
    } else {
      await menuItem.markAsUnavailable();
    }

    return menuItem;
  }

  // Obtient le menu du jour (plats disponibles par catégorie)

  static async getMenuOfTheDay(): Promise<{
    [key in MenuCategory]?: IMenuItemDocument[];
  }> {
    const items = await MenuItem.findAvailableItems();

    // Grouper par catégorie
    const menu: { [key in MenuCategory]?: IMenuItemDocument[] } = {};

    for (const item of items) {
      if (!menu[item.category]) {
        menu[item.category] = [];
      }
      menu[item.category]!.push(item);
    }
    return menu;
  }

  // Obtient des statistiques sur le menu

  static async getStatistics(): Promise<{
    totalItems: number;
    availableItems: number;
    byCategory: { [key: string]: number };
    averagePrice: number;
    priceRange: { min: number; max: number };
  }> {
    const allItems = await MenuItem.find();
    const availableItems = allItems.filter((item) => item.available).length;

    // Group items by category
    const byCategory: { [key: string]: number } = {};
    for (const item of allItems) {
      byCategory[item.category] = (byCategory[item.category] || 0) + 1;
    }

    // Prix
    const prices = allItems.map((item: IMenuItemDocument) => item.price);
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
