import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../types/roles.enum';
import {
  getAllTables,
  getTableById,
  getTableStats,
  checkAvailability,
  createTable,
  updateTable,
  changeTableStatus,
  deleteTable,
} from '../controllers/table.controller';
import {
  validate,
  createTableSchema,
  updateTableSchema,
  changeStatusSchema,
  getTableSchema,
  checkAvailabilitySchema,
} from '../validators/table.validator';

const router = Router();

// ─── Routes PUBLIQUES (authentification requise) ───────────────────────────────

// GET /api/tables
// Lister toutes les tables avec filtres optionnels : ?status=&location=&minCapacity=
router.get('/', authenticate, validate(getTableSchema), getAllTables);

// GET /api/tables/stats  ⚠️ AVANT /:id
// Statistiques globales (admin, owner, manager)
router.get(
  '/stats',
  authenticate,
  authorize(UserRole.ADMIN, UserRole.OWNER, UserRole.MANAGER),
  getTableStats
);

// GET /api/tables/availability  ⚠️ AVANT /:id
// Vérifier dispo pour un nombre de guests : ?guests=4
router.get(
  '/availability',
  authenticate,
  validate(checkAvailabilitySchema),
  checkAvailability
);

// GET /api/tables/:id
// Détail d'une table
router.get('/:id', authenticate, getTableById);

// ─── Routes PROTÉGÉES ─────────────────────────────────────────────────────────

// POST /api/tables
// Créer une nouvelle table
router.post(
  '/',
  authenticate,
  authorize(UserRole.ADMIN, UserRole.OWNER, UserRole.MANAGER),
  validate(createTableSchema),
  createTable
);

// PUT /api/tables/:id
// Modifier les infos d'une table
router.put(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN, UserRole.OWNER, UserRole.MANAGER),
  validate(updateTableSchema),
  updateTable
);

// PATCH /api/tables/:id/status
// Changer le statut : available | occupied | reserved
router.patch(
  '/:id/status',
  authenticate,
  authorize(
    UserRole.ADMIN,
    UserRole.OWNER,
    UserRole.MANAGER,
    UserRole.STAFF_SALLE
  ),
  validate(changeStatusSchema),
  changeTableStatus
);

// DELETE /api/tables/:id
// Supprimer une table (seulement si available)
router.delete(
  '/:id',
  authenticate,
  authorize(UserRole.ADMIN, UserRole.OWNER),
  deleteTable
);

export default router;