import request from 'supertest';
import app from '../index';
import mongoose from 'mongoose';
import MenuItem from '../models/MenuItem.model';
import { MenuCategory } from '../types/roles.enum';

describe('Menu API Tests', () => {

  let adminToken: string;
  let managerToken: string;
  let kitchenToken: string;
  let clientToken: string;
  let testItemId: string;

  // Item de base pour les tests POST temporaires
  const newItem = {
    name: 'Test Tarte Tatin',
    description: 'Tarte aux pommes caramélisées servie tiède avec crème fraîche maison',
    category: MenuCategory.DESSERT,
    price: 8.50,
    ingredients: ['pommes', 'pâte feuilletée', 'sucre', 'beurre'],
    allergens: ['gluten', 'lactose'],
    preparationTime: 45
  };

  // ─── Setup ────────────────────────────────────────────────────────────────

  beforeAll(async () => {
    // Nettoyage initial
    await MenuItem.deleteMany({ name: /^Test /i });

    // Récupération des tokens
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@restaurant.com', password: 'Admin123!' });
    console.log('LOGIN STATUS:', adminRes.status);
    console.log('LOGIN BODY:', JSON.stringify(adminRes.body, null, 2));
    adminToken = adminRes.body.data.token;

    const managerRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'manager@restaurant.com', password: 'Manager123!' });
    managerToken = managerRes.body.data.token;

    const kitchenRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'kitchen@restaurant.com', password: 'Kitchen123!' });
    kitchenToken = kitchenRes.body.data.token;

    const clientRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'client@test.com', password: 'Client123!' });
    clientToken = clientRes.body.data.token;

    // ⚠️ Créer l'item persistant UNE SEULE FOIS pour tous les describe /:id
    const itemRes = await request(app)
      .post('/api/menus')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...newItem, name: 'Test Item Persistant' });

    testItemId = itemRes.body.data?._id;
    console.log('TEST ITEM ID:', testItemId);
  });

  afterAll(async () => {
    await MenuItem.deleteMany({ name: /^Test /i });
  });

  // ⚠️ beforeEach supprime uniquement les items TEMPORAIRES
  // "Test Item Persistant" (testItemId) est exclu pour survivre entre les describes
  beforeEach(async () => {
    if (testItemId) {
      await MenuItem.deleteMany({
        name: /^Test /i,
        _id: { $ne: new mongoose.Types.ObjectId(testItemId) }
      });
    } else {
      await MenuItem.deleteMany({ name: /^Test /i });
    }
  });

  // ─────────────────────────────────────────────────────────────
  describe('GET /api/menus', () => {

    it('devrait lister tous les plats (public)', async () => {
      const res = await request(app).get('/api/menus');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body).toHaveProperty('count');
    });

    it('devrait filtrer par catégorie', async () => {
      const res = await request(app).get('/api/menus?category=dessert');
      expect(res.status).toBe(200);
      if (res.body.data.length > 0) {
        expect(res.body.data[0].category).toBe('dessert');
      }
    });

    it('devrait filtrer par disponibilité', async () => {
      const res = await request(app).get('/api/menus?available=true');
      expect(res.status).toBe(200);
      res.body.data.forEach((item: any) => {
        expect(item.available).toBe(true);
      });
    });

    it('devrait rejeter une catégorie invalide', async () => {
      const res = await request(app).get('/api/menus?category=invalide');
      expect(res.status).toBe(400);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // IMPORTANT : /search et /stats déclarés AVANT /:id dans menu_routes.ts
  // ─────────────────────────────────────────────────────────────

  describe('GET /api/menus/search', () => {

    it('devrait retourner des résultats de recherche', async () => {
      const res = await request(app).get('/api/menus/search?q=tarte');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('devrait retourner 400 sans paramètre q', async () => {
      const res = await request(app).get('/api/menus/search');
      expect(res.status).toBe(400);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('GET /api/menus/stats', () => {

    it("devrait retourner les stats en tant qu'admin", async () => {
      const res = await request(app)
        .get('/api/menus/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('totalItems');
      expect(res.body.data).toHaveProperty('availableItems');
      expect(res.body.data).toHaveProperty('byCategory');
    });

    it('devrait retourner les stats en tant que manager', async () => {
      const res = await request(app)
        .get('/api/menus/stats')
        .set('Authorization', `Bearer ${managerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('devrait rejeter les stats en tant que client', async () => {
      const res = await request(app)
        .get('/api/menus/stats')
        .set('Authorization', `Bearer ${clientToken}`);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('devrait rejeter les stats sans authentification', async () => {
      const res = await request(app).get('/api/menus/stats');
      expect(res.status).toBe(401);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('POST /api/menus', () => {

    it("devrait créer un plat en tant qu'admin", async () => {
      const res = await request(app)
        .post('/api/menus')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newItem);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('_id');
      expect(res.body.data.name).toBe('Test Tarte Tatin');
      // ⚠️ testItemId N'EST PAS mis à jour ici — on garde le persistant du beforeAll
    });

    it('devrait créer un plat en tant que manager', async () => {
      const res = await request(app)
        .post('/api/menus')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ ...newItem, name: 'Test Manager Item' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('devrait rejeter sans authentification', async () => {
      const res = await request(app)
        .post('/api/menus')
        .send(newItem);
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('devrait rejeter en tant que client', async () => {
      const res = await request(app)
        .post('/api/menus')
        .set('Authorization', `Bearer ${clientToken}`)
        .send(newItem);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('devrait rejeter un plat sans nom', async () => {
      const { name, ...withoutName } = newItem;
      const res = await request(app)
        .post('/api/menus')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(withoutName);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('devrait rejeter un prix négatif', async () => {
      const res = await request(app)
        .post('/api/menus')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...newItem, name: 'Test Prix Invalid', price: -5 });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('GET /api/menus/:id', () => {

    it('devrait retourner un plat par son ID', async () => {
      const res = await request(app).get(`/api/menus/${testItemId}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBe(testItemId);
    });

    it('devrait retourner 404 pour un ID inexistant', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/api/menus/${fakeId}`);
      expect(res.status).toBe(404);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('PUT /api/menus/:id', () => {

    it("devrait modifier le prix en tant qu'admin", async () => {
      const res = await request(app)
        .put(`/api/menus/${testItemId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 9.00 });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.price).toBe(9.00);
    });

    it('devrait modifier le prix en tant que manager', async () => {
      const res = await request(app)
        .put(`/api/menus/${testItemId}`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ price: 9.50 });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('devrait rejeter la modification sans authentification', async () => {
      const res = await request(app)
        .put(`/api/menus/${testItemId}`)
        .send({ price: 5.00 });
      expect(res.status).toBe(401);
    });

    it('devrait rejeter la modification en tant que client', async () => {
      const res = await request(app)
        .put(`/api/menus/${testItemId}`)
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ price: 10.00 });
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('devrait retourner 404 pour un ID inexistant', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/menus/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 10.00 });
      expect(res.status).toBe(404);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('PATCH /api/menus/:id/availability', () => {

    it('devrait rendre le plat indisponible en tant que kitchen', async () => {
      const res = await request(app)
        .patch(`/api/menus/${testItemId}/availability`)
        .set('Authorization', `Bearer ${kitchenToken}`)
        .send({ available: false });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.available).toBe(false);
    });

    it('devrait rendre le plat disponible en tant que manager', async () => {
      const res = await request(app)
        .patch(`/api/menus/${testItemId}/availability`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ available: true });
      expect(res.status).toBe(200);
      expect(res.body.data.available).toBe(true);
    });

    it('devrait rejeter le changement en tant que client', async () => {
      const res = await request(app)
        .patch(`/api/menus/${testItemId}/availability`)
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ available: false });
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('devrait rejeter sans le champ available', async () => {
      const res = await request(app)
        .patch(`/api/menus/${testItemId}/availability`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});
      expect(res.status).toBe(400);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // DELETE en dernier — détruit testItemId, le 404 final le confirme
  describe('DELETE /api/menus/:id', () => {

    it('devrait rejeter la suppression en tant que manager', async () => {
      const res = await request(app)
        .delete(`/api/menus/${testItemId}`)
        .set('Authorization', `Bearer ${managerToken}`);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('devrait rejeter la suppression en tant que client', async () => {
      const res = await request(app)
        .delete(`/api/menus/${testItemId}`)
        .set('Authorization', `Bearer ${clientToken}`);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it("devrait supprimer un plat en tant qu'admin", async () => {
      const res = await request(app)
        .delete(`/api/menus/${testItemId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('devrait retourner 404 après suppression', async () => {
      const res = await request(app).get(`/api/menus/${testItemId}`);
      expect(res.status).toBe(404);
    });
  });
});