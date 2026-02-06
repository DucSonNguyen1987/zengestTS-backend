"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TableService = void 0;
const Table_model_1 = __importDefault(require("../models/Table.model"));
const roles_enum_1 = require("../types/roles.enum");
/**
 * Service de gestion des tables
 * Centralise la logique métier liée aux tables
 */
class TableService {
    // Crée une nouvelle table
    static async createTable(data) {
        // Check si le numéro de table existe déjà
        const existingTable = await Table_model_1.default.findOne({ tableNumber: data.tableNumber });
        if (existingTable) {
            throw new Error(`La table n°${data.tableNumber} existe déjà`);
        }
        // Validation de la capacité
        if (!Number.isInteger(data.capacity) || data.capacity < 1) {
            throw new Error('La capacité doit être un entier positif');
        }
        const table = new Table_model_1.default({
            ...data,
            status: roles_enum_1.TableStatus.AVAILABLE
        });
        await table.save();
        return table;
    }
    /**
     * MAJ une table
     */
    static async updateTable(tableId, updateData) {
        // Si on change le numéro vérifie l'unicité
        if (updateData.tableNumber) {
            const existingTable = await Table_model_1.default.findOne({
                tableNumber: updateData.tableNumber,
                _id: { $ne: tableId }
            });
            if (existingTable) {
                throw new Error(`La table n°${updateData.tableNumber} existe déjà.`);
            }
        }
        const table = await Table_model_1.default.findOneAndUpdate({ _id: tableId }, updateData, { new: true, runValidators: true });
        return table;
    }
    /**
     * Supprime une table
     */
    static async deleteTable(tableId) {
        const table = await Table_model_1.default.findById(tableId);
        if (!table) {
            throw new Error('Table non trouvée');
        }
        // Check que la table ne soit aps occupée ou réservée
        if (table.status !== roles_enum_1.TableStatus.AVAILABLE) {
            throw new Error(`Impossible de supprimer une table ${table.status}`);
        }
        await table.deleteOne();
    }
    /**
     * Trouve une table par ID
     */
    static async findById(tableId) {
        return await Table_model_1.default.findById(tableId);
    }
    /**
     * Trouve une table par numéro
     */
    static async findByNumber(tableNumber) {
        return await Table_model_1.default.findByTableNumber(tableNumber);
    }
    /**
     * Liste toutes les tables
     */
    static async findAll() {
        return await Table_model_1.default.find().sort({ tableNumber: 1 });
    }
    /**
     * Liste toutes les tables disponibles
     */
    static async findAvailableTables() {
        return await Table_model_1.default.findAvailableTables();
    }
    /**
     * Liste  les tables par statut
     */
    static async findByStatus(status) {
        return await Table_model_1.default.find({ status }).sort({ tableNumber: 1 });
    }
    /**
     * Trouve une table disponible pour un nombre de personnes
     *
     */
    static async findAvailableTableForGuests(numberOfGuests) {
        // Trouver les tables disponibles avec capacité suffisante
        const tables = await Table_model_1.default.find({
            status: roles_enum_1.TableStatus.AVAILABLE,
            capacity: { $gte: numberOfGuests }
        }).sort({ capacity: 1 }); // Tri pat capacité croissante
        // Retourne la plus petite table qui convient
        return tables.length > 0 ? tables[0] : null;
    }
    /**
     *  Trouve des tables par capacité minimale
     */
    static async findByCapacity(minCapacity) {
        return await Table_model_1.default.findByCapacity(minCapacity);
    }
    /** Occupe une table */
    static async occupyTable(tableId) {
        const table = await Table_model_1.default.findById(tableId);
        if (!table) {
            throw new Error('Table non trouvée');
        }
        await table.occupy();
        return table;
    }
    /** Libère une table */
    static async freeTable(tableId) {
        const table = await Table_model_1.default.findById(tableId);
        if (!table) {
            throw new Error('Table non trouvée');
        }
        await table.free();
        return table;
    }
    /** Réserve une table */
    static async reserveTable(tableId) {
        const table = await Table_model_1.default.findById(tableId);
        if (!table) {
            throw new Error('Table non trouvée');
        }
        await table.reserve();
        return table;
    }
    /** Change le statut d'une table */
    static async changeStatus(tableId, newStatus) {
        const table = await Table_model_1.default.findById(tableId);
        if (!table) {
            throw new Error('Table non trouvée');
        }
        // Utiliser les méthodes approporiées selon le statut
        switch (newStatus) {
            case roles_enum_1.TableStatus.OCCUPIED:
                await table.occupy();
                break;
            case roles_enum_1.TableStatus.AVAILABLE:
                await table.free();
                break;
            case roles_enum_1.TableStatus.RESERVED:
                await table.reserve();
                break;
            default:
                throw new Error('Statut invalide');
        }
        return table;
    }
    /** Obtient des statistiques sur les tables */
    static async getHeapStatistics() {
        const tables = await Table_model_1.default.find();
        const stats = {
            total: tables.length,
            available: tables.filter(t => t.status === roles_enum_1.TableStatus.AVAILABLE).length,
            occupied: tables.filter(t => t.status === roles_enum_1.TableStatus.OCCUPIED).length,
            reserved: tables.filter(t => t.status === roles_enum_1.TableStatus.RESERVED).length,
            totalCapacity: tables.reduce((sum, t) => sum + t.capacity, 0),
            availableCapacity: tables
                .filter(t => t.status === roles_enum_1.TableStatus.AVAILABLE)
                .reduce((sum, t) => sum + t.capacity, 0),
            byLocation: {}
        };
        return stats;
    }
    /** Check la disponibilité pour un nombre de personnes */
    static async checkAvailability(numberOfGuests) {
        const suitableTables = await Table_model_1.default.find({
            status: roles_enum_1.TableStatus.AVAILABLE,
            capacity: { $gte: numberOfGuests }
        }).sort({ capacity: 1 });
        return {
            available: suitableTables.length > 0,
            suggestedTables: suitableTables.slice(0, 3) // => suggestion TOP 3
        };
    }
}
exports.TableService = TableService;
