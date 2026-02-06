// Service de validation
// => Centraliser les validations réutilisables


export class ValidationService {

    // Validation Email
    static isValidEmail(email:  string): boolean {
        const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
        return emailRegex.test(email);
    }

    // Valide un numéro de téléphone fr
    static isValidPhoneFR(phone : string) : boolean {
        // Format: +33612345678 ou 0612345678
    const phoneRegex = /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/;
    return phoneRegex.test(phone);
    }

    // Valide une URL
    static isValidURL(url: string): boolean {
        try{
            new URL(url);
            return true;
        } catch {
            return false;
        }
    }

    // Valide une URL d'image
    static isValidImageURL(url: string) : boolean {
        if(!this.isValidURL(url)) return false;
        return /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(url);
    }

    // Néttoie une chaîne de caractères
    static sanitizeString(str: string): string {
        return str
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }

    // Capitilise la première lettre de chaque mot
    static capitalize(str: string): string{
        return str
        .toLowerCase()
        .split(' ')
        .map( word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }

    // Valide un prix (positif avec max 2 décimales)
    static isValidPrice(price: number) : boolean {
        if(price < 0) return false;
        return  /^\d+(\.\d{1,2})?$/.test(price.toString());
    }

    // Valide une durée en minutes (entier)
    static isValidDuration(minutes: number) : boolean {
        return Number.isInteger(minutes) && minutes > 0;
    }

}   