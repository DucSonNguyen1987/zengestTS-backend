// Forcer NODE_ENV=test avant tout chargement de module
process.env.NODE_ENV = 'test';

module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',

  roots: ['<rootDir>'],
  testMatch: [
    '**/__tests__/**/*.test.ts',
    '**/__tests__/**/*.test.js'
  ],

  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
  ],

  // Exécution SÉQUENTIELLE — DB partagée entre les suites
  runInBand: true,

  transform: {
    '^.+\\.ts$': ['ts-jest', {
      tsconfig: {
        rootDir: '.',
        strict: false,
        esModuleInterop: true,
        skipLibCheck: true,
        resolveJsonModule: true
      }
    }]
  },

  moduleFileExtensions: ['ts', 'js', 'json'],

  testTimeout: 30000,
  verbose: true,
  forceExit: true,
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true
};