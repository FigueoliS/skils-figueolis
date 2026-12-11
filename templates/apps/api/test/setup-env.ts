// Env mínimo para os testes: evita depender de um .env local.
process.env.NODE_ENV = process.env.NODE_ENV ?? "test";
process.env.APP_API_KEY = process.env.APP_API_KEY ?? "test_app_key_0123456789abcdef";
