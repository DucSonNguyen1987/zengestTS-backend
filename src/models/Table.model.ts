import mongoose, {Schema, Model, Document} from 'mongoose';
import {ITable} from '../types/interfaces';
import {TableStatus} from '../types/roles.enum';


/**
 * Interface pour le document Table
 */

export interface ITableDocument extends Omit<ITable, '_id'>, Document {

    // Méthodes d'instance
    occupy(): Promise< ITableDocument>;
    free(): Promise< ITableDocument>;
    reserve(): Promise< ITableDocument>; 
    isOccupied(): boolean;
    canFit(numberOfGuests: number): boolean;
}


/**
 * Interface pour le modèle Table avec méthodes statiques
 */

export interface ITableModel extends Model< ITableDocument> {
    
    // Méthodes statiques
    findAvailableTables(): Promise< ITableDocument[]>;
    findByCapacity(minCapacity: number): Promise< ITableDocument[]>;
    findByTableNumber(tableNumber: number): Promise< ITableDocument | null>;
}

/**
 *  Schéma Mongoose pour Table
 */

const tableSchema = new Schema< ITableDocument, ITableModel> (
    {
        tableNumber: {
            type: Number,
            required: [true, 'Le numéro de table est requis.'],
            unique: true,
            min: [1, 'Le numéro de table doit être au moins 1.'],
            validate : {
                validator: Number.isInteger,
                message: 'Le numéro de table doit être un entier'
            }
        },
        capacity :{
            type: Number,
            required: [true, 'La capacité est requise'],
            min: [1, 'La capacité doit être au moins 1 personne'],
            max : [20, 'La capacité ne doit pas dépasser 20 personnes'],
            validate: {
                validator: Number.isInteger,
                message: 'La capacité doit être un entier'
            }
        },
        status : {
            type: String,
            enum: Object.values(TableStatus),
            default: TableStatus.AVAILABLE,
            required: true
        },
        location: {
            type: String,
            trim: true,
            enum: {
                values: ['terrasse', 'interieur', 'jardin', 'salle-privee', 'bar'],
                default: 'Emplacement invalide'
            },
            default: 'intérieur'
        }
    },
    {
        timestamps: true,
        toJSON: {virtuals: true},
        toObject: {virtuals: true}
    }
);

/**
 * Index pour optimiser les recherches
 */

tableSchema.index({ tableNumber: 1});
tableSchema.index({ status: 1, capacity: 1});
tableSchema.index({ location: 1, status: 1});


/**
 * METHODE D'INSTANCE: occupy()
 * set la table comme occupée
 */

tableSchema.methods.occupy = async function(): Promise< ITableDocument> {
    if(this.status === TableStatus.RESERVED) {
        throw new Error('Impossible d\'occuper une table réservée sans confirmation');
    }
    this.status = TableStatus.OCCUPIED;
    return await this.save();
};

/**
 * METHODE D'INSTANCE: free()
 * set la table comme libre
 */

tableSchema.methods.free = async function(): Promise< ITableDocument> {
    this.status = TableStatus.AVAILABLE;
    return await this.save();
};

/**
 * METHODE D'INSTANCE: reserve()
 * set la table comme réservée
 */

tableSchema.methods.reserve = async function(): Promise< ITableDocument> {
    if(this.status === TableStatus.OCCUPIED) {
        throw new Error('Impossible de réserver une table occupée');
    }
    this.status = TableStatus.RESERVED;
    return await this.save();
};


/**
 * METHODE D'INSTANCE: isOccupied()
 * set la table comme occupée
 */

tableSchema.methods.isOccupied =  function(): boolean {
     return this.status === TableStatus.OCCUPIED;
};

/**
 * METHODE D'INSTANCE: canFit()
 * Vérifie si la table peut accueillir un certain nombre de personnes
 */

tableSchema.methods.canFit = function(numberOfGuests: number): boolean {
    return this.capacity >= numberOfGuests;
};

/**
 * METHODE STATIQUE: findAvailableTables
 * Trouve toutes les tables disponibles
 */

tableSchema.statics.findAvailableTables = function(): Promise< ITableDocument[] > {
    return this.find({ status: TableStatus.AVAILABLE}).sort({ tableNumber: 1});
};

/**
 * METHODE STATIQUE: findByCapacity
 * Trouve toutes les tables avec une capacité minimale
 */

tableSchema.statics.findByCapacity = function( 
    minCapacity: number
) : Promise <ITableDocument[]> {
    return this.find ({
        capacity: {$gte: minCapacity},
        status: TableStatus.AVAILABLE
    }).sort ({capacity: 1});
};


/**
 * METHODE STATIQUE: findTableByNumber
 * Trouve une table par son numéro
 */

tableSchema.statics.findTableByNumber = function(
    tableNumber : number
) : Promise <ITableDocument | null> {
    return this.findOne({tableNumber});
};


/**
 * VIRTUAL: statusLabel
 * Traduit le libellé en français
 */

tableSchema.virtual('statusLabel').get(function(this: ITableDocument){
    const labels: Record <TableStatus, string> = {
        [TableStatus.AVAILABLE]: 'Disponible',
        [TableStatus.OCCUPIED]: 'Occupée',
        [TableStatus.RESERVED]: 'Réservée'
    };
    return labels[this.status];
});

/**
 * VIRTUAL : capacityLabel
 * Retourne une description de la capacité
 */


tableSchema.virtual('capacityLabel').get(function(this: ITableDocument) {
  if (this.capacity === 1) return '1 personne';
  if (this.capacity === 2) return 'Couple';
  if (this.capacity <= 4) return 'Petite table';
  if (this.capacity <= 8) return 'Table moyenne';
  return 'Grande table';
});


/**
 * MIDDLEWARE PRE-SAVE
 * Validation : une table ne peut pas passer de OCCUPIED à RESERVED
 */
tableSchema.pre<ITableDocument>('save', async function() {
  if (this.isModified('status')) {
    // Récupérer l'ancien statut
    const oldStatus = (this as any)._doc?.status;
    
    if (oldStatus === TableStatus.OCCUPIED && this.status === TableStatus.RESERVED) {
      throw new Error('Une table occupée doit d\'abord être libérée avant d\'être réservée');
    }
  }
});

/** 
 * MIDDLEWARE POST-SAVE
 * Log les changements de statut
 */

tableSchema.post<ITableDocument>('save', function(doc){
    console.log(`📊 Table ${doc.tableNumber} : ${doc.status}`)
});

const Table = mongoose.model<ITableDocument, ITableModel>('Table', tableSchema);

export default Table;