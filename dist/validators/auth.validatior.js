"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
const types_1 = require("../types");
const errors_1 = require("../utils/errors");
/**Helper pour convertir un TypeScript enum en tableau de valeurs zod */
const createEnumSchema = (enumObj, errorMessage = "Valeur invalide") => {
    const values = Object.values(enumObj);
    return zod_1.z.enum(values, {
        error: errorMessage,
    });
};
// Créer le schéma zod pour UserRole
const userRoleSchema = createEnumSchema(types_1.UserRole, "Rôle invalide");
exports.registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        firstName: zod_1.z
            .string({
            message: "Le prénom doit être une chaîne de caractères",
        })
            .min(2, "Le prénom doit contenir au moins 2 caractères")
            .max(50, "Le prénom ne doit pas dépasser 50 cararctères")
            .trim(),
        lastName: zod_1.z
            .string({
            message: "Le Nom doit être une chaîne de caractères",
        })
            .min(2, "Le Nom doit contenir au moins 2 caractères")
            .max(50, "Le Nom ne doit pas dépasser 50 cararctères")
            .trim(),
        email: zod_1.z
            .string({
            message: " L'email doit être une chaîne de caractères",
        })
            .email("Format d'email invalide")
            .toLowerCase()
            .trim(),
        password: zod_1.z
            .string({
            message: "Le mot de passe doit être une chaîne de caractères",
        })
            .min(6, "Le mot de passe doit contenir au moins 2 caractères")
            .max(100, "Le mot de passe ne doit pas dépasser 50 cararctères"),
        phone: zod_1.z
            .string()
            .min(10, "Le téléphone doit contenir au moins 10 caractères")
            .max(15, "Le téléphone ne doit pas dépasser 15 caractères")
            .optional(),
        role: userRoleSchema.optional().default(types_1.UserRole.CLIENT),
    }),
});
/** Schema de validation pour la connexion */
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().trim().toLowerCase().email("Format d'email invalide"),
        password: zod_1.z.string().min(1, "Le mot de passe ne peut pas être vide"),
    }),
});
/** Middleware de validation */
const validate = (schema) => {
    return async (req, _res, next) => {
        try {
            await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const errorMessages = error.issues
                    .map((err) => `${err.path.join(".")}: ${err.message}`)
                    .join(", ");
                next(new errors_1.ValidationError(errorMessages));
            }
            else {
                next(error);
            }
        }
    };
};
exports.validate = validate;
