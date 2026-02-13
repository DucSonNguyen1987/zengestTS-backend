import { z, ZodTypeAny, ZodError } from "zod";
import { Request, Response, NextFunction } from "express";
import { TableStatus } from "../types/roles.enum";
import { ValidationError } from "../utils/errors";

// Helpers

const createEnumSchema = <T extends Record<string, string>>(
  enumObj: T,
  errorMessage: string = "Valeur invalide",
) => {
  const values = Object.values(enumObj) as [string, ...string[]];
  return z.enum(values, { error: errorMessage });
};

const tableStatusSchema = createEnumSchema(
  TableStatus,
  "Statut invalide. Valeurs accpetées: available, occupied, reserved",
);

// Emplacements valides
const VALID_LOCATIONS = [
  "terrasse",
  "interieur",
  "jardin",
  "salle-privee",
  "bar",
] as const;

const locationSchema = z.enum(VALID_LOCATIONS, {
  error: `Emplacement invalide. Valeurs acceptées: ${VALID_LOCATIONS.join(", ")}`,
});

// Schémas

/** Création d'une table
 * POST /api/tables
 * @param tableNumber : entier >= 1
 * @param capacity : entier 1-20
 * @param location : optional, enum
 */

export const createTableSchema = z.object({
  body: z.object({
    tableNumber: z
      .number({
        message: "Le numéro de table est requis et doit être un nombre",
      })
      .int("Le numéro de table doit être un entier")
      .min(1, "Le numéro de table doit être au moins 1"),

    capacity: z
      .number({
        message: "La capacité de table est requise et doit être un nombre",
      })
      .int("La capacité de table doit être un entier")
      .min(1, "La capacité de table doit être au moins 1")
      .max(20, "La capacité de table ne doit pas dépasser 20 personnes"),

    location: locationSchema.optional(),
  }),
});

/** MAJ d'une table
 * POST /api/tables/:id
 * Tous les champs sont optionnels mais au moins 1 doit être présent
 */

export const updateTableSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'ID requis'),
  }),
  body: z
    .object({
      tableNumber: z
        .number()
        .int('Le numéro de table doit être un entier')
        .min(1, 'Le numéro de table doit être au moins 1')
        .optional(),

      capacity: z
        .number()
        .int('La capacité doit être un entier')
        .min(1, 'La capacité doit être au moins 1 personne')
        .max(20, 'La capacité ne peut pas dépasser 20 personnes')
        .optional(),

      location: locationSchema.optional(),
    })
    .refine(
      (data) => Object.keys(data).length > 0,
      'Au moins un champ à modifier est requis'
    ),
});

/** Changement de statut
 * PATCH /api/tables/:id/status
 * Utilise changeStatus() du service -> occupé / libre / réservée
 */

export const changeStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'ID requis'),
  }),
  body: z.object({
    status: tableStatusSchema,
  }),
});

/** Filtres de liste
 * GET /api/tables?status=...&location=...&minCapacity=...
 */

export const getTableSchema = z.object({
    query : z.object({
        status : tableStatusSchema.optional(),
        location: locationSchema.optional(),
        minCapacity : z
        .string()
        .transform((val)=> parseInt(val,10))
        .refine((val)=> !isNaN(val) && val>=1, 'minCapacity doit être un entier >=1')
        .optional(),
    }),
});


/** Vérification de disponibilité
 * GET /api/tables/availability?guests=...
 */

export const checkAvailabilitySchema = z.object({
    query: z.object({
        guests : z
        .string({message: `"Le paramètre "guests" est requis.`})
        .transform((val)=> parseInt(val, 10))
        .refine((val)=> !isNaN(val) && val >= 1, 'Le nombre de guests doit être un entier >= 1'), 
    }),
});


// Types Inférés
export type CreateTableInput = z.infer<typeof createTableSchema>;
export type UpdateTableInput = z.infer<typeof updateTableSchema>;
export type ChangeStatusInput = z.infer<typeof changeStatusSchema>;


// Middleware de validation

export const validate = (schema: ZodTypeAny) => {
    return async (req: Request, _res: Response, next: NextFunction)=> {
        try {
            await schema.parseAsync({
                body : req.body,
                query: req.query,
                params: req.params,
            });
            next();
        } catch(error) {
            if(error instanceof ZodError){
                const errorMessages = error.issues
                .map((err)=> `${err.path.join('.')}: ${err.message}`)
                .join(', ');
                next(new ValidationError(errorMessages));
            } else {
                next(error);
            }
        }
    };
};