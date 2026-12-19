# clone-tabnews-ia

Implementação do https://tabnews.com.br para o https://curso.dev utilizando agentes de IA

## Executar

```bash
npm install
npm run dev
```

Para validar a versão de produção, use `npm run build` e `npm start`.

## Banco de dados local

O Postgres roda no Docker com as credenciais de `.env.development`:

```bash
docker compose up -d --wait
docker compose down
```

O banco fica disponível em `localhost:5432`, e os dados são mantidos no volume `postgres-data` entre execuções.

## Testes

```bash
npm test
```

O comando faz o build de produção, sobe o servidor do Next.js em uma porta livre, roda os testes do Vitest em `tests/` e desliga o servidor no fim.
