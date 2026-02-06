import jwt from "jsonwebtoken";
import User from "../models/User.model";
import { IUserDocument } from "../models/User.model";
import { config } from "../config/env.config";
import {
  AuthentificationError,
  ConflictError,
} from "../utils/errors";

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  role: string;
}

interface AuthResponse {
  user: IUserDocument;
  token: string;
}

interface JwtPayload {
  userId: string;
  role: string;
}

export class AuthService {
  generateToken(userId: string, role: string) {
    const payload: JwtPayload = {
      userId,
      role,
    };

    return jwt.sign(payload, config.JWT_SECRET, {
      expiresIn: "7d",
    });
  }

  verifyToken(token: string): JwtPayload {
    try {
      const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayload;
      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AuthentificationError("Token invalide");
      }
      throw new AuthentificationError("Erreur de vérification du token");
    }
  }

  async register(userData: RegisterData): Promise<AuthResponse> {
    const existingUser = await User.findByEmail(userData.email);
    if (existingUser) {
      throw new ConflictError("Cet email est déjà utilisé");
    }

    const user = new User(userData);
    await user.save();

    const token = this.generateToken(user._id.toString(), user.role);

    return { user, token };
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      throw new AuthentificationError("Identifiants incorrects");
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw new AuthentificationError("Identifiants incorrects");
    }

    if (!user.isActive) {
      throw new AuthentificationError("Votre compte a été désactivé");
    }

    const token = this.generateToken(user._id.toString(), user.role);

    return { user, token };
  }

  async getUserById(userId: string): Promise<IUserDocument> {
    const user = await User.findById(userId);

    if (!user) {
      throw new AuthentificationError("Utilisateur introuvable");
    }

    if (!user.isActive) {
      throw new AuthentificationError("Compte désactivé");
    }

    return user;
  }

  async emailExists(email: string): Promise<boolean> {
    const user = await User.findByEmail(email);
    return !!user;
  }
}

export default new AuthService();