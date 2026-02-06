"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const index_1 = __importDefault(require("../index"));
const mongoose_1 = __importDefault(require("mongoose"));
const User_model_1 = __importDefault(require("../models/User.model"));
describe('Authentication API Tests', () => {
    beforeAll(async () => {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_test';
        await mongoose_1.default.connect(mongoUri);
    });
    afterAll(async () => {
        await User_model_1.default.deleteMany({});
        await mongoose_1.default.connection.close();
    });
    beforeEach(async () => {
        await User_model_1.default.deleteMany({});
    });
    describe('POST /api/auth/register', () => {
        it('devrait créer un nouveau compte utilisateur', async () => {
            const res = await (0, supertest_1.default)(index_1.default)
                .post('/api/auth/register')
                .send({
                firstName: 'Jean',
                lastName: 'Test',
                email: 'jean.test@example.com',
                password: 'Password123!',
                phone: '0612345678',
                role: 'Client'
            });
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.token).toBeDefined();
            expect(res.body.data.user.email).toBe('jean.test@example.com');
        });
        it('devrait rejeter un email déjà utilisé', async () => {
            await (0, supertest_1.default)(index_1.default)
                .post('/api/auth/register')
                .send({
                firstName: 'Jean',
                lastName: 'Test',
                email: 'duplicate@example.com',
                password: 'Password123!',
                role: 'Client'
            });
            const res = await (0, supertest_1.default)(index_1.default)
                .post('/api/auth/register')
                .send({
                firstName: 'Marie',
                lastName: 'Test',
                email: 'duplicate@example.com',
                password: 'Password123!',
                role: 'Client'
            });
            expect(res.status).toBe(409);
            expect(res.body.success).toBe(false);
        });
    });
    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
            await (0, supertest_1.default)(index_1.default)
                .post('/api/auth/register')
                .send({
                firstName: 'Test',
                lastName: 'User',
                email: 'login.test@example.com',
                password: 'Password123!',
                role: 'Client'
            });
        });
        it('devrait connecter un utilisateur avec des credentials valides', async () => {
            const res = await (0, supertest_1.default)(index_1.default)
                .post('/api/auth/login')
                .send({
                email: 'login.test@example.com',
                password: 'Password123!'
            });
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.data.token).toBeDefined();
            expect(res.body.data.data.user.email).toBe('login.test@example.com');
        });
        it('devrait rejeter un email inexistant', async () => {
            const res = await (0, supertest_1.default)(index_1.default)
                .post('/api/auth/login')
                .send({
                email: 'inexistant@example.com',
                password: 'Password123!'
            });
            expect(res.status).toBe(401);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toBe('Identifiants incorrects');
        });
        it('devrait rejeter un mauvais mot de passe', async () => {
            const res = await (0, supertest_1.default)(index_1.default)
                .post('/api/auth/login')
                .send({
                email: 'login.test@example.com',
                password: 'WrongPassword123!'
            });
            expect(res.status).toBe(401);
            expect(res.body.success).toBe(false);
        });
    });
    describe('GET /api/auth/me', () => {
        let token;
        beforeEach(async () => {
            const registerRes = await (0, supertest_1.default)(index_1.default)
                .post('/api/auth/register')
                .send({
                firstName: 'Test',
                lastName: 'User',
                email: 'me.test@example.com',
                password: 'Password123!',
                role: 'Client'
            });
            token = registerRes.body.data.token;
        });
        it('devrait retourner le profil de l\'utilisateur connecté', async () => {
            const res = await (0, supertest_1.default)(index_1.default)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.email).toBe('me.test@example.com');
        });
        it('devrait rejeter une requête sans token', async () => {
            const res = await (0, supertest_1.default)(index_1.default)
                .get('/api/auth/me');
            expect(res.status).toBe(401);
            expect(res.body.success).toBe(false);
        });
    });
});
