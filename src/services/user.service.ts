import User, { IUserDocument} from '../models/User.model';
import { CreateUserDTO, UpdateUserDTO} from '../types/interfaces';
import { PasswordService } from './password.service';
import {ValidationService} from './validation.service'


export class UserService {

    /**
     * Crée un new User
     * @param userData => données du user à créer
     * @returns le user créé
     */

    static async createUser(userData: CreateUserDTO): Promise<IUserDocument> {
        // Validation de l'email
        if(!ValidationService.isValidEmail(userData.email)){
            throw new Error('Email invalide');
        }

        // Validation du MDP
        const passwordValidation = PasswordService.validate(userData.password);
        
        if(!passwordValidation.valid){
            throw new Error(passwordValidation.errors.join(', '));
        }

        // Check si l'email existe déjà
        const existingUser = await User.findOne({ email: userData.email});
        if (existingUser) {
            throw new Error('Un utilisateur avec cet email existe déjà');
        }

        // Nettoyer et capitaliser les noms
        const cleanData = {
            ...userData,
            firstName: ValidationService.capitalize(userData.firstName),
            lastName: ValidationService.capitalize(userData.lastName),
            email: userData.email.toLowerCase().trim()
        };

        // Créer le user (MDP hashé par le hook de pre-save)
        const user = new User(cleanData);
        await user.save();

        return user;
    }

    /**
     * MAJ un user
     * @param userId - ID du user
     * @param updateData - Données à MAJ
     * @returns user mis à jour
     */

    static async updateUser(
    userId: string,
    updateData: UpdateUserDTO
  ): Promise<IUserDocument | null> {
    // Nettoyer les données
    if (updateData.firstName) {
      updateData.firstName = ValidationService.capitalize(updateData.firstName);
    }
    if (updateData.lastName) {
      updateData.lastName = ValidationService.capitalize(updateData.lastName);
    }
    if (updateData.email) {
      updateData.email = updateData.email.toLowerCase().trim();
      
      // Vérifier l'unicité de l'email si modifié
      const existingUser = await User.findOne({ 
        email: updateData.email,
        _id: { $ne: userId }
      });
      if (existingUser) {
        throw new Error('Cet email est déjà utilisé');
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    );

    return user;
  }

  /** 
   * Suprime un user
   * @param userId
   */ 

  static async deleteUser(userId: string): Promise<void>{
    const user = await User.findById(userId);
    if(!user){
        throw new Error('Utilisateur non trouvé')
    }
    await user.deleteOne();
  }

  /** 
   * Trouve un user par son ID
   * @param userId
   */ 

  static async findById(userId: string): Promise<IUserDocument | null>{
    return await User.findById(userId);
  }

  /**
   * Trouve un user par email
   * @param email =>  user.email
   * @param includePassword => inclure le MDP dans le résultat
   */

  static async findByEmail(
    email: string,
    includePassword: boolean= false
  ) : Promise<IUserDocument | null> {
    const query = User.findOne({email: email.toLowerCase()});
    if(includePassword){
        query.select('+password');
    }
    return await query;
  }

  /**
   * Liste tous les users actifs
   */

  static async findActiveUsers(): Promise<IUserDocument[]>{
    return User.find({isAcitve: true}).sort({createdAt: -1});
  }

  /**
   * Change le MDP d'un user
   * @param userId => ID du user
   * @param currentPassword => MDP actuel
   * @param newPassword => nouveau MDP
   */

  static async changePassword(
    userId : string,
    currentPassword: string,
    newPassword: string
  ) : Promise<void> {
    // Récupère le user avec MDP
    const user = await User.findById(userId).select('+password');
    if (!user){
        throw new Error('Utilisateur non trouvé')
    }

    // Check le MDP actuel
    const isValidPassword = await user.comparePassword(currentPassword);
    if(!isValidPassword){
        throw new Error('Mot de passe actuel incorrect');
    }

    // valide le nouveau MDP
    const validation = PasswordService.validate(newPassword);
    if(!validation.valid){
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

  static async resetPassword(userId: string): Promise<string>{
    const user = await User.findById(userId);
    if(!user){
        throw new Error('Utilisateur non trouvé');
    }

    // Génèrer un nouveau MDP
    const newPassword = PasswordService.generate();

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

  static async toggleActive(userId: string, isActive: boolean): Promise<IUserDocument | null>{
    return await User.findByIdAndUpdate(
        userId,
        {isActive},
        {new: true}
    );
  }
}