"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const User_model_1 = __importDefault(require("../models/User.model"));
const password_service_1 = require("./password.service");
const validation_service_1 = require("./validation.service");
class UserService {
    /**
     * Crée un new User
     * @param userData => données du user à créer
     * @returns le user créé
     */
    static async createUser(userData) {
        // Validation de l'email
        if (!validation_service_1.ValidationService.isValidEmail(userData.email)) {
            throw new Error('Email invalide');
        }
        // Validation du MDP
        const passwordValidation = password_service_1.PasswordService.validate(userData.password);
        if (!passwordValidation.valid) {
            throw new Error(passwordValidation.errors.join(', '));
        }
        // Check si l'email existe déjà
        const existingUser = await User_model_1.default.findOne({ email: userData.email });
        if (existingUser) {
            throw new Error('Un utilisateur avec cet email existe déjà');
        }
        // Nettoyer et capitaliser les noms
        const cleanData = {
            ...userData,
            firstName: validation_service_1.ValidationService.capitalize(userData.firstName),
            lastName: validation_service_1.ValidationService.capitalize(userData.lastName),
            email: userData.email.toLowerCase().trim()
        };
        // Créer le user (MDP hashé par le hook de pre-save)
        const user = new User_model_1.default(cleanData);
        await user.save();
        return user;
    }
    /**
     * MAJ un user
     * @param userId - ID du user
     * @param updateData - Données à MAJ
     * @returns user mis à jour
     */
    static async updateUser(userId, updateData) {
        // Nettoyer les données
        if (updateData.firstName) {
            updateData.firstName = validation_service_1.ValidationService.capitalize(updateData.firstName);
        }
        if (updateData.lastName) {
            updateData.lastName = validation_service_1.ValidationService.capitalize(updateData.lastName);
        }
        if (updateData.email) {
            updateData.email = updateData.email.toLowerCase().trim();
            // Vérifier l'unicité de l'email si modifié
            const existingUser = await User_model_1.default.findOne({
                email: updateData.email,
                _id: { $ne: userId }
            });
            if (existingUser) {
                throw new Error('Cet email est déjà utilisé');
            }
        }
        const user = await User_model_1.default.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true });
        return user;
    }
    /**
     * Suprime un user
     * @param userId
     */
    static async deleteUser(userId) {
        const user = await User_model_1.default.findById(userId);
        if (!user) {
            throw new Error('Utilisateur non trouvé');
        }
        await user.deleteOne();
    }
    /**
     * Trouve un user par son ID
     * @param userId
     */
    static async findById(userId) {
        return await User_model_1.default.findById(userId);
    }
    /**
     * Trouve un user par email
     * @param email =>  user.email
     * @param includePassword => inclure le MDP dans le résultat
     */
    static async findByEmail(email, includePassword = false) {
        const query = User_model_1.default.findOne({ email: email.toLowerCase() });
        if (includePassword) {
            query.select('+password');
        }
        return await query;
    }
    /**
     * Liste tous les users actifs
     */
    static async findActiveUsers() {
        return User_model_1.default.find({ isAcitve: true }).sort({ createdAt: -1 });
    }
    /**
     * Change le MDP d'un user
     * @param userId => ID du user
     * @param currentPassword => MDP actuel
     * @param newPassword => nouveau MDP
     */
    static async changePassword(userId, currentPassword, newPassword) {
        // Récupère le user avec MDP
        const user = await User_model_1.default.findById(userId).select('+password');
        if (!user) {
            throw new Error('Utilisateur non trouvé');
        }
        // Check le MDP actuel
        const isValidPassword = await user.comparePassword(currentPassword);
        if (!isValidPassword) {
            throw new Error('Mot de passe actuel incorrect');
        }
        // valide le nouveau MDP
        const validation = password_service_1.PasswordService.validate(newPassword);
        if (!validation.valid) {
            throw new Error(validation.errors.join(', '));
        }
        // MAJ du MDP ( hashé par le hook)
        user.password = newPassword;
        await user.save();
    }
    /**
     * Réinitialise le MDP (pour admin)
     * @param userId
     * @returns nouveau MDP généré
     */
    static async resetPassword(userId) {
        const user = await User_model_1.default.findById(userId);
        if (!user) {
            throw new Error('Utilisateur non trouvé');
        }
        // Génèrer un nouveau MDP
        const newPassword = password_service_1.PasswordService.generate();
        // MAJ ( avec hash)
        user.password = newPassword;
        await user.save();
        //Retourner le MDP en clair 
        return newPassword;
    }
    /**
     * Activer / Désactiver un user
     * @param userId
     * @param isActive
     */
    static async toggleActive(userId, isActive) {
        return await User_model_1.default.findByIdAndUpdate(userId, { isActive }, { new: true });
    }
}
exports.UserService = UserService;
