import { Request, Response, NextFunction } from 'express';
import AuthService from '../services/auth.service';


export const register = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {user, token} = await AuthService.register(req.body);

        res.status(201).json({
            success: true,
            message: 'Inscription réussie',
            data : {
                token,
                user: 
                {id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                phone: user.phone,
                isActive : user.isActive,
                createdAt: user.createdAt
            }
            }
        })
    } catch(error){
        next(error);
    };
};

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {email, password} = req.body;
        const {user, token} = await AuthService.login(email, password);

        res.status(200).json({
            success: true,
            message: 'Connexion réussie',
            data: {
                data : {
                token,
                user: 
                {id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                phone: user.phone,
                isActive : user.isActive,
            }
            }
            }
        })
    } catch(error){
        next(error);
    }
};


export const getMe = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            throw new Error('Utitlisateur non authentifié')
        }

        const user = await AuthService.getUserById(req.user.userId);

        res.status(200).json({
            success: true,
            data: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                phone: user.phone,
                isActive: user.isActive,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }
        })
    } catch(error) {
        next(error);
    }
};


export const logout = (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: 'Déconnexion réussie. Supprimez le token coté client'
    })
};



