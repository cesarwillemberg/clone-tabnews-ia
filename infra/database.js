import { Client } from "pg";

function getClient() {
  return new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });
}

// Abre uma conexão por consulta e a fecha ao final, mesmo em caso de erro.
export async function query(queryConfig) {
  const client = getClient();

  try {
    await client.connect();
    return await client.query(queryConfig);
  } finally {
    await client.end();
  }
}
