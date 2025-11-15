require('dotenv').config({ path: './test/.env.test' });

module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '..',
  testRegex: '.e2e-spec.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  testEnvironment: 'node',
  globalSetup: '<rootDir>/test/setup-e2e.ts',
  globalTeardown: '<rootDir>/test/teardown-e2e.ts',
  testTimeout: 60000,

  moduleNameMapper: {
    '^@iam/(.*)$': '<rootDir>/src/iam/$1',
    '^@common/(.*)$': '<rootDir>/src/common/$1',
    '^src/(.*)$': '<rootDir>/src/$1',
  },
};
