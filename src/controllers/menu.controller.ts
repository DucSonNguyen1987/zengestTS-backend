import { Request, Response, NextFunction } from 'express';
import { MenuService } from '../services/menu.service';
import { NotFoundError, ValidationError } from '../utils/errors';
import { MenuCategory } from '../types/roles.enum';

// Valeurs valides de MenuCategory pour la validation
const VALID_CATEGORIES = Object.values(MenuCategory);

// GET /api/menus
export const getAllMenuItems = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { category, available } = req.query;

    // Validation de la catégorie si fournie
    if (category && !VALID_CATEGORIES.includes(category as MenuCategory)) {
      throw new ValidationError(
        `Catégorie invalide. Valeurs acceptées : ${VALID_CATEGORIES.join(', ')}`
      );
    }

    let items;
    if (category) {
      items = await MenuService.findByCategoy(
        category as MenuCategory,
        available === 'true'
      );
    } else {
      items = await MenuService.findAll(available === 'true');
    }

    res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/menus/:id
export const getMenuItemById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const item = await MenuService.findById(id);

    if (!item) {
      throw new NotFoundError('Item du menu');
    }

    res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/menus
export const createMenuItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const body = {
      ...req.body,
      prepartionTime: req.body.preparationTime ?? req.body.prepartionTime
    };

    const item = await MenuService.createMenuItem(body);

    res.status(201).json({
      success: true,
      message: 'Item créé avec succès',
      data: item
    });
  } catch (error: any) {
    // Toute erreur de validation → 400
    // Couvre : mongoose ValidationError, erreurs métier du service
    const isValidationError =
      error.name === 'ValidationError' ||          // Mongoose standard
      error.name === 'ValidatorError' ||           // Mongoose sous-erreur
      error.message?.includes('invalide') ||       // Erreurs service FR
      error.message?.includes('invalid') ||        // Erreurs service EN
      error.message?.includes('requis') ||         // Champ requis FR
      error.message?.includes('required');         // Champ requis EN
    if (isValidationError) {
      return next(new ValidationError(error.message));
    }
    next(error);
  }
};

// PUT /api/menus/:id
export const updateMenuItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const item = await MenuService.updateMenuItem(id, req.body);

    if (!item) {
      throw new NotFoundError('Item du menu');
    }

    res.status(200).json({
      success: true,
      message: 'Item mis à jour avec succès',
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/menus/:id
export const deleteMenuItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    await MenuService.deleteMenuItem(id);

    res.status(200).json({
      success: true,
      message: 'Item supprimé avec succès'
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/menus/:id/availability
export const toggleAvailability = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const { available } = req.body;

    if (available === undefined || available === null) {
      throw new ValidationError('Le champ "available" est requis');
    }

    const item = await MenuService.toggleAvailability(id, available);

    if (!item) {
      throw new NotFoundError('Item du menu');
    }

    res.status(200).json({
      success: true,
      message: `Item ${available ? 'disponible' : 'indisponible'}`,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/menus/search
export const searchMenuItems = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { q } = req.query;

    if (!q || typeof q !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Paramètre de recherche "q" requis'
      });
      return;
    }

    const items = await MenuService.searchByName(q);

    res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/menus/stats
export const getMenuStats = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const stats = await MenuService.getStatistics();

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};