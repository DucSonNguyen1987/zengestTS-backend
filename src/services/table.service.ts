import Table , {ITableDocument} from '../models/Table.model';
import { ITable } from '../types/interfaces';
import { TableStatus } from '../types/roles.enum';

/** 
 * Service de gestion des tables
 * Centralise la logique métier liée aux tables
 */

export class TableService {

    // Crée une nouvelle table
    static async createTable(data: {
        tableNumber: number;
        capacity: number;
        location?: string;
    }): Promise<ITableDocument> {
        
        // Check si le numéro de table existe déjà
        const existingTable = await Table.findOne({tableNumber: data.tableNumber});

        if(existingTable){
            throw new Error(`La table n°${data.tableNumber} existe déjà`);
        }

        // Validation de la capacité
        if(!Number.isInteger(data.capacity) || data.capacity < 1) {
            throw new Error('La capacité doit être un entier positif');
        }

        const table = new Table({
            ...data,
            status: TableStatus.AVAILABLE
        });

        await table.save();
        return table;
    }

    /**
     * MAJ une table
     */

    static async updateTable(
        tableId: string,
        updateData: Partial<{
            tableNumber: number,
            capacity: number,
            location: string
        }>
    ) : Promise<ITableDocument | null> {
        
        // Si on change le numéro vérifie l'unicité
        if(updateData.tableNumber){
            const existingTable = await Table.findOne({
                tableNumber: updateData.tableNumber,
                _id: {$ne: tableId}});

            if(existingTable) {
                throw new Error(`La table n°${updateData.tableNumber} existe déjà.`);
            }
        }

        const table = await Table.findOneAndUpdate(
            {_id: tableId},
            updateData,
            { new: true, runValidators: true }
        );
        return table;
    }

    /**
     * Supprime une table
     */

    static async deleteTable(tableId: string): Promise<void> {
        const table = await Table.findById(tableId);
        if(!table){
            throw new Error ('Table non trouvée');
        }

        // Check que la table ne soit aps occupée ou réservée
        if(table.status !==TableStatus.AVAILABLE){
            throw new Error(`Impossible de supprimer une table ${table.status}`);
        }
        await table.deleteOne();
    }

    /**
     * Trouve une table par ID
     */

    static async findById(tableId: string) : Promise<ITableDocument | null>{
        return await Table.findById(tableId)
    }

    /**
     * Trouve une table par numéro
     */

    static async findByNumber(tableNumber: number) : Promise<ITableDocument | null> {
        return await Table.findByTableNumber(tableNumber);
    }

    /**
     * Liste toutes les tables
     */

    static async findAll(): Promise<ITableDocument[]> {
        return await Table.find().sort({tableNumber: 1});
    }

    /**
     * Liste toutes les tables disponibles
     */

    static async findAvailableTables(): Promise<ITableDocument[]> {
        return await Table.findAvailableTables();
    }

    /**
     * Liste  les tables par statut
     */

    static async findByStatus (status: TableStatus): Promise<ITableDocument[]>{
        return await Table.find({ status}).sort({tableNumber: 1});
    }

    /**
     * Trouve une table disponible pour un nombre de personnes
     * 
     */

    static async findAvailableTableForGuests(
        numberOfGuests: number
    ) : Promise<ITableDocument | null> {
        // Trouver les tables disponibles avec capacité suffisante
        const tables = await Table.find({
            status: TableStatus.AVAILABLE,
            capacity: { $gte: numberOfGuests}
        }).sort ({ capacity: 1}); // Tri pat capacité croissante

        // Retourne la plus petite table qui convient
        return tables.length > 0 ? tables[0] : null;
    }

    /** 
     *  Trouve des tables par capacité minimale
     */

    static async findByCapacity(minCapacity: number): Promise<ITableDocument[]>{
        return await Table.findByCapacity(minCapacity);
    }

    /** Occupe une table */

    static async occupyTable(tableId: string): Promise<ITableDocument>{
        const table = await Table.findById(tableId);
        if(!table){
            throw new Error('Table non trouvée')
        }

        await table.occupy();
        return table;
    }

    /** Libère une table */

    static async freeTable(tableId: string) : Promise<ITableDocument>{
        const table = await Table.findById(tableId);
        if(!table){
            throw new Error('Table non trouvée');
        }
        await table.free();
        return table;
    }

    /** Réserve une table */

    static async reserveTable(tableId: string) : Promise<ITableDocument>{
        const table = await Table.findById(tableId);
        if(!table){
            throw new Error('Table non trouvée');
        }

        await table.reserve();
        return table;
    }

    /** Change le statut d'une table */

    static async changeStatus(
        tableId: string,
        newStatus: TableStatus
    ): Promise<ITableDocument> {
        const table = await Table.findById(tableId);
        if(!table){
            throw new Error('Table non trouvée');
        }

        // Utiliser les méthodes approporiées selon le statut

        switch(newStatus){
            case TableStatus.OCCUPIED:
                await table.occupy();
                break;
            case TableStatus.AVAILABLE:
                await table.free();
                break;
            case TableStatus.RESERVED:
                await table.reserve();
                break;
            default: 
                throw new Error('Statut invalide') 
        }
        return table;
    }

    /** Obtient des statistiques sur les tables */

    static async getHeapStatistics(): Promise<{
        total: number;
        available: number;
        occupied: number;
        reserved: number;
        availableCapacity: number;
        byLocation: {[location: string]: number};
    }> {
        const tables = await Table.find();

        const stats =  {
            total: tables.length,
            available: tables.filter(t => t.status === TableStatus.AVAILABLE).length,
            occupied: tables.filter(t => t.status === TableStatus.OCCUPIED).length,
            reserved: tables.filter(t => t.status === TableStatus.RESERVED).length,
            totalCapacity: tables.reduce((sum, t)=> sum + t.capacity, 0),
            availableCapacity : tables
            .filter(t => t.status === TableStatus.AVAILABLE)
            .reduce((sum, t)=> sum + t.capacity, 0),
            byLocation : {} as { [location: string]: number}
        };
        return stats;
    }

    /** Check la disponibilité pour un nombre de personnes */

    static async checkAvailability(numberOfGuests: number): Promise<{
        available: boolean;
        suggestedTables: ITableDocument[];
    }>{
        const suitableTables = await Table.find({
            status: TableStatus.AVAILABLE,
            capacity: {$gte: numberOfGuests}
        }).sort({ capacity: 1});

        return {
            available: suitableTables.length > 0,
            suggestedTables : suitableTables.slice(0,3) // => suggestion TOP 3
        };
    }
}