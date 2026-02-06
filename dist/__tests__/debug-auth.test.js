"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const index_1 = __importDefault(require("../index"));
const mongoose_1 = __importDefault(require("mongoose"));
const User_model_1 = __importDefault(require("../models/User.model"));
describe('Debug Auth Test', () => {
    beforeAll(async () => {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant_test';
        await mongoose_1.default.connect(mongoUri);
    });
    afterAll(async () => {
        await User_model_1.default.deleteMany({});
        await mongoose_1.default.connection.close();
    });
    it('Debug: Register sans phone ni role', async () => {
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/auth/register')
            .send({
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            password: 'Password123!'
        });
        console.log('\n========== RÉSULTAT ==========');
        console.log('Status:', res.status);
        console.log('Body:', JSON.stringify(res.body, null, 2));
        console.log('==============================\n');
        // Ne pas fail le test pour voir le résultat
        if (res.status !== 201) {
            console.error('ERREUR DÉTAILLÉE:', res.body.message || res.body);
        }
    });
    it('Debug: Register avec phone', async () => {
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/auth/register')
            .send({
            firstName: 'Test',
            lastName: 'User',
            email: 'test2@example.com',
            password: 'Password123!',
            phone: '+33612345678'
        });
        console.log('\n========== AVEC PHONE ==========');
        console.log('Status:', res.status);
        console.log('Body:', JSON.stringify(res.body, null, 2));
        console.log('================================\n');
    });
    it('Debug: Register avec phone format français', async () => {
        const res = await (0, supertest_1.default)(index_1.default)
            .post('/api/auth/register')
            .send({
            firstName: 'Test',
            lastName: 'User',
            email: 'test3@example.com',
            password: 'Password123!',
            phone: '0612345678' // Format sans +33
        });
        console.log('\n========== PHONE FR ==========');
        console.log('Status:', res.status);
        console.log('Body:', JSON.stringify(res.body, null, 2));
        console.log('==============================\n');
    });
});
