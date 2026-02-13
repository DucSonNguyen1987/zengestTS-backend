import request from 'supertest';
import app from '../index';
import mongoose from 'mongoose';
import Table from '../models/Table.model';
import { TableStatus } from '../types/roles.enum';

describe('Table API Tests', () => {

  let adminToken: string;
  let managerToken: string;
  let staffToken: string;
  let clientToken: string;
  let testTableId: string;

  // Table de base pour les tests temporaires
  const newTable = {
    tableNumber: 99,
    capacity: 4,
    location: 'terrasse'
  };

  // ─── Setup ────────────────────────────────────────────────────────────────

  beforeAll(async () => {
    // Nettoyage initial
    await Table.deleteMany({ tableNumber: { $gte: 90 } });

    // Récupération des tokens
    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@restaurant.com', password: 'Admin123!' });
    adminToken = adminRes.body.data.token;

    const managerRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'manager@restaurant.com', password: 'Manager123!' });
    managerToken = managerRes.body.data.token;

    const staffRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'staff@restaurant.com', password: 'Staff123!' });
    staffToken = staffRes.body.data.token;

    const clientRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'client@test.com', password: 'Client123!' });
    clientToken = clientRes.body.data.token;

    // Créer une table persistante pour tous les tests /:id
    const tableRes = await request(app)
      .post('/api/tables')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ tableNumber: 98, capacity: 6, location: 'interieur' });

    testTableId = tableRes.body.data?._id;
    console.log('TEST TABLE ID:', testTableId);
  });

  afterAll(async () => {
    await Table.deleteMany({ tableNumber: { $gte: 90 } });
  });

  // Nettoyer seulement les tables temporaires (>= 99), pas la persistante (98)
  beforeEach(async () => {
    if (testTableId) {
      await Table.deleteMany({
        tableNumber: { $gte: 99 }
      });
    } else {
      await Table.deleteMany({ tableNumber: { $gte: 90 } });
    }
  });

  // ─────────────────────────────────────────────────────────────
  describe('GET /api/tables', () => {

    it('devrait lister toutes les tables (auth requise)', async () => {
      const res = await request(app)
        .get('/api/tables')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body).toHaveProperty('count');
    });

    it('devrait filtrer par statut', async () => {
      const res = await request(app)
        .get('/api/tables?status=available')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      res.body.data.forEach((table: any) => {
        expect(table.status).toBe('available');
      });
    });

    it('devrait filtrer par location', async () => {
      const res = await request(app)
        .get('/api/tables?location=terrasse')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      if (res.body.data.length > 0) {
        res.body.data.forEach((table: any) => {
          expect(table.location).toBe('terrasse');
        });
      }
    });

    it('devrait filtrer par capacité minimale', async () => {
      const res = await request(app)
        .get('/api/tables?minCapacity=6')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      res.body.data.forEach((table: any) => {
        expect(table.capacity).toBeGreaterThanOrEqual(6);
      });
    });

    it('devrait rejeter une location invalide', async () => {
      const res = await request(app)
        .get('/api/tables?location=invalid')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('devrait rejeter sans authentification', async () => {
      const res = await request(app).get('/api/tables');
      expect(res.status).toBe(401);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('GET /api/tables/stats', () => {

    it("devrait retourner les stats en tant qu'admin", async () => {
      const res = await request(app)
        .get('/api/tables/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('total');
      expect(res.body.data).toHaveProperty('available');
      expect(res.body.data).toHaveProperty('occupied');
      expect(res.body.data).toHaveProperty('reserved');
    });

    it('devrait retourner les stats en tant que manager', async () => {
      const res = await request(app)
        .get('/api/tables/stats')
        .set('Authorization', `Bearer ${managerToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('devrait rejeter les stats en tant que client', async () => {
      const res = await request(app)
        .get('/api/tables/stats')
        .set('Authorization', `Bearer ${clientToken}`);
      expect(res.status).toBe(403);
    });

    it('devrait rejeter sans authentification', async () => {
      const res = await request(app).get('/api/tables/stats');
      expect(res.status).toBe(401);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('GET /api/tables/availability', () => {

    it('devrait vérifier la disponibilité pour 4 personnes', async () => {
      const res = await request(app)
        .get('/api/tables/availability?guests=4')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('available');
      expect(res.body.data).toHaveProperty('suggestedTables');
      expect(Array.isArray(res.body.data.suggestedTables)).toBe(true);
    });

    it('devrait rejeter sans le paramètre guests', async () => {
      const res = await request(app)
        .get('/api/tables/availability')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('devrait rejeter un nombre de guests invalide', async () => {
      const res = await request(app)
        .get('/api/tables/availability?guests=invalid')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('devrait rejeter sans authentification', async () => {
      const res = await request(app).get('/api/tables/availability?guests=4');
      expect(res.status).toBe(401);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('POST /api/tables', () => {

    it("devrait créer une table en tant qu'admin", async () => {
      const res = await request(app)
        .post('/api/tables')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newTable);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('_id');
      expect(res.body.data.tableNumber).toBe(99);
      expect(res.body.data.status).toBe(TableStatus.AVAILABLE);
    });

    it('devrait créer une table en tant que manager', async () => {
      const res = await request(app)
        .post('/api/tables')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ tableNumber: 100, capacity: 2, location: 'bar' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('devrait rejeter sans authentification', async () => {
      const res = await request(app)
        .post('/api/tables')
        .send(newTable);
      expect(res.status).toBe(401);
    });

    it('devrait rejeter en tant que client', async () => {
      const res = await request(app)
        .post('/api/tables')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ tableNumber: 101, capacity: 4 });
      expect(res.status).toBe(403);
    });

    it('devrait rejeter une table sans tableNumber', async () => {
      const res = await request(app)
        .post('/api/tables')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ capacity: 4 });
      expect(res.status).toBe(400);
    });

    it('devrait rejeter une capacité invalide (0)', async () => {
      const res = await request(app)
        .post('/api/tables')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ tableNumber: 102, capacity: 0 });
      expect(res.status).toBe(400);
    });

    it('devrait rejeter une capacité > 20', async () => {
      const res = await request(app)
        .post('/api/tables')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ tableNumber: 103, capacity: 25 });
      expect(res.status).toBe(400);
    });

    it('devrait rejeter un numéro de table déjà existant', async () => {
      await request(app)
        .post('/api/tables')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ tableNumber: 104, capacity: 4 });

      const res = await request(app)
        .post('/api/tables')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ tableNumber: 104, capacity: 6 });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('existe déjà');
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('GET /api/tables/:id', () => {

    it('devrait retourner une table par son ID', async () => {
      const res = await request(app)
        .get(`/api/tables/${testTableId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBe(testTableId);
    });

    it('devrait retourner 404 pour un ID inexistant', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/tables/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('devrait rejeter sans authentification', async () => {
      const res = await request(app).get(`/api/tables/${testTableId}`);
      expect(res.status).toBe(401);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('PUT /api/tables/:id', () => {

    it("devrait modifier la capacité en tant qu'admin", async () => {
      const res = await request(app)
        .put(`/api/tables/${testTableId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ capacity: 8 });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.capacity).toBe(8);
    });

    it('devrait modifier la location en tant que manager', async () => {
      const res = await request(app)
        .put(`/api/tables/${testTableId}`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ location: 'jardin' });
      expect(res.status).toBe(200);
      expect(res.body.data.location).toBe('jardin');
    });

    it('devrait rejeter sans authentification', async () => {
      const res = await request(app)
        .put(`/api/tables/${testTableId}`)
        .send({ capacity: 4 });
      expect(res.status).toBe(401);
    });

    it('devrait rejeter en tant que client', async () => {
      const res = await request(app)
        .put(`/api/tables/${testTableId}`)
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ capacity: 10 });
      expect(res.status).toBe(403);
    });

    it('devrait retourner 404 pour un ID inexistant', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/tables/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ capacity: 4 });
      expect(res.status).toBe(404);
    });

    it('devrait rejeter une modification sans aucun champ', async () => {
      const res = await request(app)
        .put(`/api/tables/${testTableId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});
      expect(res.status).toBe(400);
    });
  });

  // ─────────────────────────────────────────────────────────────
  describe('PATCH /api/tables/:id/status', () => {

    it("devrait occuper une table en tant qu'admin", async () => {
      const res = await request(app)
        .patch(`/api/tables/${testTableId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: TableStatus.OCCUPIED });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe(TableStatus.OCCUPIED);
    });

    it('devrait libérer une table en tant que staff', async () => {
      const res = await request(app)
        .patch(`/api/tables/${testTableId}/status`)
        .set('Authorization', `Bearer ${staffToken}`)
        .send({ status: TableStatus.AVAILABLE });
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe(TableStatus.AVAILABLE);
    });

    it('devrait réserver une table en tant que manager', async () => {
      const res = await request(app)
        .patch(`/api/tables/${testTableId}/status`)
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ status: TableStatus.RESERVED });
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe(TableStatus.RESERVED);
    });

    it('devrait rejeter le changement en tant que client', async () => {
      const res = await request(app)
        .patch(`/api/tables/${testTableId}/status`)
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ status: TableStatus.OCCUPIED });
      expect(res.status).toBe(403);
    });

    it('devrait rejeter sans le champ status', async () => {
      const res = await request(app)
        .patch(`/api/tables/${testTableId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});
      expect(res.status).toBe(400);
    });

    it('devrait rejeter un statut invalide', async () => {
      const res = await request(app)
        .patch(`/api/tables/${testTableId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'invalid_status' });
      expect(res.status).toBe(400);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // DELETE en dernier — détruit testTableId
  describe('DELETE /api/tables/:id', () => {

    it('devrait rejeter la suppression en tant que manager', async () => {
      const res = await request(app)
        .delete(`/api/tables/${testTableId}`)
        .set('Authorization', `Bearer ${managerToken}`);
      expect(res.status).toBe(403);
    });

    it('devrait rejeter la suppression en tant que client', async () => {
      const res = await request(app)
        .delete(`/api/tables/${testTableId}`)
        .set('Authorization', `Bearer ${clientToken}`);
      expect(res.status).toBe(403);
    });

    it('devrait rejeter la suppression si table non disponible', async () => {
      // Occuper la table d'abord
      await request(app)
        .patch(`/api/tables/${testTableId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: TableStatus.OCCUPIED });

      const res = await request(app)
        .delete(`/api/tables/${testTableId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Impossible de supprimer');

      // Remettre en disponible pour le test suivant
      await request(app)
        .patch(`/api/tables/${testTableId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: TableStatus.AVAILABLE });
    });

    it("devrait supprimer une table en tant qu'admin", async () => {
      const res = await request(app)
        .delete(`/api/tables/${testTableId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('devrait retourner 404 après suppression', async () => {
      const res = await request(app)
        .get(`/api/tables/${testTableId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });
  });
});