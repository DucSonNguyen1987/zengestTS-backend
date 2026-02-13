import { Request, Response, NextFunction } from 'express';
import { TableService } from '../services/table.service';
import { NotFoundError, ValidationError } from '../utils/errors';
import { TableStatus } from '../types/roles.enum';

// Valeurs valides pour les filtres
const VALID_STATUSES = Object.values(TableStatus);
const VALID_LOCATIONS = ['terrasse', 'interieur', 'jardin', 'salle-privee', 'bar'];

// ─── GET /api/tables ──────────────────────────────────────────────────────────
// Lister toutes les tables avec filtres optionnels : ?status=&location=&minCapacity=

export const getAllTables = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { status, location, minCapacity } = req.query;

    // Validation du filtre status
    if (status && !VALID_STATUSES.includes(status as TableStatus)) {
      throw new ValidationError(
        `Statut invalide. Valeurs acceptées : ${VALID_STATUSES.join(', ')}`
      );
    }

    // Validation du filtre location
    if (location && !VALID_LOCATIONS.includes(location as string)) {
      throw new ValidationError(
        `Emplacement invalide. Valeurs acceptées : ${VALID_LOCATIONS.join(', ')}`
      );
    }

    let tables;

    if (status) {
      tables = await TableService.findByStatus(status as TableStatus);
    } else if (minCapacity) {
      tables = await TableService.findByCapacity(parseInt(minCapacity as string, 10));
    } else {
      tables = await TableService.findAll();
    }

    // Filtrage par location si fourni (après la requête principale)
    if (location) {
      tables = tables.filter((t) => t.location === location);
    }

    res.status(200).json({
      success: true,
      count: tables.length,
      data: tables,
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/tables/stats ────────────────────────────────────────────────────
// Statistiques globales sur les tables (⚠️ AVANT /:id)

export const getTableStats = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const stats = await TableService.getHeapStatistics();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/tables/availability ────────────────────────────────────────────
// Vérifier la disponibilité pour un nombre de guests : ?guests=4 (⚠️ AVANT /:id)

export const checkAvailability = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // ⚠️ Zod a déjà validé et transformé guests (string → number)
    const numberOfGuests = req.query.guests as unknown as number;

    const result = await TableService.checkAvailability(numberOfGuests);

    res.status(200).json({
      success: true,  // ← FIX: était "succes" (typo)
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/tables/:id ──────────────────────────────────────────────────────
// Détail d'une table par son ID

export const getTableById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const table = await TableService.findById(id);

    if (!table) {
      throw new NotFoundError('Table');
    }

    res.status(200).json({
      success: true,
      data: table,
    });
  } catch (error) {
    next(error);
  }
};

// ─── POST /api/tables ─────────────────────────────────────────────────────────
// Créer une nouvelle table

export const createTable = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { tableNumber, capacity, location } = req.body;

    const table = await TableService.createTable({
      tableNumber,
      capacity,
      location,
    });

    res.status(201).json({
      success: true,
      message: 'Table créée avec succès',
      data: table,
    });
  } catch (error: any) {
    // Numéro de table déjà existant → conflit
    // ⚠️ Regex pour capturer les différents encodages de "déjà"
    if (error.message && /existe d[eé]j[aà]/.test(error.message)) {
      return next(new ValidationError(error.message));
    }
    // Toute autre erreur du service (sans statusCode) est probablement métier
    if (error.message && !error.statusCode) {
      return next(new ValidationError(error.message));
    }
    next(error);
  }
};

// ─── PUT /api/tables/:id ──────────────────────────────────────────────────────
// Modifier les infos d'une table (tableNumber, capacity, location)

export const updateTable = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const table = await TableService.updateTable(id, req.body);

    if (!table) {
      throw new NotFoundError('Table');
    }

    res.status(200).json({
      success: true,
      message: 'Table mise à jour avec succès',
      data: table,
    });
  } catch (error: any) {
    if (error.message && /existe d[eé]j[aà]/.test(error.message)) {
      return next(new ValidationError(error.message));
    }
    if (error.message && !error.statusCode) {
      return next(new ValidationError(error.message));
    }
    next(error);
  }
};

// ─── PATCH /api/tables/:id/status ────────────────────────────────────────────
// Changer le statut d'une table : available | occupied | reserved

export const changeTableStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    const table = await TableService.changeStatus(id, status as TableStatus);

    res.status(200).json({
      success: true,
      message: `Statut de la table mis à jour : ${status}`,
      data: table,
    });
  } catch (error: any) {
    // Erreurs métier du modèle (table réservée, table occupée...)
    if (
      error.message?.includes('Impossible') ||
      error.message?.includes('doit d\'abord')
    ) {
      return next(new ValidationError(error.message));
    }
    if (error.message?.includes('non trouvée')) {
      return next(new NotFoundError('Table'));
    }
    next(error);
  }
};

// ─── DELETE /api/tables/:id ───────────────────────────────────────────────────
// Supprimer une table (seulement si status = available)

export const deleteTable = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;

    await TableService.deleteTable(id);

    res.status(200).json({
      success: true,
      message: 'Table supprimée avec succès',
    });
  } catch (error: any) {
    if (error.message?.includes('non trouvée')) {
      return next(new NotFoundError('Table'));
    }
    if (error.message?.includes('Impossible de supprimer')) {
      return next(new ValidationError(error.message));
    }
    next(error);
  }
};