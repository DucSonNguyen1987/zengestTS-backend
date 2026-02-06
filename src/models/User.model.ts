import mongoose, {Model, Schema, Document} from "mongoose";
import { IUser } from '../types/interfaces';
import { UserRole } from "../types/roles.enum";
import { PasswordService} from '../services/password.service';




/**
 * Infterface pour le document User avec les méthodes 
 *  Ajoute les props et méthodes MongoDB
 */

export interface IUserDocument extends Omit<IUser, '_id'>, Document {
    // Méthodes d'instance
    comparePassword(candidatePassword: string) : Promise<boolean>;
    getFullName() : string;
}

/**
 * Interface pour le modèle User avec les méthodes appelées sur le modèle
 */

export interface IUserModel extends Model<IUserDocument> {
    findByEmail(email: string) : Promise<IUserDocument | null>;
    findActiveUsers() : Promise<IUserDocument[]>;
}


/**
 * Schéma Mongoose pour User
 */

const userSchema = new Schema<IUserDocument, IUserModel>(

    {
        firstName : {
            type :String,
            required : [true, 'le prénom est requis.'],
            trim : true,
            minLength : [2, 'Le prénom doit contenir au moins 2 caractères'],
            maxLength: [50, 'Le prénom ne doit pas dépasser 50 caractères']
        },
        lastName : {
            type : String,
            required : [true, 'le prénom est requis.'],
            trim : true,
            minLength : [2, 'Le prénom doit contenir au moins 2 caractères'],
            maxLength: [50, 'Le prénom ne doit pas dépasser 50 caractères'] 
        },
        email : {
            type : String,
            required : [true, `L'email est requis.`],
            unique : true,
            lowercase: true,
            trim: true,
            match : [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                'Veuillez fournir un email valide'
            ]
        },
        password : {
            type: String,
            required : [true, 'Le mot de passe est requis.'],
            minLength : [6,'Le mot de passe doit contenir au moins 6 caractères'],
            select : false, // Pour ne pas inclure le mdp dans la requête
        },
        role : {
            type : String,
            enum : Object.values(UserRole), // Valide si rôle existant
            default : UserRole.CLIENT,
            required: true
        },
        phone : {
            type : String,
            trim: true,
            match : [
                /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
        'Veuillez fournir un numéro de téléphone valide'
            ]
        },
        isActive : {
            type : Boolean,
            default: true
        }
    },
    {
        timestamps : true,
        toJSON : {
            // Transforme le document lors de la conversion en JSON
            transform : function (_doc: any, ret: any) {
                delete ret.password; // Ne pas exposer le MDP
                return ret;
            }
        }
    }
);


/**
 * Index pour optimiser les recherches
 */

userSchema.index({ email: 1});
userSchema.index({role: 1, isActive : 1});


/**
 * Middleware PRE SAVE
 * Hook qui s'execute avant de sauvegarder un document
 * utilisé pour hasher le MDP via le PasswordService
 */

userSchema.pre<IUserDocument>('save', async function (){
    // Si MDP pas modifié, passer au suivant
    if (!this.isModified('password')){
        return;
    } 

    this.password = await PasswordService.hash(this.password);
    
});


/**
 * Méthode D'INSTANCE : comparePassword()
 * Compare un MDP en clair avec le hash stocké
 * appel: user.comparePassword('password123')
 */

userSchema.methods.comparePassword = async function (
    candidatePassword: string
) : Promise<boolean> {
    return await PasswordService.compare(candidatePassword, this.password);
};


/**
 * Méthode STATIQUE: getFullName()
 * Retourne le nom complet
 * appel : user.getFullName()
 */

userSchema.methods.getFullName = function(): string {
    return `${this.firstName} ${this.lastName}`;
};

/**
 * Methode STATIQUE: findByEmail()
 * Trouve un User par email
 * appel : User.findByEmail('email@example.com')
 */

userSchema.statics.findByEmail = function (
    email: string
): Promise<IUserDocument | null> {
    return (this.findOne({email}) as any).select('+password');
}


/**
 * Méthode STATIQUE : findActiveUsers
 * trouve tous les utilisateurs actifs
 * Appel : User.findActiveUsers()
 */

userSchema.statics.findActiveUsers = function(): Promise<IUserDocument[]> {
    return this.find({isActive: true});
}


const User = mongoose.model<IUserDocument, IUserModel>('User', userSchema);

export default User;
