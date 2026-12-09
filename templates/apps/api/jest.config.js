/**
 * Três projetos Jest: unit (mocks), integration (Nest + Mongo de teste, sem HTTP)
 * e e2e (HTTP com supertest). Os aliases espelham o tsconfig.
 */
const moduleNameMapper = {
  "^@config/(.*)$": "<rootDir>/src/configs/$1",
  "^@cache/(.*)$": "<rootDir>/src/modules/cache/$1",
  "^@common/(.*)$": "<rootDir>/src/modules/common/$1",
  "^@crypto/(.*)$": "<rootDir>/src/modules/crypto/$1",
  "^@auth/(.*)$": "<rootDir>/src/modules/auth/$1",
  "^@admin-user/(.*)$": "<rootDir>/src/modules/admin-user/$1",
  "^@access/(.*)$": "<rootDir>/src/modules/access/$1",
  "^@mail/(.*)$": "<rootDir>/src/modules/mail/$1",
  "^@health/(.*)$": "<rootDir>/src/modules/health/$1",
  "^@database/(.*)$": "<rootDir>/src/database/$1",
  "^@mocks/(.*)$": "<rootDir>/src/mocks/$1",
};

const base = {
  rootDir: ".",
  moduleNameMapper,
  moduleFileExtensions: ["ts", "js", "json"],
  transform: {
    "^.+\\.ts$": ["ts-jest", { tsconfig: "<rootDir>/test/tsconfig.json", diagnostics: false }],
  },
  setupFiles: ["<rootDir>/test/setup-env.ts"],
  testEnvironment: "node",
};

module.exports = {
  testTimeout: 60000,
  collectCoverageFrom: ["src/**/*.ts", "!src/**/*.{dto,model,schema}.ts", "!src/main.ts", "!src/serverless.ts", "!src/**/*.cli.ts", "!src/mocks/**"],
  coverageDirectory: "coverage",
  projects: [
    { ...base, displayName: "unit", testMatch: ["<rootDir>/test/unit/**/*.spec.ts"] },
    {
      ...base,
      displayName: "int",
      testMatch: ["<rootDir>/test/integration/**/*.spec.ts"],
    },
    {
      ...base,
      displayName: "e2e",
      testMatch: ["<rootDir>/test/e2e/**/*.spec.ts"],
    },
  ],
};
