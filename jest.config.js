const nextJest = require('next/jest');

const createJestConfig = nextJest({ dir: './' });

/** @type {import('jest').Config} */
const config = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^next-auth$': '<rootDir>/test/mocks/next-auth.ts',
    '^@/(.*)$': '<rootDir>/$1',
  },
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/test/mocks/'],
  collectCoverageFrom: [
    'app/**/*.{ts,tsx}',
    'Services/**/*.ts',
    'middlewares/**/*.ts',
    '!app/**/layout.tsx',
    '!app/**/loading.tsx',
    '!app/**/*.d.ts',
  ],
};

module.exports = createJestConfig(config);
