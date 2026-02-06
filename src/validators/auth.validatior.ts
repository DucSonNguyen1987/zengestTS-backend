import { z, ZodTypeAny, ZodError } from "zod";
import { Request, Response, NextFunction } from "express";
import { UserRole } from "../types";
import { ValidationError } from "../utils/errors";

/**Helper pour convertir un TypeScript enum en tableau de valeurs zod */

const createEnumSchema = <T extends Record<string, string>>(
  enumObj: T,
  errorMessage: string = "Valeur invalide",
) => {
  const values = Object.values(enumObj) as [string, ...string[]];
  return z.enum(values, {
    error: errorMessage,
  });
};

// Créer le schéma zod pour UserRole
const userRoleSchema = createEnumSchema(UserRole, "Rôle invalide");

export const registerSchema = z.object({
  body: z.object({
    firstName: z
      .string({
        message: "Le prénom doit être une chaîne de caractères",
      })
      .min(2, "Le prénom doit contenir au moins 2 caractères")
      .max(50, "Le prénom ne doit pas dépasser 50 cararctères")
      .trim(),

    lastName: z
      .string({
        message: "Le Nom doit être une chaîne de caractères",
      })
      .min(2, "Le Nom doit contenir au moins 2 caractères")
      .max(50, "Le Nom ne doit pas dépasser 50 cararctères")
      .trim(),

    email: z
      .string({
        message: " L'email doit être une chaîne de caractères",
      })
      .email("Format d'email invalide")
      .toLowerCase()
      .trim(),

    password: z
      .string({
        message: "Le mot de passe doit être une chaîne de caractères",
      })
      .min(6, "Le mot de passe doit contenir au moins 2 caractères")
      .max(100, "Le mot de passe ne doit pas dépasser 50 cararctères"),

    phone: z
      .string()
      .min(10, "Le téléphone doit contenir au moins 10 caractères")
      .max(15, "Le téléphone ne doit pas dépasser 15 caractères")
      .optional(),

    role: userRoleSchema.optional().default(UserRole.CLIENT),
  }),
});

/** Schema de validation pour la connexion */

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().email("Format d'email invalide"),

    password: z.string().min(1, "Le mot de passe ne peut pas être vide"),
  }),
});

/** Types inférés */

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

/** Middleware de validation */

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
          .map((err) => `${err.path.join(".")}: ${err.message}`)
          .join(", ");

        next(new ValidationError(errorMessages));
      } else {
        next(error);
      }
    }
  };
};
