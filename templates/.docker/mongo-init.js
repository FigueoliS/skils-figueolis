// Roda só na 1ª criação do volume. Índices vivem AQUI (autoIndex só fora de produção).
// Padrão: coleção + validação mínima + índices únicos/consulta. Acrescente as do domínio.
const dbName = "{{DB}}";
const database = db.getSiblingDB(dbName);

function ensure(name) {
  if (!database.getCollectionNames().includes(name)) database.createCollection(name);
  return database.getCollection(name);
}

// Usuários do painel (admin)
const users = ensure("AdminUsers");
users.createIndex({ emailBlindIndex: 1 }, { unique: true, name: "uniq_email_blind" });
users.createIndex({ active: 1, createdAt: -1 });

// Papéis (permissões ficam no código, o banco guarda só o papel->lista)
const roles = ensure("Roles");
roles.createIndex({ key: 1 }, { unique: true, name: "uniq_role_key" });

// Exemplo de coleção de domínio:
// const items = ensure("Items");
// items.createIndex({ ownerId: 1, createdAt: -1 });

print("mongo-init: " + dbName + " pronto");
