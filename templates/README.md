# {{NAME}}

```bash
for a in api web admin; do cp apps/$a/.env.example apps/$a/.env; done
pnpm up          # docker compose: db, mail, api, web, admin
pnpm seed        # dados de teste
```

Veja `CLAUDE.md` e `.docker/README.md`.
