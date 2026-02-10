import { z, ZodTypeAny, ZodError } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { MenuCategory } from '../types/roles.enum';
import { ValidationError } from '../utils/errors';

/**
 * Helper : convertit un enum TypeScript en schéma zod
 */
const createEnumSchema = <T extends Record<string, string>>(
  enumObj: T,
  errorMessage: string = 'Valeur invalide'
) => {
  const values = Object.values(enumObj) as [string, ...string[]];
  return z.enum(values, { error: errorMessage });
};

const menuCategorySchema = createEnumSchema(MenuCategory, 'Catégorie invalide');

// ─────────────────────────────────────────────────────────────────────────────
// Schémas de validation
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Création d'un plat (POST /api/menus)
 */
export const createMenuItemSchema = z.object({
  body: z.object({
    name: z
      .string({ message: 'Le nom est requis' })
      .min(3, 'Le nom doit contenir au moins 3 caractères')
      .max(100, 'Le nom ne peut pas dépasser 100 caractères')
      .trim(),

    description: z
      .string({ message: 'La description est requise' })
      .min(10, 'La description doit contenir au moins 10 caractères')
      .max(500, 'La description ne peut pas dépasser 500 caractères'),

    category: menuCategorySchema,

    price: z
      .number({ message: 'Le prix est requis et doit être un nombre' })
      .min(0, 'Le prix ne peut pas être négatif')
      .refine(
        (val) => /^\d+(\.\d{1,2})?$/.test(val.toString()),
        'Le prix doit avoir au maximum 2 décimales'
      ),

    ingredients: z
      .array(z.string().trim())
      .min(1, 'Au moins un ingrédient est requis'),

    allergens: z
      .array(z.string().trim())
      .optional()
      .default([]),

    available: z
      .boolean()
      .optional()
      .default(true),

    imageUrl: z
      .string()
      .url("L'URL de l'image doit être une URL valide")
      .regex(
        /\.(jpg|jpeg|png|webp|gif|svg)$/i,
        "L'URL doit pointer vers une image (jpg, png, webp...)"
      )
      .optional(),

    preparationTime: z
      .number({ message: 'Le temps de préparation est requis' })
      .int('Le temps de préparation doit être un entier')
      .min(1, "Le temps de préparation doit être d'au moins 1 minute")
      .max(100, 'Le temps de préparation ne peut pas dépasser 100 minutes'),
  }),
});

/**
 * Mise à jour d'un plat (PUT /api/menus/:id)
 * Tous les champs sont optionnels
 */
export const updateMenuItemSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'ID requis'),
  }),
  body: z
    .object({
      name: z
        .string()
        .min(3, 'Le nom doit contenir au moins 3 caractères')
        .max(100, 'Le nom ne peut pas dépasser 100 caractères')
        .trim()
        .optional(),

      description: z
        .string()
        .min(10, 'La description doit contenir au moins 10 caractères')
        .max(500, 'La description ne peut pas dépasser 500 caractères')
        .optional(),

      category: menuCategorySchema.optional(),

      price: z
        .number()
        .min(0, 'Le prix ne peut pas être négatif')
        .refine(
          (val) => /^\d+(\.\d{1,2})?$/.test(val.toString()),
          'Le prix doit avoir au maximum 2 décimales'
        )
        .optional(),

      ingredients: z
        .array(z.string().trim())
        .min(1, 'Au moins un ingrédient est requis')
        .optional(),

      allergens: z.array(z.string().trim()).optional(),

      available: z.boolean().optional(),

      imageUrl: z
        .string()
        .url("L'URL de l'image doit être une URL valide")
        .regex(/\.(jpg|jpeg|png|webp|gif|svg)$/i, "L'URL doit pointer vers une image")
        .optional(),

      preparationTime: z
        .number()
        .int('Le temps de préparation doit être un entier')
        .min(1, "Le temps de préparation doit être d'au moins 1 minute")
        .max(100, 'Le temps de préparation ne peut pas dépasser 100 minutes')
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, 'Au moins un champ à modifier est requis'),
});

/**
 * Changement de disponibilité (PATCH /api/menus/:id/availability)
 */
export const toggleAvailabilitySchema = z.object({
  params: z.object({
    id: z.string().min(1, 'ID requis'),
  }),
  body: z.object({
    available: z.boolean({
      message: 'Le champ "available" est requis et doit être un booléen',
    }),
  }),
});

/**
 * Filtre de liste (GET /api/menus?category=...&available=...)
 */
export const getMenuItemsSchema = z.object({
  query: z.object({
    category: menuCategorySchema.optional(),
    available: z
      .string()
      .transform((val) => val === 'true')
      .optional(),
  }),
});

/**
 * Recherche (GET /api/menus/search?q=...)
 */
export const searchMenuItemsSchema = z.object({
  query: z.object({
    q: z
      .string({ message: 'Le paramètre "q" est requis pour la recherche' })
      .min(1, 'Le terme de recherche ne peut pas être vide'),
  }),
});

// ─────────────────────────────────────────────────────────────────────────────
// Types inférés
// ─────────────────────────────────────────────────────────────────────────────

export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>;
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>;
export type ToggleAvailabilityInput = z.infer<typeof toggleAvailabilitySchema>;
export type GetMenuItemsInput = z.infer<typeof getMenuItemsSchema>;
export type SearchMenuItemsInput = z.infer<typeof searchMenuItemsSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// Middleware de validation générique (même pattern que auth_validatior.ts)
// ─────────────────────────────────────────────────────────────────────────────

export const validate = (schema: ZodTypeAny) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.issues
          .map((err) => `${err.path.join('.')}: ${err.message}`)
          .join(', ');
        next(new ValidationError(errorMessages));
      } else {
        next(error);
      }
    }
  };
};