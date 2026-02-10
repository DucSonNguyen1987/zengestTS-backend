import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../types/roles.enum';
import {
    getAllMenuItems,
    getMenuItemById,
    getMenuStats,
    searchMenuItems,
    createMenuItem,
    updateMenuItem,
    toggleAvailability,
    deleteMenuItem
} from '../controllers/menu.controller';
import {
    validate,
    createMenuItemSchema,
    updateMenuItemSchema,
    toggleAvailabilitySchema,
    getMenuItemsSchema,
    searchMenuItemsSchema
} from '../validators/menu.validator';

const router = Router();

// ─── Routes PUBLIQUES ─────────────────────────────────────────────────────────

// GET /api/menus
router.get('/', validate(getMenuItemsSchema), getAllMenuItems);

// GET /api/menus/search  ⚠️ AVANT /:id
router.get('/search', validate(searchMenuItemsSchema), searchMenuItems);

// GET /api/menus/stats   ⚠️ AVANT /:id
router.get(
    '/stats',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.OWNER, UserRole.MANAGER),
    getMenuStats
);

// GET /api/menus/:id
router.get('/:id', getMenuItemById);

// ─── Routes PROTEGEES ─────────────────────────────────────────────────────────

// POST /api/menus
// validate(createMenuItemSchema) intercepte les champs manquants/invalides -> 400
router.post(
    '/',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.OWNER, UserRole.MANAGER),
    validate(createMenuItemSchema),
    createMenuItem
);

// PUT /api/menus/:id
router.put(
    '/:id',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.OWNER, UserRole.MANAGER),
    validate(updateMenuItemSchema),
    updateMenuItem
);

// PATCH /api/menus/:id/availability
router.patch(
    '/:id/availability',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.OWNER, UserRole.MANAGER, UserRole.KITCHEN),
    validate(toggleAvailabilitySchema),
    toggleAvailability
);

// DELETE /api/menus/:id
router.delete(
    '/:id',
    authenticate,
    authorize(UserRole.ADMIN, UserRole.OWNER),
    deleteMenuItem
);

export default router;